import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(".next/server/app/index.html", "utf8").replace(
  /<script[\s\S]*?<\/script>/g,
  "",
);
test("four-section preview shows the five approved growth labels", () => {
  assert.equal(html.match(/<section/g)?.length, 4);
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
test("educational sections link to all 20 topics and the evidence source", () => {
  assert.equal(html.match(/data-topic=/g)?.length, 20);
  for (const term of [
    'href="#topics"',
    'href="#homeopathy"',
    "What is homeopathy?",
    "https://www.nccih.nih.gov/health/homeopathy",
  ])
    assert.ok(html.includes(term), term);
});
