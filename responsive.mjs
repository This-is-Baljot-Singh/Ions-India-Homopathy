import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  const failures = [];
  p.on("response", (r) => {
    if (r.status() >= 400) failures.push(r.url());
  });
  await p.goto(process.argv[2] || "http://127.0.0.1:3177");
  assert.equal(await p.locator("main section").count(), 2);
  assert.ok(
    await p.evaluate(
      () =>
        getComputedStyle(document.querySelector("header")).position ===
        "sticky",
    ),
  );
  for (const width of [390, 320, 768, 960, 1101, 1440, 1920]) {
    await p.setViewportSize({ width, height: 844 });
    await p.evaluate(() => document.fonts.ready);
    assert.ok(
      await p.locator("details nav").isHidden(),
      `Closed menu visible at ${width}`,
    );
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (width <= 960) {
      assert.ok(
        await p.evaluate(
          () => !document.elementFromPoint(90, 130)?.closest("nav"),
        ),
        `Closed overlay at ${width}`,
      );
      await p.locator("summary").click();
      assert.ok(await p.locator("details nav").isVisible());
      await p.keyboard.press("Escape");
      assert.ok(await p.locator("details nav").isHidden());
    }
    console.log(width, "OK");
  }
  await p.locator(".scroll").click();
  assert.ok(p.url().endsWith("#growth"));
  assert.equal(await p.locator(".growth.draw").count(), 0);
  assert.deepEqual(failures, []);
} finally {
  await browser.close();
}
