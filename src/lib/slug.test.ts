import assert from "node:assert/strict";
import { test } from "node:test";
import { slugify } from "./slug";

test("headings get the ids rehype-slug gives them", () => {
  assert.equal(slugify("¿Cómo cambio el idioma?"), "cómo-cambio-el-idioma");
  assert.equal(slugify("¡Arenas / kits_1!"), "arenas--kits_1");
});

test("a heading with a component gets the rendered id and no tag in the outline", async () => {
  const { extractHeadings } = await import("./docs");
  assert.deepEqual(extractHeadings('### Water Drop <Since v="1.12.0" />'), [{ id: "water-drop-", text: "Water Drop", level: 3 }]);
});
