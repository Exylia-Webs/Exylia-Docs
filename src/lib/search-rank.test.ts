import assert from "node:assert/strict";
import { test } from "node:test";
import type { SearchEntry } from "./docs";
import { prepare, rank } from "./search-rank";

const entry = (pluginName: string, title: string, text = ""): SearchEntry => ({
  plugin: pluginName.toLowerCase(), pluginName, id: title.toLowerCase(), slug: title.toLowerCase(), title, group: "", description: "", sections: [], haystack: `${title} ${text}`.toLowerCase(),
});

test("the plugin's name narrows a page search to that plugin", () => {
  const index = prepare([entry("ExyliaFFA", "Commands"), entry("ExyliaClans", "Commands"), entry("ExyliaFFA", "Arenas")]);
  const [first] = rank(index, "ffa commands");
  assert.equal(first.pluginName, "ExyliaFFA");
  assert.equal(first.title, "Commands");
  assert.deepEqual(rank(index, "zzz"), []);
});
