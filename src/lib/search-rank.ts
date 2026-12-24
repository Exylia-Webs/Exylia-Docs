// Type-only import: this module is also run by node:test.
import type { SearchEntry } from "./docs";

export type Hit = SearchEntry & { score: number; section?: SearchEntry["sections"][number] };

/** An entry with its fields lowercased once, not on every keystroke. */
export type Prepared = { entry: SearchEntry; plugin: string; title: string; description: string; sections: string[] };

export const prepare = (entries: SearchEntry[]): Prepared[] =>
  entries.map((entry) => ({
    entry,
    plugin: entry.pluginName.toLowerCase(),
    title: entry.title.toLowerCase(),
    description: entry.description.toLowerCase(),
    sections: entry.sections.map((s) => s.text.toLowerCase()),
  }));

/** Cheap ranking: title hits beat plugin and description hits beat body hits. */
export function rank(prepared: Prepared[], query: string, limit = 8): Hit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/\s+/);
  const hits: Hit[] = [];

  for (const { entry, plugin, title, description, sections } of prepared) {
    let score = 0;
    for (const word of words) {
      const named = plugin.includes(word);
      if (named) score += 30;
      if (title === word) score += 60;
      else if (title.startsWith(word)) score += 40;
      else if (title.includes(word)) score += 26;
      if (description.includes(word)) score += 10;
      if (sections.some((text) => text.includes(word))) score += 14;
      if (entry.haystack.includes(word)) score += 4;
      else if (!named) score -= 40;
    }
    // A match that is a heading of the page, not its title, lands on that heading.
    const at = words.every((word) => title.includes(word) || plugin.includes(word)) ? -1 : sections.findIndex((text) => words.some((word) => text.includes(word) && !title.includes(word)));
    if (score > 0) hits.push({ ...entry, score, section: entry.sections[at] });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
