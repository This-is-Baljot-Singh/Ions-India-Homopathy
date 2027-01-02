import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(".next/server/app/index.html", "utf8").replace(
  /<script[\s\S]*?<\/script>/g,
  "",
);
test("six-section homepage shows the five approved growth labels", () => {
  assert.equal(html.match(/<section/g)?.length, 6);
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
test("educational chapters retain all 20 topics and the care guidance", () => {
  assert.equal(html.match(/data-topic=/g)?.length, 20);
  for (const term of [
    'href="#topics"',
    'href="#homeopathy"',
    "What is homeopathy?",
    "Do not delay medical care or stop prescribed treatment",
  ])
    assert.ok(html.includes(term), term);
});
test("The evidence button has been removed", () => {
  assert.ok(!html.includes("Read the evidence from NCCIH"));
});
test("Chapter sequence is continuous without a standalone Sleep Disorders section", () => {
  assert.doesNotMatch(html, /id="sleep-title"/);
  assert.deepEqual(
    [...html.matchAll(/data-value="(\d+)"/g)].map((m) => m[1]),
    ["01", "02", "03", "04"],
  );
  assert.match(html, /class="wave-ball"/);
});
test("Social and recognition chapters have introductory copy", () => {
  for (const id of ["connect-title", "recognition-title"])
    assert.match(html, new RegExp(`id="${id}"[^>]*>[^<]+</h2><p>[^<]+</p>`));
});
test("Recognition artwork contains four ordered category lanes", () => {
  assert.equal((html.match(/class="ring-segment"/g) || []).length, 4);
  assert.deepEqual(
    [...html.matchAll(/class="ring-label"[^>]*>([^<]+)/g)].map((m) => m[1]),
    ["Awards", "Lectures", "Events", "Charity"],
  );
});
