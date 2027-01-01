import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await p.goto(process.argv[2]);
  const c = await p.context().newCDPSession(p);
  const wait = (n) => p.waitForTimeout(n);
  await wait(1850);
  const x = () =>
    p
      .locator(".fan a")
      .first()
      .evaluate((e) => e.getBoundingClientRect().left);
  const drift = async (ms = 350) => {
    const a = await x();
    await wait(ms);
    return (await x()) - a;
  };
  const cruise = async (top) => {
    await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top);
    await wait(1450);
    const t = performance.now();
    const distance = await drift(550);
    const period = await p
      .locator(".fan a")
      .first()
      .evaluate((el) => (el.offsetWidth - 3) * 5);
    return (
      ((distance - Math.round(distance / period) * period) * 1000) /
      (performance.now() - t)
    );
  };
  const speeds = [];
  for (const top of [0, 140, 310, 0]) speeds.push(await cruise(top));
  console.log("Settled speeds at 0/140/310/0px:", speeds.map(Math.round));
  assert.ok(
    speeds[0] < -10 &&
      speeds[1] < speeds[0] - 8 &&
      speeds[2] < speeds[1] - 8 &&
      Math.abs(speeds[3] - speeds[0]) < 9,
    "persistent RTL speed by scroll depth",
  );
  const y = await p
    .locator(".fan")
    .evaluate((e) => e.getBoundingClientRect().top + e.offsetHeight / 2);
  const touch = (type, x) =>
    c.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
  async function swipe(sign) {
    await touch("touchStart", 195 - 100 * sign);
    for (let i = 1; i <= 12; i++) {
      await touch("touchMove", 195 + sign * (i * 17 - 100));
      await wait(19);
    }
    await touch("touchEnd");
    await wait(950);
  }
  for (const sign of [-1, 1]) {
    await swipe(sign);
    const d = await drift();
    assert.ok(d * sign > 2 || d * sign < -500, "direction " + sign);
  }
  const hold = async () => {
    await touch("touchStart", 195);
    await wait(650);
    await touch("touchEnd");
    await wait(120);
  };
  await hold();
  assert.ok(Math.abs(await drift()) < 0.2, "hold pauses");
  assert.ok(!p.url().includes("#"));
  await hold();
  assert.ok(Math.abs(await drift()) > 3, "resume");
  await p.evaluate(() => scrollTo({ top: 260, behavior: "instant" }));
  await wait(50);
  assert.ok(Math.abs(await drift(200)) > 10, "vertical boost");
  console.log("Autoplay, swipes, hold toggle, vertical boost passed");
} finally {
  await b.close();
}
