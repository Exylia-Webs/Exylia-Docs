// Type-only import: this module is also run by node:test.
import type { SearchEntry } from "./docs";

export type Hit = SearchEntry & { score: number; section?: SearchEntry["sections"][number] };

/** An entry with its fields lowercased once, not on every keystroke. */
export type Prepared = { entry: SearchEntry; plugin: string; title: string; description: string; sections: string[]; text: string };

export const prepare = (entries: SearchEntry[]): Prepared[] =>
  entries.map((entry) => ({
    entry,
    plugin: entry.pluginName.toLowerCase(),
    title: entry.title.toLowerCase(),
    description: entry.description.toLowerCase(),
    sections: entry.sections.map((s) => s.text.toLowerCase()),
    text: entry.haystack.toLowerCase(),
  }));

/** Cheap ranking: title hits beat plugin and description hits beat body hits. */
export function rank(prepared: Prepared[], query: string, limit = 8): Hit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/\s+/);
  const hits: Hit[] = [];
  // A word that is a plugin's own short name ("ffa", "clans") asks for that plugin's pages.
  const names = new Set(prepared.map((p) => p.plugin.replace("exylia", "")));
  const asked = words.filter((word) => names.has(word));

  for (const { entry, plugin, title, description, sections, text: hay } of prepared) {
    let score = asked.some((word) => !plugin.includes(word)) ? -60 : 0;
    for (const word of words) {
      const named = plugin.includes(word);
      if (named) score += 30;
      if (title === word) score += 60;
      else if (title.startsWith(word)) score += 40;
      else if (title.includes(word)) score += 26;
      if (description.includes(word)) score += 10;
      if (sections.some((text) => text.includes(word))) score += 14;
      if (hay.includes(word)) score += 4;
      else if (!named) score -= 40;
    }
    // A match that is a heading of the page, not its title, lands on that heading.
    const at = words.every((word) => title.includes(word) || plugin.includes(word)) ? -1 : sections.findIndex((text) => words.some((word) => text.includes(word) && !title.includes(word)));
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
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const rest = words.filter((word) => !pluginName.toLowerCase().includes(word));
  return rest.length ? rest : words;
}

/** `text` cut in pieces, the odd ones being matches. */
export function marked(text: string, words: string[]): string[] {
  return words.length ? text.split(new RegExp(`(${words.map(escape).join("|")})`, "i")) : [text];
}

/** A line of the page around the first word found, or its description. */
export function snippet(text: string, words: string[], fallback: string): string {
  const low = text.toLowerCase();
  const at = words.map((w) => low.indexOf(w)).find((i) => i >= 0);
  if (at === undefined) return fallback;
  const start = at > 40 ? text.indexOf(" ", at - 40) + 1 : 0;
  const end = text.indexOf(" ", at + 100);
  return `${start ? "… " : ""}${text.slice(start, end < 0 ? undefined : end).trim()}${end < 0 ? "" : " …"}`;
}
