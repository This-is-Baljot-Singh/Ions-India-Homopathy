import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [390, 1440]) {
    const p = await b.newPage({ viewport: { width, height: 680 } });
    await p.goto(process.argv[2]);
    await p.waitForTimeout(1300);
    const active = (sel) =>
      p
        .locator(sel)
        .evaluate((el) => el.getAnimations({ subtree: true }).length);
    for (const sel of ["#growth", "#topics", "#homeopathy"])
      assert.equal(await active(sel), 0, sel + " started early");
    for (const [id, target] of [
      ["topics", "01"],
      ["homeopathy", "02"],
    ]) {
      const chapter = p.locator("#" + id),
        number = chapter.locator(".eyebrow b");
      await number.evaluate((e) => {
        window.steps = [];
        new MutationObserver(() => window.steps.push(e.textContent)).observe(
          e,
          { childList: true },
        );
        scrollTo({
          top: e.getBoundingClientRect().top + scrollY - innerHeight + 120,
          behavior: "instant",
        });
      });
      await p.waitForFunction(() => window.steps?.includes("00"), null, {
        timeout: 4000,
      });
      if (width < 768) assert.equal(await active("#" + id + " .panel"), 0);
      await p.waitForFunction((value) => window.steps.includes(value), target, {
        timeout: 4000,
      });
      assert.deepEqual(
        await p.evaluate(() => window.steps),
        target === "01" ? ["00", "01"] : ["00", "01", "02"],
      );
      assert.equal(await number.textContent(), target);
      await chapter
        .locator(".panel")
        .evaluate((e) =>
          e.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      await p.waitForTimeout(200);
      assert.ok(
        await chapter
          .locator(".panel")
          .evaluate((e) => e.hasAttribute("data-seen")),
      );
    }
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.reload();
    assert.equal(await p.locator("#homeopathy .eyebrow b").textContent(), "02");
    console.log(
      width,
      "delayed entry, count sequence, artwork and reduced motion passed",
    );
    await p.close();
  }
} finally {
  await b.close();
}
