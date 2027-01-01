import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage();
  await p.goto(process.argv[2]);
  await p.evaluate(() => document.fonts.ready);
  for (const width of [1440, 390]) {
    await p.setViewportSize({ width, height: 844 });
    if (width === 390) await p.locator("header summary").click();
    const labels = await p
      .locator("header nav:visible > :not(.pill)")
      .allTextContents();
    assert.deepEqual(labels, [
      "Discover Us",
      "Diseases",
      "Consult Care",
      "Contact",
    ]);
    const items = p.locator("header nav:visible > :not(.pill)");
    await p.waitForTimeout(1050);
    for (let i = 0; i < 4; i++) {
      const item = items.nth(i);
      await item.hover();
      await p.waitForTimeout(420);
      const effect = await item.evaluate((e) => [
        getComputedStyle(e).color,
        getComputedStyle(e, "::after").content,
        getComputedStyle(e, "::after").transform,
        getComputedStyle(e).animationName,
      ]);
      assert.deepEqual(
        effect,
        ["rgb(255, 209, 122)", '""', "matrix(1, 0, 0, 1, 0, 0)", "ascend"],
        labels[i],
      );
    }
    const chat = p.getByRole("button", { name: "AI Next Gen" });
    assert.ok(await chat.isVisible());
    assert.ok(await chat.isDisabled());
    if (width === 390) await p.keyboard.press("Escape");
  }
  assert.equal(await p.locator(".brand img").count(), 2);
  assert.ok(
    await p.evaluate(() =>
      [...document.querySelectorAll("main section")].every(
        (e) =>
          getComputedStyle(e).backgroundImage === "none" &&
          getComputedStyle(e, "::before").content === "none",
      ),
    ),
  );
  for (const width of [320, 360, 390, 768, 960, 961, 1024, 1101, 1440, 1920]) {
    await p.setViewportSize({ width, height: 900 });
    assert.ok(
      await p.evaluate(() => {
        const [left, right] = [...document.querySelectorAll(".brand img")];
        const menu = document.querySelector(
          innerWidth <= 960 ? "header summary" : "header nav",
        );
        return (
          left.naturalWidth &&
          right.naturalWidth &&
          left.getBoundingClientRect().right <
            right.getBoundingClientRect().left &&
          right.getBoundingClientRect().right <
            menu.getBoundingClientRect().left &&
          document.body.scrollWidth <= innerWidth
        );
      }),
      "header layout " + width,
    );
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(500);
  assert.equal(
    await p.locator('main button,#preview,[href="#preview"]').count(),
    0,
  );
  assert.ok(
    !/pending verification|preview/i.test(await p.locator("body").innerText()),
  );
  for (const [width, height] of [
    [320, 568],
    [370, 664],
    [390, 844],
    [430, 932],
    [600, 900],
    [767, 1024],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(100);
    const boxes = await p.locator(".fan a").evaluateAll((links) =>
      links.map((a) => {
        const b = a.getBoundingClientRect(),
          t = a.querySelector("small").getBoundingClientRect(),
          icon = a.querySelector(".eye").getBoundingClientRect(),
          title = a.querySelector("strong").getBoundingClientRect();
        return {
          x: b.left + b.width / 2,
          y: b.top,
          bottom: b.bottom,
          inside:
            b.left >= 0 &&
            b.right <= innerWidth + 1 &&
            t.bottom <= b.bottom + 1 &&
            title.top >= icon.bottom - 1,
        };
      }),
    );
    assert.ok(
      boxes.every((b) => b.inside),
      JSON.stringify({ width, boxes }),
    );
    assert.equal(boxes[0].y, boxes[2].y);
    assert.equal(boxes[3].y, boxes[4].y);
    assert.ok(boxes[3].y > boxes[0].bottom);
    assert.ok(Math.abs(boxes[3].x + boxes[4].x - width) < 2);
    assert.ok(Math.abs(boxes[1].x - width / 2) < 2);
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.waitForTimeout(1700);
  assert.equal(await p.locator(".face .eye").count(), 5);
  assert.equal(await p.locator(".bloom").count(), 0);
  const card = p.locator("[data-leaf]").first();
  await card.hover();
  await p.waitForTimeout(650);
  assert.ok(
    await card
      .locator(".face")
      .evaluate((e) => getComputedStyle(e).transform !== "none"),
  );
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.waitForTimeout(200);
  assert.equal(
    await p
      .locator(".hero")
      .evaluate(
        (e) =>
          e
            .getAnimations({ subtree: true })
            .filter((a) => a.playState === "running").length,
      ),
    0,
  );
  console.log(
    "Header, 3+2 mobile grid, five eye cards, hover and reduced motion OK",
  );
} finally {
  await b.close();
}
