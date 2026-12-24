import { IntentLink as Link } from "@exylia-webs/ui";
import { PluginArt } from "@/components/PluginArt";
import { marked, snippet, terms, type Hit } from "@/lib/search-rank";

export type Row = { href: string; plugin: string; pluginName: string; page?: string; text: string };

/** A hit as a result row: the plugin first, then the page and its section, and the line that matched. */
export const toRow = (hit: Omit<Hit, "score">, href: string, query: string): Row => ({
  href,
  plugin: hit.plugin,
  pluginName: hit.pluginName,
  page: hit.section ? `${hit.title} › ${hit.section.text}` : hit.title,
  text: snippet(hit.haystack, query ? terms(query, hit.pluginName) : [], hit.description),
});

function Marked({ text, words }: { text: string; words: string[] }) {
  return marked(text, words).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

/** Options of a listbox, already in `byPlugin` order: the plugin's icon opens each group. */
export function SearchHits({ rows, query, cursor, setCursor, id, onPick }: { rows: Row[]; query: string; cursor: number; setCursor: (i: number) => void; id: string; onPick?: () => void }) {
  return rows.map((row, i) => {
    const words = terms(query, row.pluginName);
    const first = row.plugin !== rows[i - 1]?.plugin;
    return (
      <li key={row.href} role="presentation" className={first && i ? "mt-1 border-t border-line pt-1" : ""}>
        <Link
          id={`${id}-${i}`}
          role="option"
          aria-selected={i === cursor}
          tabIndex={-1}
          href={row.href}
          onClick={onPick}
          onPointerMove={() => setCursor(i)}
          className="search-hit"
        >
          {first ? <PluginArt id={row.plugin} size={30} /> : <span className="w-[30px] shrink-0" />}
          <span className="min-w-0 flex-1">
            <b>
              {row.pluginName}
              {row.page && (
                <>
                  <span className="text-ink-3"> › </span>
                  <Marked text={row.page} words={words} />
                </>
              )}
            </b>
            <span>
              <Marked text={row.text} words={words} />
            </span>
          </span>
        </Link>
      </li>
    );
  });
}
