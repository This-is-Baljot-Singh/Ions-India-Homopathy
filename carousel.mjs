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
  assert.ok(Math.abs(await drift(480)) < 0.1, "stationary on load");
  const smallDrag = await p.evaluate(async () => {
    const fan = document.querySelector(".fan"),
      card = fan.querySelector("a");
    function event(type, x) {
      fan.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: 21,
          pointerType: "touch",
          isPrimary: true,
          button: 0,
          clientX: x,
          clientY: 200,
        }),
      );
    }
    const before = card.getBoundingClientRect().left;
    event("pointerdown", 120);
    event("pointermove", 126);
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    const change = card.getBoundingClientRect().left - before;
    event("pointercancel", 126);
    return change;
  });
  assert.ok(smallDrag > 5, "short horizontal drag is picked up: " + smallDrag);
  const speeds = [];
  for (const top of [140, 310, 0]) speeds.push(await cruise(top));
  console.log("settled speeds", speeds);
  assert.ok(speeds.every((v) => Math.abs(v) < 0.2));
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
    const before = await x();
    await touch("touchEnd");
    await wait(45);
    const early = await x();
    await wait(170);
    const middle = await x();
    await wait(172);
    const late = await x();
    const period = await p
      .locator(".fan a")
      .first()
      .evaluate((e) => (e.offsetWidth - 3) * 5);
    function delta(a, b) {
      const d = b - a;
      return (d - Math.round(d / period) * period) * sign;
    }
    assert.ok(
      delta(before, early) > 4 &&
        delta(early, middle) > delta(middle, late) + 3,
      JSON.stringify({ sign, before, early, middle, late }),
    );
    await wait(1150);
  }
  for (const sign of [-1, 1]) {
    const prev = await x();
    await swipe(sign);
    const d = await drift();
    assert.ok(
      Math.abs(d) < 0.2 && Math.abs((await x()) - prev) > 100,
      "drag and stop",
    );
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
  assert.ok(Math.abs(await drift()) < 0.2, "idle stays static");
  await p.evaluate(() => scrollTo({ top: 260, behavior: "instant" }));
  await wait(50);
  assert.ok(Math.abs(await drift(200)) > 10, "vertical boost");
  await wait(1250);
  assert.ok(Math.abs(await drift()) < 0.2);
  console.log("static idle, swipes, long press and vertical boost OK");
} finally {
  await b.close();
}
