import assert from "node:assert/strict";
import { test } from "node:test";
import type { SearchEntry } from "./docs";
import { byPlugin, marked, prepare, rank, snippet, terms } from "./search-rank";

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

test("a plugin's short name keeps other plugins that merely mention it below", () => {
  const index = prepare([entry("ExyliaStaff", "Commands", "ffa"), entry("ExyliaFFA", "Commands"), entry("ExyliaFFA", "Spawns", "commands")]);
  assert.deepEqual(rank(index, "ffa commands").map((h) => h.pluginName), ["ExyliaFFA", "ExyliaFFA", "ExyliaStaff"]);
});

test("hits group by plugin and the snippet marks the term, not the plugin's name", () => {
  assert.deepEqual(byPlugin([{ plugin: "a", n: 1 }, { plugin: "b", n: 2 }, { plugin: "a", n: 3 }]).map((h) => h.n), [1, 3, 2]);
  assert.deepEqual(terms("ffa Spawn", "ExyliaFFA"), ["spawn"]);
  assert.deepEqual(marked("Add a Spawn.", ["spawn"]), ["Add a ", "Spawn", "."]);
  assert.equal(snippet("Open the menu, then add a spawn point.", ["spawn"], "d"), "Open the menu, then add a spawn point.");
  assert.equal(snippet("Nothing here.", ["spawn"], "d"), "d");
});
