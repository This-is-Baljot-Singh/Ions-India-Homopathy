import { chromium } from "playwright";
import assert from "node:assert/strict";
const url = process.argv[2] || "http://127.0.0.1:3180/Ions-India-Homopathy/";
for (const channel of ["chrome", "msedge"]) {
  const b = await chromium.launch({ channel });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(url);
    await p.waitForSelector(".trail .beam:visible");
    const go = () =>
      p
        .locator(".growth ol")
        .evaluate((e) =>
          e.scrollIntoView({ block: "center", behavior: "instant" }),
        );
    await go();
    for (const width of [
      390, 320, 375, 430, 768, 959, 960, 1101, 1440, 1920, 390,
    ]) {
      await p.setViewportSize({ width, height: width === 959 ? 375 : 844 });
      await go();
      await p.waitForTimeout(150);
      if (width >= 960) {
        if (width === 960) {
          await p.waitForTimeout(1500);
          assert.ok(
            await p
              .locator(".wave .arc")
              .evaluateAll((els) =>
                els.every(
                  (e) => parseFloat(getComputedStyle(e).strokeDashoffset) === 0,
                ),
              ),
          );
        }
        const wave = await p
          .locator(".wave")
          .evaluate((el) => [
            getComputedStyle(el).display,
            el.querySelectorAll(".arc").length,
            el.querySelectorAll(":scope > circle").length,
          ]);
        assert.deepEqual(wave, ["block", 5, 6]);
        assert.equal(
          await p
            .locator(".growth .metric")
            .first()
            .evaluate((e) => getComputedStyle(e).writingMode),
          "horizontal-tb",
        );
        continue;
      }
      const geo = await p.evaluate(() => {
        const line = document.querySelector(".trail .beam");
        const r = line.ownerSVGElement.getBoundingClientRect();
        const points = Array.from({ length: 1001 }, (_, i) =>
          line
            .getPointAtLength((line.getTotalLength() * i) / 1000)
            .matrixTransform(line.getScreenCTM()),
        );
        return {
          radius: (r.width * 54) / 576,
          gap: r.right - points.at(-1).x,
          dist: [...document.querySelectorAll(".medal")].map((m) => {
            const a = m.getBoundingClientRect();
            return Math.min(
              ...points.map((q) =>
                Math.hypot(
                  q.x - a.left - a.width / 2,
                  q.y - a.top - a.height / 2,
                ),
              ),
            );
          }),
        };
      });
      assert.ok(Math.abs(geo.gap) < 1, JSON.stringify({ width, geo }));
      assert.ok(
        geo.dist.every((d) =>
          width < 960 ? Math.abs(d - geo.radius) < 2 : d < 3,
        ),
        JSON.stringify({ width, geo }),
      );
    }
    const lines = p.locator(".trail .beam");
    await p.waitForSelector(".draw");
    assert.equal(await lines.count(), 2);
    const progress = () =>
      lines.first().evaluate((e) => e.getAnimations()[0].currentTime);
    const initial = await progress();
    await p.waitForTimeout(300);
    assert.ok((await progress()) > initial);
    await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await p.waitForSelector(".trail.idle");
    await p.waitForTimeout(150);
    const stopped = await progress();
    await p.waitForTimeout(150);
    assert.equal(await progress(), stopped);
    await go();
    await p.waitForTimeout(300);
    assert.ok((await progress()) > stopped);
    for (const t of [600, 2400, 5350, 6400, 9100, 11450, 12800, 18500, 24700]) {
      const [offsets, count] = await p
        .locator(".growth-stage")
        .evaluate(async (el, ms) => {
          const paths = [...el.querySelectorAll(".beam")];
          for (const path of paths) {
            const a = path.getAnimations()[0];
            a.pause();
            a.currentTime = ms;
          }
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
          return [
            paths.map((e) => parseFloat(getComputedStyle(e).strokeDashoffset)),
            [...el.querySelectorAll("li")].filter(
              (e) => +getComputedStyle(e).opacity > 0.99,
            ).length,
          ];
        }, t);
      assert.equal(count, t === 600 ? 0 : t === 2400 ? 2 : 5);
      if (t === 5350) assert.ok(Math.abs(offsets[0]) < 0.01);
      if (t === 11450) assert.ok(Math.abs(offsets[1]) < 0.01);
      if (t === 6400 || t === 9100) {
        assert.ok(offsets[0] < 0 && offsets[1] > 0);
        assert.ok(
          Math.abs(-offsets[0] - (1 - offsets[1]) - 0.4 / 5.2) < 0.01,
          "moving gap",
        );
      }
    }
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.waitForSelector(".draw", { state: "detached" });
    await p.reload();
    await go();
    await p.waitForTimeout(300);
    assert.equal(await p.locator(".draw").count(), 0);
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await p.waitForSelector(".draw");
    assert.deepEqual(errors, []);
    console.log(
      channel,
      "geometry, timed reveals, 3 cycles, offscreen suspension and reduced motion passed",
    );
  } finally {
    await b.close();
  }
}
