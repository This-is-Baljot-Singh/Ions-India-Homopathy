import assert from "node:assert/strict";
import { chromium, webkit, devices } from "playwright";
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
const browser = await engine.launch(
  engine === chromium ? { channel: "chrome" } : {},
);
try {
  const p = await browser.newPage(devices["iPhone 14"]);
  await p.goto(process.argv[2]);
  await p.waitForSelector(".fan[data-loop]");
  const result = await p.locator(".fan").evaluate(async (fan) => {
    const card = fan.querySelector("a"),
      target = card.querySelector(".face");
    let clock = 1000;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    function pointer(type, x, y) {
      target.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerType: "touch",
          pointerId: 11,
          isPrimary: true,
          button: 0,
          clientX: x,
          clientY: y,
        }),
      );
    }
    function touch(type, x, y, id = 5) {
      const t = { identifier: id, target, clientX: x, clientY: y };
      const e = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperties(e, {
        touches: {
          value: type === "touchend" || type === "touchcancel" ? [] : [t],
        },
        changedTouches: { value: [t] },
        timeStamp: { value: (clock += 24) },
      });
      target.dispatchEvent(e);
      return e.defaultPrevented;
    }
    function x() {
      return Number(/translate3d\((-?[\d.]+)px/.exec(card.style.transform)[1]);
    }
    const before = x();
    touch("touchstart", 95, 360);
    pointer("pointerdown", 95, 360);
    pointer("pointermove", 101, 360);
    touch("touchmove", 101, 360);
    pointer("pointercancel", 101, 360);
    const prevented = [];
    for (const at of [120, 140, 160, 180]) {
      await wait(24);
      prevented.push(touch("touchmove", at, 360));
    }
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    const dragged = x();
    touch("touchend", 180, 360);
    await new Promise((resolve) => {
      let frames = 8;
      function tick() {
        if (--frames === 0) resolve();
        else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    const coast = x();
    touch("touchstart", 190, 360);
    const verticalBlocked = touch("touchmove", 190, 401);
    touch("touchcancel", 190, 401);
    await wait(40);
    return {
      before,
      dragged,
      coast,
      prevented,
      verticalBlocked,
      nativeOverflow: getComputedStyle(fan).overflowX,
    };
  });
  assert.ok(
    result.dragged - result.before > 80 && result.coast - result.dragged > 12,
    JSON.stringify(result),
  );
  assert.ok(
    result.prevented.every(Boolean) &&
      !result.verticalBlocked &&
      result.nativeOverflow === "clip",
    JSON.stringify(result),
  );
  console.log(
    engine.name(),
    "touch survives pointer cancellation; horizontal is claimed and vertical panning is not blocked",
  );
} finally {
  await browser.close();
}
