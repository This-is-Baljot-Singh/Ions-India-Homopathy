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
    await p.waitForSelector(".trail .rail:visible");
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
            el.querySelectorAll("circle").length,
          ]);
        assert.deepEqual(wave, ["block", 5, 6]);
        assert.equal(
          await p
            .locator(".growth .metric")
            .first()
            .evaluate((e) => getComputedStyle(e).writingMode),
          "vertical-rl",
        );
        continue;
      }
      const geo = await p.evaluate(() => {
        const line = [...document.querySelectorAll(".trail path")].find(
          (e) => e.getBoundingClientRect().width,
        );
        const r = line.ownerSVGElement.getBoundingClientRect();
        const points = Array.from({ length: 1001 }, (_, i) =>
          line
            .getPointAtLength((line.getTotalLength() * i) / 1000)
            .matrixTransform(line.getScreenCTM()),
        );
        return {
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
        geo.dist.every((d) => (width < 960 ? d > 42 && d < 75 : d < 3)),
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
    const offsets = async (ms) =>
      lines.evaluateAll(
        (els, t) =>
          els.map((e) => {
            const a = e.getAnimations()[0];
            a.pause();
            a.currentTime = t;
            return parseFloat(getComputedStyle(e).strokeDashoffset);
          }),
        ms,
      );
    for (const t of [4200, 14200, 24200])
      assert.ok(Math.abs((await offsets(t))[0]) < 0.001);
    const [tail, head] = await offsets(6500);
    assert.ok(tail < 0 && tail > -1 && head > 0 && head < 1);
    assert.ok(Math.abs((await offsets(9200))[1]) < 0.001);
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
      "geometry, overlap, 3 cycles, offscreen suspension and reduced motion passed",
    );
  } finally {
    await b.close();
  }
}
