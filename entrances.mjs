import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [390, 1440]) {
    const p = await browser.newPage({ viewport: { width, height: 680 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(process.argv[2]);
    await p.waitForSelector(".chapter [data-wait]", { state: "attached" });
    const ids = ["topics", "homeopathy", "connect", "recognition"];
    for (const id of ["growth", ...ids])
      assert.equal(
        await p
          .locator("#" + id)
          .evaluate((e) => e.getAnimations({ subtree: true }).length),
        0,
        id + " started early",
      );
    for (const [i, id] of ids.entries()) {
      const section = p.locator("#" + id),
        digits = section.locator(".digit");
      await section.locator(".eyebrow").evaluate((e) =>
        scrollTo({
          top: e.getBoundingClientRect().top + scrollY - innerHeight + 120,
          behavior: "instant",
        }),
      );
      await p.waitForSelector(`#${id} .eyebrow[data-seen]`, {
        state: "attached",
      });
      assert.deepEqual(
        await digits.allTextContents(),
        Array.from({ length: i + 2 }, (_, x) => String(x).padStart(2, "0")),
      );
      const digitsState = await digits.evaluateAll((els) => {
        const animations = els.map((e) => e.getAnimations()[0]);
        function opacity(time) {
          animations.forEach((a) => {
            a.pause();
            a.currentTime = time;
          });
          return els.map((e) => parseFloat(getComputedStyle(e).opacity));
        }
        const pairs = els.slice(1).map((_, k) => opacity(152 * (k + 1) + 76));
        const final = opacity(1100);
        animations.forEach((a) => a.finish());
        return { pairs, final };
      });
      digitsState.pairs.forEach((pair, k) => {
        assert.ok(pair[k] > 0.45 && pair[k] < 0.55);
        assert.ok(pair[k + 1] > 0.45 && pair[k + 1] < 0.55);
      });
      assert.deepEqual(digitsState.final, [...Array(i + 1).fill(0), 1]);
      if (width === 390)
        assert.equal(
          await section.locator(".panel").getAttribute("data-seen"),
          null,
        );
      await section
        .locator("h2")
        .evaluate((e) =>
          e.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      await p.waitForSelector(`#${id} h2[data-seen]`, { state: "attached" });
      assert.equal(
        await section
          .locator("h2")
          .evaluate((e) => getComputedStyle(e).animationName),
        "readAcross",
      );
      await section
        .locator(".panel")
        .evaluate((e) =>
          e.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      await p.waitForSelector(`#${id} .panel[data-seen]`, {
        state: "attached",
      });
    }
    const origins = await p
      .locator(".cell")
      .evaluateAll((els) =>
        els.map((e) => getComputedStyle(e).getPropertyValue("--from")),
      );
    assert.equal(new Set(origins).size, 9);
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.reload();
    assert.deepEqual(
      await p
        .locator("#recognition .digit")
        .evaluateAll((els) => els.map((e) => +getComputedStyle(e).opacity)),
      [0, 0, 0, 0, 1],
    );
    assert.deepEqual(errors, []);
    console.log(
      width,
      "four blended counts, lateral reveals, nine tile directions and motion fallback OK",
    );
    await p.close();
  }
} finally {
  await browser.close();
}
