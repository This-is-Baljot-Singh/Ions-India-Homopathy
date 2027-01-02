import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
const browser = await (process.env.BROWSER === "webkit"
  ? webkit.launch()
  : chromium.launch({ channel: "chrome" }));
try {
  for (const width of [390, 1440]) {
    const p = await browser.newPage({ viewport: { width, height: 844 } });
    await p.goto(process.argv[2]);
    const desktop = width >= 960,
      marker = desktop ? ".wave-ball" : ".tip";
    await p
      .locator("#growth")
      .evaluate((e) =>
        e.scrollIntoView({ block: "center", behavior: "instant" }),
      );
    await p.waitForFunction(
      ({ marker, desktop }) => {
        const section = document.querySelector("#growth"),
          ball = section.querySelector(marker);
        const current = ball.transform.baseVal.getItem?.bind(
          ball.transform.baseVal,
        );
        if (+ball.style.opacity < 0.65 || !ball.transform.baseVal.numberOfItems)
          return false;
        const m = current(0).matrix;
        const paths = [...section.querySelectorAll(desktop ? ".arc" : ".beam")];
        return paths.some((path) => {
          const len = path.getTotalLength();
          for (let k = 0; k <= 240; k++) {
            const pt = path.getPointAtLength((len * k) / 240);
            if (Math.hypot(pt.x - m.e, pt.y - m.f) < 4) return true;
          }
          return false;
        });
      },
      { marker, desktop },
    );
    const overlay = await p.evaluate(
      async ({ desktop, marker }) => {
        const section = document.querySelector("#growth"),
          ball = section.querySelector(marker);
        const path = section.querySelector(
          desktop ? ".arc-central" : ".beam-central",
        );
        if (!path) return null;
        const clock = section
          .querySelector(desktop ? ".arc" : ".beam")
          .getAnimations()[0];
        clock.pause();
        function sample(t) {
          clock.currentTime = t;
          return new Promise((resolve) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                const { e, f } = ball.transform.baseVal.getItem(0).matrix;
                const len = path.getTotalLength();
                let best = Infinity,
                  fraction = 0;
                for (let i = 0; i <= 1000; i++) {
                  const pt = path.getPointAtLength((len * i) / 1000),
                    gap = Math.hypot(pt.x - e, pt.y - f);
                  if (gap < best) {
                    fraction = i / 1000;
                    best = gap;
                  }
                }
                resolve({ best, fraction, opacity: +ball.style.opacity });
              }),
            ),
          );
        }
        const a = await sample(4100),
          b = await sample(5100);
        clock.play();
        return {
          a,
          b,
          radius: Number(ball.querySelector(".ball-core").getAttribute("r")),
        };
      },
      { desktop, marker },
    );
    assert.ok(overlay, "sphere needs its own central backing trace");
    const { a, b, radius } = overlay;
    assert.ok(
      radius <= 3.4 &&
        a.best < 4 &&
        b.best < 4 &&
        a.opacity > 0.4 &&
        b.opacity > 0.4,
      JSON.stringify(overlay),
    );
    assert.ok(
      b.fraction - a.fraction > 0.03 && b.fraction - a.fraction < 0.19,
      JSON.stringify(overlay),
    );
    if (!desktop)
      assert.ok(
        a.fraction > 0.27 && b.fraction < 0.73,
        JSON.stringify(overlay),
      );
    const old = await p.locator(marker).getAttribute("transform");
    await p.waitForFunction(
      ({ marker, old }) => {
        const e = document.querySelector(marker);
        return +e.style.opacity > 0.65 && e.getAttribute("transform") !== old;
      },
      { marker, old },
    );
    await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await p.waitForSelector("#growth:not([data-entered])", {
      state: "attached",
    });
    const paused = await p.locator(marker).getAttribute("transform");
    await p.waitForTimeout(250);
    assert.equal(await p.locator(marker).getAttribute("transform"), paused);
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p
      .locator("#growth")
      .evaluate((e) =>
        e.scrollIntoView({ block: "center", behavior: "instant" }),
      );
    await p.waitForSelector("#growth:not([data-motion])", {
      state: "attached",
    });
    assert.equal(
      await p
        .locator(marker)
        .evaluate(
          (e) =>
            getComputedStyle(e).visibility === "hidden" ||
            getComputedStyle(e).display === "none" ||
            Number(getComputedStyle(e).opacity) === 0,
        ),
      true,
    );
    console.log(
      width,
      "Growth ball travels on the line, stops offscreen, and is hidden in reduced motion",
    );
    await p.close();
  }
} finally {
  await browser.close();
}
