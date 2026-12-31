import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(".next/server/app/index.html", "utf8").replace(
  /<script[\s\S]*?<\/script>/g,
  "",
);
test("two-section preview shows the five approved growth labels", () => {
  assert.equal(html.match(/<section/g)?.length, 2);
  assert.equal(html.match(/data-stat=/g)?.length, 5);
  for (const s of [
    "160+ countries",
    "21+ years",
    "700+ diseases",
    "10+ doctors",
    "10.3M+ patients",
  ])
    assert.ok(html.includes(s), s);
});
