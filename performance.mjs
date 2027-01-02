import { chromium, webkit, firefox, devices } from "playwright";
import assert from "node:assert/strict";
const url = process.argv[2];
const mode = process.argv[3];
if (mode === "bench") {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const [name, kbps, latency] of [
      ["4G", 1600, 150],
      ["slow", 400, 400],
    ]) {
      const p = await b.newPage({ ...devices["iPhone 14"] });
      const c = await p.context().newCDPSession(p);
      await c.send("Network.enable");
      await c.send("Network.setCacheDisabled", { cacheDisabled: true });
      await c.send("Network.emulateNetworkConditions", {
        offline: false,
        latency,
        downloadThroughput: kbps * 125,
        uploadThroughput: kbps * 60,
      });
      await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await p.addInitScript(() => {
        window.cls = window.lcp = 0;
        window.shiftSources = [];
        let score = 0,
          first = -Infinity,
          last = -Infinity;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (e.hadRecentInput) continue;
            if (e.startTime - last >= 1000 || e.startTime - first >= 5000) {
              first = e.startTime;
              score = 0;
            }
            last = e.startTime;
            score += e.value;
            window.cls = Math.max(window.cls, score);
            window.shiftSources.push({
              time: Math.round(e.startTime),
              value: e.value,
              nodes: e.sources.map((s) => [
                s.node?.nodeName,
                s.node?.className,
                s.previousRect.y,
                s.currentRect.y,
              ]),
            });
          }
        }).observe({ type: "layout-shift", buffered: true });
        new PerformanceObserver((list) => {
          window.lcp = list.getEntries().at(-1).startTime;
        }).observe({ type: "largest-contentful-paint", buffered: true });
      });
      await p.goto(url, { timeout: 90000, waitUntil: "networkidle" });
      await p.waitForTimeout(1700);
      console.log(
        name,
        await p.evaluate(() => {
          const items = performance.getEntriesByType("resource");
          return {
            bytes: items.reduce(
              (n, r) => n + r.encodedBodySize,
              performance.getEntriesByType("navigation")[0].encodedBodySize,
            ),
            LCP: window.lcp,
            CLS: window.cls,
            shifts: JSON.stringify(window.shiftSources),
            requests: items.length + 1,
            fonts: items
              .filter((e) => e.name.includes("woff"))
              .map((e) => [e.name.split("/").pop(), e.encodedBodySize]),
          };
        }),
      );
      await p.close();
    }
  } finally {
    await b.close();
  }
} else {
  for (const engine of mode === "before"
    ? [chromium]
    : mode === "ci"
      ? [webkit]
      : [firefox, chromium]) {
    const b = await engine.launch(
      engine === chromium ? { channel: "chrome" } : {},
    );
    try {
      const p = await b.newPage(
        engine === firefox
          ? { viewport: { width: 390, height: 844 } }
          : devices["iPhone 14"],
      );
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(url);
      await p.waitForTimeout(750);
      const title = p.locator("#growth h2");
      const style = () =>
        title.evaluate((el) => {
          const s = getComputedStyle(el);
          return [s.filter, s.opacity, s.animationName];
        });
      console.log(engine.name(), "offscreen", await style());
      assert.deepEqual(
        await style(),
        mode === "before" ? ["none", "1", "none"] : ["none", "0", "none"],
      );
      for (const [width, height] of [
        [390, 844],
        [844, 390],
        [320, 568],
        [430, 932],
        [768, 1024],
        [1440, 900],
      ]) {
        await p.setViewportSize({ width, height });
        await p
          .locator(".growth ol")
          .evaluate((el) =>
            el.scrollIntoView({ block: "center", behavior: "instant" }),
          );
        await p.waitForTimeout(350);
        if (width < 960) {
          assert.equal(
            (await style())[0],
            "none",
            "Growth heading stays sharp during entrance",
          );
          const line = p.locator(".beam").first();
          // The animation is created on intersection, not when its path mounts.
          await p.waitForSelector(".trail.draw:not(.idle)", {
            state: "attached",
            timeout: 10000,
          });
          assert.equal(
            await line.evaluate((e) => getComputedStyle(e).animationDuration),
            "10.2s",
          );
          if (width === 390) {
            const stats = () =>
              p.evaluate(() => {
                const line = document.querySelector(".beam"),
                  anim = line.getAnimations()[0];
                return {
                  active: line.closest(".trail").className,
                  clock: anim?.currentTime,
                  duration: anim?.effect.getComputedTiming().duration,
                  metrics: [...document.querySelectorAll(".growth li")].map(
                    (el) => getComputedStyle(el).opacity,
                  ),
                  visibility: document.visibilityState,
                  scrollY,
                };
              });
            await p.waitForTimeout(1600);
            console.log("iPhone 14 playback", await stats(), errors);
            try {
              await p.waitForFunction(
                () =>
                  [...document.querySelectorAll(".growth li")].every(
                    (el) => Number(getComputedStyle(el).opacity) > 0.9,
                  ),
                null,
                { timeout: 11000 },
              );
            } catch (error) {
              console.log("Timeout", await stats(), errors);
              throw error;
            }
            assert.deepEqual(
              await style(),
              mode === "before"
                ? ["none", "1", "none"]
                : ["none", "1", "growthTitle"],
            );
            await p.screenshot({
              path: `../ions-review/${engine.name()}-growth.png`,
            });
          }
        }
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
      assert.deepEqual(errors, []);
      const fallback = await b.newPage({
        javaScriptEnabled: false,
        viewport: { width: 390, height: 844 },
      });
      await fallback.route("**/*.woff2", (r) => r.abort());
      await fallback.goto(url);
      assert.equal(
        await fallback.locator(".growth li .unit:visible").count(),
        5,
      );
      assert.ok(await fallback.locator("h1").isVisible());
      console.log(
        engine.name(),
        "portrait, landscape, desktop and blocked JS/fonts OK",
      );
    } finally {
      await b.close();
    }
  }
}
