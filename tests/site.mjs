import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const file = ".next/server/app/index.html";
const html = existsSync(file)
  ? readFileSync(file, "utf8")
      .split("</body>")[0]
      .replace(/<script[\s\S]*?<\/script>/g, "")
  : "";
test("hero renders without JavaScript and five links point to page sections", () => {
  assert.ok(html.includes("Dr. Umang") && html.includes("Khanna"));
  assert.equal(html.match(/data-leaf=/g)?.length, 5);
  for (const [, id] of html.matchAll(/href="#([\w-]+)"/g))
    assert.ok(html.includes(`id="${id}"`), id);
});
