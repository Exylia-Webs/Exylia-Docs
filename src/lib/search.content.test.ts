// Query -> first result, over the real index of each language.
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSearchIndex } from "./docs";
import { prepare, rank } from "./search-rank";

/** `plugin` alone is the plugin's own page, `plugin/slug` one of its pages, `*`+`/slug` that page of any plugin. */
const TABLE: Record<"en" | "es", [string, string][]> = {
  en: [
    ["set up arenas", "exyliapractice/arenas"],
    ["practice core", "exyliapractice"],
    ["kill effect", "exyliakilleffect"],
    ["exyliapets", "exyliapets"],
    ["duels", "exyliaduels"],
    ["permisions", "*/permissions"],
    ["reload command", "*/commands"],
    ["koth", "exyliacapture/*"],
    ["mysql", "*/*"],
    ["change language", "*/*"],
  ],
  es: [
    ["configura las arenas", "exyliapractice/arenas"],
    ["configurar arenas", "*/arenas"],
    ["practice core", "exyliapractice"],
    ["kill effect", "exyliakilleffect"],
    ["exyliapets", "exyliapets"],
    ["duels", "exyliaduels"],
    ["permissos", "*/permisos"],
    ["comando reload", "*/comandos"],
    ["koth", "exyliacapture/*"],
    ["mysql", "*/*"],
    ["cambiar idioma", "*/*"],
  ],
};

for (const lang of ["en", "es"] as const) {
  test(`first result, ${lang}`, async () => {
    const prepared = prepare(await buildSearchIndex(lang));
    const got = TABLE[lang].map(([query, want]) => {
      const hit = rank(prepared, query)[0];
      const found = hit ? `${hit.plugin}${hit.slug ? `/${hit.slug}` : ""}` : "nothing";
      console.log(`${lang}  ${query.padEnd(18)} ${found}  (${hit?.title ?? ""})`);
      const [plugin, slug] = want.split("/");
      const ok = hit && (plugin === "*" || hit.plugin === plugin) && (slug === "*" || (slug ?? "") === hit.slug);
      return ok ? "" : `${query}: wanted ${want}, got ${found}`;
    });
    assert.deepEqual(got.filter(Boolean), []);
  });
}
