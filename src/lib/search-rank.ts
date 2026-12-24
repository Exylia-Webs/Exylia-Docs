// Type-only import: this module is also run by node:test.
import type { SearchEntry } from "./docs";

export type Hit = SearchEntry & { score: number; section?: SearchEntry["sections"][number] };

/** Lower case and without accents, the same length as the text for the letters we write. */
export const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** An entry with its fields folded once, not on every keystroke. */
export type Prepared = { entry: SearchEntry; plugin: string; title: string; description: string; sections: string[]; text: string };

export const prepare = (entries: SearchEntry[]): Prepared[] =>
  entries.map((entry) => ({
    entry,
    plugin: fold(entry.pluginName),
    title: fold(entry.title),
    description: fold(entry.description),
    sections: entry.sections.map((s) => fold(s.text)),
    text: fold(entry.haystack),
  }));

/** Spanish infinitives as titles write them: "configurar arenas" is the title "Configura arenas". */
const bare = (text: string) => text.replace(/\b(\w{5,}[aei])r\b/g, "$1");

const short = (plugin: string) => plugin.replace("exylia", "");

/** Edits (a swap of two letters counts as one) between two words. */
function distance(a: string, b: string): number {
  let before: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = last;
    last = row;
  }
  return last[b.length];
}

/** The words of titles, names, descriptions and headings, with how often each is used: what a typo is corrected to. */
const vocabularies = new WeakMap<Prepared[], Map<string, number>>();
function vocabulary(prepared: Prepared[]) {
  let words = vocabularies.get(prepared);
  if (!words) {
    words = new Map();
    for (const p of prepared) for (const word of [p.plugin, p.title, p.description, ...p.sections].join(" ").match(/[a-z]{4,}/g) ?? []) words.set(word, (words.get(word) ?? 0) + 1);
    vocabularies.set(prepared, words);
  }
  return words;
}

/** The query as it will be searched: folded, and a word no page contains swapped for the closest one that pages use. */
export function correct(prepared: Prepared[], query: string): string {
  return fold(query.trim())
    .split(/\s+/)
    .map((word) => {
      if (word.length < 4 || !/^[a-z]+$/.test(word) || prepared.some((p) => p.text.includes(word) || p.plugin.includes(word) || p.title.includes(word))) return word;
      let best = word;
      let score = word.length >= 8 ? 3 : 2;
      let used = 0;
      for (const [known, count] of vocabulary(prepared)) {
        if (Math.abs(known.length - word.length) >= score) continue;
        const d = distance(word, known);
        if (d < score || (d === score && best !== word && count > used)) [best, score, used] = [known, d, count];
      }
      return best;
    })
    .join(" ");
}

/**
 * Best first: a plugin's name (spaced or joined) opens its own page, then an exact title, then title,
 * plugin, heading, description and body matches.
 */
export function rank(prepared: Prepared[], query: string, limit = 8): Hit[] {
  if (!query.trim()) return [];
  const q = correct(prepared, query);
  const words = q.split(/\s+/);
  const hits: Hit[] = [];
  // A word that is a plugin's own short name ("ffa", "clans") asks for that plugin's pages.
  const plugins = new Map(prepared.map((p) => [short(p.plugin), p]));
  const asked = words.filter((word) => plugins.has(word));
  // "practice core", "exyliapets", "killeffect": the whole query is a name, or the start of one.
  const name = q.replace(/[\s_-]+/g, "").replace(/^exylia/, "");

  for (const [own, { plugin, entry }] of plugins) {
    const exact = own === name || (entry.plugin === "exyliapractice" && name === "practicecore");
    if (!exact && (name.length < 4 || !own.startsWith(name))) continue;
    const intro = prepared.find((p) => p.plugin === plugin && p.entry.id === "introduction")?.entry;
    hits.push({ ...entry, id: "", slug: "", title: entry.pluginName, group: "", description: intro?.description ?? "", sections: [], haystack: "", score: exact ? 2000 : 300 });
  }

  for (const { entry, plugin, title, description, sections, text } of prepared) {
    let score = asked.some((word) => !plugin.includes(word)) ? -60 : 0;
    if (bare(title) === bare(q)) score += 1000;
    if (short(plugin) === name) score += 50;
    for (const word of words) {
      const named = plugin.includes(word);
      if (named) score += 30;
      if (title === word) score += 60;
      else if (title.startsWith(word)) score += 40;
      else if (title.includes(word)) score += 26;
      if (description.includes(word)) score += 10;
      if (sections.some((heading) => heading.includes(word))) score += 14;
      if (text.includes(word)) score += 4;
      else if (!named) score -= 40;
    }
    // A match that is a heading of the page, not its title, lands on that heading.
    const at = words.every((word) => title.includes(word) || plugin.includes(word)) ? -1 : sections.findIndex((heading) => words.some((word) => heading.includes(word) && !title.includes(word)));
    if (score > 0) hits.push({ ...entry, score, section: entry.sections[at] });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Hits of one plugin together, plugins in the order of their best hit. */
export function byPlugin<T extends { plugin: string }>(hits: T[]): T[] {
  const order = [...new Set(hits.map((h) => h.plugin))];
  return [...hits].sort((a, b) => order.indexOf(a.plugin) - order.indexOf(b.plugin));
}

const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The words worth marking: not the ones that only name the plugin. */
export function terms(query: string, pluginName: string): string[] {
  const words = fold(query.trim()).split(/\s+/).filter(Boolean);
  const rest = words.filter((word) => !fold(pluginName).includes(word));
  return rest.length ? rest : words;
}

/** `text` cut in pieces, the odd ones being matches (accents do not matter). */
export function marked(text: string, words: string[]): string[] {
  if (!words.length) return [text];
  let at = 0;
  return fold(text)
    .split(new RegExp(`(${words.map(escape).join("|")})`))
    .map((part) => text.slice(at, (at += part.length)));
}

/** A line of the page around the first word found, or its description. */
export function snippet(text: string, words: string[], fallback: string): string {
  const low = fold(text);
  const at = words.map((w) => low.indexOf(w)).find((i) => i >= 0);
  if (at === undefined) return fallback;
  const start = at > 40 ? text.indexOf(" ", at - 40) + 1 : 0;
  const end = text.indexOf(" ", at + 100);
  return `${start ? "… " : ""}${text.slice(start, end < 0 ? undefined : end).trim()}${end < 0 ? "" : " …"}`;
}
