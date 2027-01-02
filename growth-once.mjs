import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
const browser = await (process.env.BROWSER === "webkit"
  ? webkit.launch()
  : chromium.launch({ channel: "chrome" }));
try {
  const p = await browser.newPage({
    viewport: process.env.SHORT_PHONE
      ? { width: 430, height: 650 }
      : { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await p.goto(process.argv[2]);
  await p.waitForSelector("#growth[data-motion]", { state: "attached" });
  assert.equal(
    await p.locator(".trail .beam").evaluate((e) => e.getAnimations().length),
    0,
  );
  const title = p.locator("#growth h2");
  const style = await title.evaluate((e) => {
    const frame = e.closest(".growth-stage"),
      sheet = getComputedStyle(e),
      layer = getComputedStyle(frame.querySelector(".trail"));
    return {
      size: parseFloat(sheet.fontSize) / frame.clientWidth,
      alpha: Number(sheet.color.match(/, ([0-9.]+)\)$/)?.[1] ?? 1),
      behind: Number(sheet.zIndex) < Number(layer.zIndex),
      shadow: sheet.textShadow,
    };
  });
  assert.ok(
    style.size > 0.25 &&
      style.alpha < 0.65 &&
      style.behind &&
      style.shadow !== "none",
    JSON.stringify(style),
  );
  const go = () =>
    p
      .locator("#growth ol")
      .evaluate((e) =>
        e.scrollIntoView({ block: "center", behavior: "instant" }),
      );
  await go();
  await p.waitForSelector(".trail.draw:not(.idle)", { state: "attached" });
  assert.equal(
    await p.locator(".beam-central").count(),
    0,
    "no faint preview of the undrawn stroke",
  );
  const beam = p.locator(".draw .beam").first();
  assert.equal(
    await beam.evaluate(
      (e) => e.getAnimations()[0].effect.getTiming().iterations,
    ),
    1,
    "Mobile should draw once",
  );
  await title.evaluate(async (e) => {
    await Promise.all(e.getAnimations().map((a) => a.finished));
  });
  await beam.evaluate((e) => e.getAnimations()[0].finish());
  await p.waitForSelector(".trail.settled", { state: "attached" });
  const status = () =>
    p.locator("#growth").evaluate((e) => ({
      paths: [...e.querySelectorAll(".beam")].map((n) => [
        getComputedStyle(n).strokeDashoffset,
        n.getAnimations().length,
      ]),
      items: [...e.querySelectorAll("li")].map(
        (n) => +getComputedStyle(n).opacity,
      ),
      light: +getComputedStyle(e.querySelector(".tip")).opacity,
    }));
  let expected = { paths: [["0px", 0]], items: [1, 1, 1, 1, 1], light: 0 };
  const snapshot = await status();
  assert.deepEqual(snapshot, expected);
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await p.waitForSelector(".trail.idle", { state: "attached" });
  await go();
  await p.waitForSelector(".trail.settled:not(.idle)", { state: "attached" });
  assert.deepEqual(await status(), expected);
  assert.equal(
    await title.evaluate(
      (e) => e.getAnimations().filter((a) => a.playState === "running").length,
    ),
    0,
  );
  assert.ok(
    await title.evaluate(
      (e) =>
        e.getBoundingClientRect().right <=
        e.closest(".growth-stage").getBoundingClientRect().right,
    ),
    "full Growth word fits inside the stage",
  );
  const placement = await title.evaluate((e) => {
    const stage = e.closest(".growth-stage").getBoundingClientRect(),
      box = e.getBoundingClientRect();
    return {
      top: (box.top - stage.top) / stage.height,
      edges: (() => {
        const beam = e.closest("section").querySelector(".beam");
        const sectionRight = e.closest("section").getBoundingClientRect().right;
        return [0, beam.getTotalLength()].map((distance) => {
          const point = beam
            .getPointAtLength(distance)
            .matrixTransform(beam.getScreenCTM());
          return sectionRight - point.x;
        });
      })(),
      ratio: stage.height / stage.width,
      center: (box.left + box.width / 2 - stage.left) / stage.width,
      cloudMotion: document
        .querySelector(".clouds")
        .getAnimations()
        .map((a) => a.animationName),
    };
  });
  assert.ok(
    placement.top >= 0.05 &&
      placement.top <= 0.07 &&
      Math.abs(placement.center - 0.5) < 0.01 &&
      placement.edges.every((gap) => Math.abs(gap) < 0.25) &&
      placement.ratio < 1.6,
    JSON.stringify(placement),
  );
  assert.ok(
    !placement.cloudMotion.includes("smoke"),
    "no continuous full-screen raster scaling on touch devices",
  );
  if (process.env.GROWTH_SCREENSHOT)
    await p
      .locator("#growth")
      .screenshot({ path: process.env.GROWTH_SCREENSHOT });
  console.log(
    "Mobile Growth holds completed line and milestones without replay",
  );
} finally {
  await browser.close();
}
