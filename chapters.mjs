import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1440, 390, 320]) {
    const p = await b.newPage({ viewport: { width, height: 844 } });
    await p.goto(process.argv[2]);
    await p.waitForSelector(".chapter[data-active]", { state: "attached" });
    assert.equal(await p.locator(".mosaic .cell").count(), 9);
    assert.equal(await p.locator(".rays line").count(), 32);
    for (const key of ["topics", "homeopathy"]) {
      const ch = p.locator("#" + key);
      await ch.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      );
      await p.waitForTimeout(450);
      assert.equal(await ch.getAttribute("data-active"), "true");
      assert.ok(
        await ch.evaluate(
          (el) => el.getAnimations({ subtree: true }).length > 0,
        ),
      );
      await p.waitForTimeout(720);
      await ch.screenshot({
        path: `../ions-review/${key}-review-${width}.png`,
      });
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.waitForTimeout(200);
    assert.equal(
      await p
        .locator("#homeopathy")
        .evaluate((el) => el.getAnimations({ subtree: true }).length),
      0,
    );
    console.log(width, "chapter layout, motion and reduced motion OK");
    await p.close();
  }
} finally {
  await b.close();
}
