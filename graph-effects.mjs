import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
const browser = await (process.env.BROWSER === "webkit"
  ? webkit.launch()
  : chromium.launch({ channel: "chrome" }));
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(process.argv[2]);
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
    .locator("#growth")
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
  console.log(
    "Counterclockwise thick lanes, left-to-right bars, site-wide pointer, spherical light and centered-to-left title OK",
  );
} finally {
  await browser.close();
}
