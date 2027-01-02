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
    // Start with a fresh portrait entrance after the cross-breakpoint geometry checks.
    await p.reload();
    await p.waitForSelector("#growth[data-motion]", { state: "attached" });
    await go();
    const lines = p.locator(".trail .beam");
    await p.waitForSelector(".trail.draw:not(.idle)");
    assert.equal(await lines.count(), 1);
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
    for (const t of [600, 2400, 5350, 9000]) {
      const [offset, count] = await p
        .locator(".growth-stage")
        .evaluate(async (el, ms) => {
          const path = el.querySelector(".beam"),
            a = path.getAnimations()[0];
          a.pause();
          a.currentTime = ms;
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
          return [
            parseFloat(getComputedStyle(path).strokeDashoffset),
            [...el.querySelectorAll("li")].filter(
              (e) => +getComputedStyle(e).opacity > 0.99,
            ).length,
          ];
        }, t);
      assert.equal(count, t === 600 ? 0 : t === 2400 ? 2 : 5);
      if (t >= 5350) assert.ok(Math.abs(offset) < 0.01);
    }
    await lines.first().evaluate((e) => e.getAnimations()[0].finish());
    await p.waitForSelector(".trail.settled", { state: "attached" });
    assert.equal(
      await lines.first().evaluate((e) => e.getAnimations().length),
      0,
    );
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
      "geometry, timed reveals, one-shot hold, offscreen suspension and reduced motion passed",
    );
  } finally {
    await b.close();
  }
}
