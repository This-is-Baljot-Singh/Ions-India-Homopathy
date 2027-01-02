import assert from "node:assert/strict";
import { chromium, devices } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage(devices["iPhone 14"]);
  await p.addInitScript(() => {
    window.shifts = [];
    new PerformanceObserver((list) =>
      window.shifts.push(
        ...list
          .getEntries()
          .filter((e) => !e.hadRecentInput)
          .map((e) => ({
            value: e.value,
            nodes: e.sources.map((s) => [
              s.node?.className,
              s.previousRect.y,
              s.currentRect.y,
            ]),
          })),
      ),
    ).observe({ type: "layout-shift", buffered: true });
  });
  let hydrate;
  const delayed = new Promise((resolve) => {
    hydrate = resolve;
  });
  await p.route("**/*.js", async (route) => {
    await delayed;
    await route.continue();
  });
  await p.goto(process.argv[2], { waitUntil: "commit" });
  const rail = p.locator(".fan");
  await rail.waitFor();
  await p.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
  });
  await p.waitForTimeout(750);
  const before = await rail.boundingBox();
  assert.equal(await rail.getAttribute("data-loop"), null);
  hydrate();
  await p.waitForSelector(".fan[data-loop]", { state: "attached" });
  await p.waitForTimeout(1550);
  const after = await rail.boundingBox();
  const shifts = await p.evaluate(() => window.shifts);
  assert.ok(
    Math.abs(before.y - after.y) < 1 &&
      Math.abs(before.height - after.height) < 1 &&
      shifts.every((s) => s.value < 0.05),
    JSON.stringify({ before, after, shifts }),
  );
  await rail.locator("a").first().scrollIntoViewIfNeeded();
  const card = await rail.locator("a").first().boundingBox();
  const x = card.x + card.width / 2,
    y = card.y + card.height / 2;
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.move(x, y + 110, { steps: 5 });
  await p.mouse.up();
  await p.waitForTimeout(150);
  assert.equal(
    new URL(p.url()).hash,
    "",
    "vertical drag must not activate a card",
  );
  console.log(
    "Delayed hydration preserves layout and vertical drags do not activate links",
  );
} finally {
  await browser.close();
}
