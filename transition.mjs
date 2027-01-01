import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1440, 390]) {
    const p = await b.newPage({ viewport: { width, height: 900 } });
    await p.goto(process.argv[2]);
    await p.waitForTimeout(1900);
    const move = async (y) => {
      await p.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
      await p.waitForTimeout(210);
    };
    const state = () =>
      p
        .locator(".fan a")
        .evaluateAll((els) =>
          els.map((e) => [
            e.getBoundingClientRect().left,
            parseFloat(getComputedStyle(e).opacity),
          ]),
        );
    const before = await state();
    await move(355);
    const mid = await state();
    if (width >= 768)
      assert.ok(
        mid[0][0] < before[0][0] - 20 && mid[4][0] > before[4][0] + 20,
        "cards diverge",
      );
    await move(735);
    if (width >= 768)
      assert.ok(
        (await state()).every(([, o]) => o < 0.05),
        "all fade",
      );
    await move(0);
    assert.ok((await state()).every(([, o]) => o === 1));
    await p.mouse.move(124, 315);
    await p.waitForTimeout(500);
    assert.ok(
      await p
        .locator(".light")
        .evaluate((el) => parseFloat(getComputedStyle(el).opacity) > 0),
    );
    for (const section of ["growth", "topics", "homeopathy"]) {
      await p
        .locator("#" + section)
        .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
      await p.waitForTimeout(240);
      assert.equal(
        await p
          .locator(".atmosphere")
          .evaluate((el) => el.getBoundingClientRect().top),
        0,
      );
      if (section === "growth" && width === 1440) {
        const arc = p.locator(".arc").first();
        const clock = () =>
          arc.evaluate((el) => el.getAnimations()[0]?.currentTime);
        assert.ok(
          await arc.evaluate(
            (el) =>
              el.getAnimations()[0]?.effect.getTiming().iterations === Infinity,
          ),
        );
        await p.waitForTimeout(1050);
        const old = await clock();
        await move(0);
        await move(900);
        assert.ok((await clock()) < old, "re-entry restarts wave");
      }
    }
    console.log(
      width,
      "spread, reverse, continuous background, cursor light and re-entry OK",
    );
    await p.close();
  }
} finally {
  await b.close();
}
