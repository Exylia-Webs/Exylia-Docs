// Marketplace listings link to /docs/<plugin>/: nothing under it may lead to a page where one can buy.
// The shared Products menu (the design system's) is the one way to our store from there.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { plugins } from "../content/registry";

const root = new URL("../../", import.meta.url);
const files = (dir: string) => readdirSync(new URL(dir, root), { recursive: true, encoding: "utf8" }).filter((f) => /\.(mdx|tsx)$/.test(f)).map((f) => `${dir}${f}`);
const BUY = /builtbybit\.com|plugins\.exylia\.net|link\.exylia\.net\/@services|storeUrl|SITE\.store/;

test("no plugin page links to BuiltByBit or our store", () => {
  // The pages' text, and every component a page under /docs/<plugin> is built with.
  const sources = [...files("content/"), ...files("src/components/docs/"), "src/routes/$lang/docs/$plugin.tsx"];
  assert.deepEqual(sources.filter((f) => BUY.test(readFileSync(new URL(f, root), "utf8"))), []);
  // The footer links the store only when asked to, and plugin pages do not ask.
  assert.doesNotMatch(readFileSync(new URL("src/routes/$lang/docs/$plugin.tsx", root), "utf8"), /<Footer[^>]*\bstore\b/);
  // The shared footer lists every product: on plugin pages the store is hidden from its row.
  assert.match(readFileSync(new URL("src/styles.css", root), "utf8"), /\.d-reading \.fx-foot-family a\[href\^="https:\/\/plugins\.exylia\.net"\] \{ display: none; \}/);
});

// A download is not a purchase: free plugins keep theirs.
test("a free plugin downloads from Modrinth or GitHub, never from a shop", () => {
  const downloads = plugins.flatMap((p) => p.download ?? []);
  assert.equal(downloads.length, 8);
  for (const url of downloads) assert.match(url, /^https:\/\/(modrinth\.com|github\.com)\//);
});
