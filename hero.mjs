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
  assert.ok(
    await p
      .locator(".fan")
      .evaluate(
        (e) =>
          e.scrollWidth > e.clientWidth && e.children[0].offsetHeight > 230,
      ),
  );
  for (const index of [0, 4, 2]) {
    await p
      .locator("[data-leaf]")
      .nth(index)
      .evaluate((e) =>
        e.scrollIntoView({
          inline: "center",
          block: "nearest",
          behavior: "instant",
        }),
      );
    await p.waitForTimeout(180);
    assert.ok(
      await p
        .locator("[data-leaf]")
        .nth(index)
        .evaluate(
          (e) =>
            Math.abs(
              e.getBoundingClientRect().left +
                e.offsetWidth / 2 -
                innerWidth / 2,
            ) < 3,
        ),
    );
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.waitForTimeout(1700);
  const art = p.locator(".bloom").first();
  const moving = () =>
    art.evaluate((e) =>
      e
        .getAnimations({ subtree: true })
        .some(
          (a) =>
            a.effect.getTiming().iterations === Infinity &&
            a.playState === "running",
        ),
    );
  assert.ok(await moving());
  await p.locator("[data-leaf]").first().hover();
  await p.waitForTimeout(450);
  assert.ok(
    await p
      .locator(".face")
      .first()
      .evaluate((e) => getComputedStyle(e).transform.startsWith("matrix3d")),
  );
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.waitForTimeout(200);
  assert.ok(!(await moving()));
  console.log("Header, backgrounds, motion, tilt and accessibility OK");
} finally {
  await b.close();
}
