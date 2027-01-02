import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1440, 390, 320]) {
    const p = await b.newPage({ viewport: { width, height: 844 } });
    await p.goto(process.argv[2]);
    await p.waitForSelector(".chapter [data-wait]", { state: "attached" });
    assert.equal(await p.locator(".mosaic .cell").count(), 9);
    assert.equal(await p.locator(".rays line").count(), 32);
    for (const key of ["topics", "homeopathy", "connect", "recognition"]) {
      const ch = p.locator("#" + key);
      await ch.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      );
      await p.waitForSelector(`#${key} h2[data-seen]`, { state: "attached" });
      assert.equal(await ch.getAttribute("data-active"), "true");
      assert.ok(
        await ch.evaluate(
          (el) => el.getAnimations({ subtree: true }).length > 0,
        ),
      );
      await p.waitForTimeout(720);
      await ch
        .locator(".panel")
        .evaluate((e) =>
          e.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      await p.waitForSelector(`#${key} .panel[data-seen]`, {
        state: "attached",
      });
      await p.waitForTimeout(1050);
      await ch.screenshot({
        path: `../ions-review/${key}-review-${width}.png`,
      });
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    const lanes = await p.locator(".ring-lane").evaluateAll((groups) =>
      groups.map((g) => {
        const line = g.querySelector(".ring-segment"),
          label = g.querySelector(".ring-label");
        const p = line.getPointAtLength(0),
          m = label.transform.baseVal.consolidate().matrix;
        return {
          x: p.x,
          y: p.y,
          labelX: m.e,
          labelY: m.f,
          length: Math.round(line.getTotalLength()),
          vertical: Math.abs(m.a) < 0.001 && m.b === -1,
          label: label.textContent,
        };
      }),
    );
    assert.deepEqual(
      lanes.map((l) => l.label),
      ["Awards", "Lectures", "Events", "Charity"],
    );
    assert.equal(new Set(lanes.map((l) => l.length)).size, 4);
    assert.equal(new Set(lanes.map((l) => l.y)).size, 1);
    assert.ok(
      lanes.every((l) => l.vertical && l.x === l.labelX && l.labelY < l.y),
    );
    assert.equal(await p.locator(".bar-group i").count(), 9);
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