import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
const browser = await (process.env.BROWSER === "webkit"
  ? webkit.launch()
  : chromium.launch({ channel: "chrome" }));
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await p.goto(process.argv[2]);
  const go = () =>
    p
      .locator("#growth ol")
      .evaluate((e) =>
        e.scrollIntoView({ block: "center", behavior: "instant" }),
      );
  await go();
  await p.waitForSelector(".trail.draw:not(.idle)", { state: "attached" });
  const beam = p.locator(".draw .beam").first();
  assert.equal(
    await beam.evaluate(
      (e) => e.getAnimations()[0].effect.getTiming().iterations,
    ),
    1,
    "Mobile should draw once",
  );
  await beam.evaluate((e) => e.getAnimations()[0].finish());
  await p.waitForSelector(".trail.settled", { state: "attached" });
  const status = () =>
    p
      .locator("#growth")
      .evaluate((e) => ({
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
  console.log(
    "Mobile Growth holds completed line and milestones without replay",
  );
} finally {
  await browser.close();
}
