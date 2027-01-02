import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
const browser = await (process.env.BROWSER === "webkit"
  ? webkit.launch()
  : chromium.launch({ channel: "chrome" }));
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(process.argv[2]);
  await p.waitForSelector("#growth[data-motion]", { state: "attached" });
  assert.equal(
    await p
      .locator(".ring-segment")
      .evaluateAll((els) =>
        els.every(
          (e) =>
            e.getPointAtLength(12).y > e.getPointAtLength(0).y &&
            parseFloat(getComputedStyle(e).strokeWidth) >= 9,
        ),
      ),
    true,
    "thick arcs travel counterclockwise from the left",
  );
  await p
    .locator("#growth ol")
    .evaluate((e) =>
      e.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await p.waitForSelector("#growth[data-entered]", { state: "attached" });
  await p.mouse.move(125, 390);
  await p.waitForFunction(
    () =>
      Number(getComputedStyle(document.querySelector(".pointer")).opacity) >
      0.95,
  );
  await p.waitForFunction(() =>
    document
      .querySelector("#growth h2")
      .getAnimations()
      .some((a) => a.animationName === "growthTitle"),
  );
  const title = await p.locator("#growth h2").evaluate((e) => {
    const a = e.getAnimations().find((a) => a.animationName === "growthTitle");
    a.pause();
    a.currentTime = 300;
    const box = e.getBoundingClientRect(),
      center = box.left + box.width / 2;
    a.finish();
    return { center, end: e.getBoundingClientRect().left };
  });
  assert.ok(Math.abs(title.center - 720) < 2, JSON.stringify(title));
  assert.ok(title.end < 25);
  await p
    .locator(".social-bars")
    .evaluate((e) =>
      e.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await p.waitForSelector(".social-bars[data-seen]", { state: "attached" });
  const order = await p
    .locator(".bar-group i")
    .evaluateAll((els) =>
      els.map((e) => [
        e.getBoundingClientRect().left,
        e.getAnimations()[0]?.effect.getTiming().delay,
      ]),
    );
  assert.equal(order.length, 9);
  assert.ok(
    order.every(
      ([x, d], i) => i === 0 || (x > order[i - 1][0] && d > order[i - 1][1]),
    ),
    JSON.stringify(order),
  );
  const palette = await p.locator(".bar-group").evaluateAll((groups) =>
    groups.map((group) =>
      Array.from(group.querySelectorAll("i"), (bar) => {
        const style = getComputedStyle(bar);
        return [style.backgroundColor, style.backgroundImage.includes("90deg")];
      }),
    ),
  );
  // Each group uses the same gold range within its own lighting zone.
  assert.deepEqual(
    palette,
    ["rgb(249, 193, 66)", "rgb(247, 179, 46)", "rgb(249, 161, 25)"].map(
      (color) => Array.from({ length: 3 }, () => [color, true]),
    ),
  );
  const border = p.locator(".bar-outline");
  await border.waitFor({ state: "attached", timeout: 2500 });
  const stops = await border.evaluate(async (e) => {
    const a = e.getAnimations()[0];
    a.pause();
    const duration = Number(a.effect.getTiming().duration),
      pauseAt = Number(a.effect.getTiming().delay);
    return [0.13, 0.23, 0.4, 0.53, 0.74].map((t) => {
      a.currentTime = pauseAt + duration * t;
      return e.getBoundingClientRect().left;
    });
  });
  assert.ok(
    Math.abs(stops[0] - stops[1]) < 1 &&
      stops[2] > stops[1] + 20 &&
      Math.abs(stops[3] - stops[2]) < 1 &&
      stops[4] > stops[3] + 20,
    JSON.stringify(stops),
  );
  await p.mouse.move(34, 140);
  await p.waitForFunction(
    () =>
      Number(getComputedStyle(document.querySelector(".pointer")).opacity) >
      0.95,
  );
  await p.waitForSelector('.wave-ball .ball-core[fill^="url("]', {
    state: "attached",
  });
  await p.waitForSelector('.tip .ball-core[fill^="url("]', {
    state: "attached",
  });
  assert.equal(await p.locator("#homeopathy .toplink").count(), 0);
  for (const width of [1440, 390]) {
    const gauge = await browser.newPage({ viewport: { width, height: 900 } });
    await gauge.goto(process.argv[2]);
    await gauge.waitForSelector(".recognition-rings[data-wait]", {
      state: "attached",
    });
    await gauge
      .locator(".recognition-rings")
      .evaluate((e) =>
        e.scrollIntoView({ block: "center", behavior: "instant" }),
      );
    await gauge.waitForSelector(".recognition-rings[data-seen]", {
      state: "attached",
    });
    const states = await gauge.locator(".ring-segment").evaluateAll((els) =>
      els.map((e) => {
        const a = e.getAnimations()[0];
        a.pause();
        const { duration, delay } = a.effect.getTiming();
        const offsets = [0, 0.64, 1].map((f) => {
          a.currentTime = delay + duration * f;
          return parseFloat(getComputedStyle(e).strokeDashoffset);
        });
        const start = e.getPointAtLength(0),
          end = e.getPointAtLength(e.getTotalLength());
        const full = Math.hypot(start.x - end.x, start.y - end.y) < 1;
        a.finish();
        return {
          offsets,
          full,
          width: parseFloat(getComputedStyle(e).strokeWidth),
        };
      }),
    );
    assert.ok(
      states.every(
        ({ offsets, full, width: stroke }) =>
          full &&
          stroke >= (width < 960 ? 19 : 15) &&
          offsets[0] > 0.98 &&
          Math.abs(offsets[1]) < 0.015 &&
          offsets[2] > 0.15,
      ),
      JSON.stringify(states),
    );
    assert.equal(new Set(states.map((s) => s.offsets[2])).size, 4);
    await gauge.close();
  }
  console.log(
    "Counterclockwise thick lanes, left-to-right bars, site-wide pointer, spherical light and centered-to-left title OK",
  );
} finally {
  await browser.close();
}
