"use client";

import { AnimatePresence, m } from "motion/react"; // domain animation (layoutId indicators, springs) the library helpers do not express; shares ThemeProvider's LazyMotion
import { SearchInput } from "@exylia-webs/ui";
import { useRouter } from "@tanstack/react-router";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { SearchEntry } from "@/lib/docs";
import { SearchHits, toRow } from "@/components/SearchHits";
import { useDict } from "@/content/useDict";
import type { Lang } from "@/content/registry";
import { byPlugin, prepare, rank, type Hit, type Prepared } from "@/lib/search-rank";

export { prepare, rank, type Hit, type Prepared };

/** Where a hit opens. */
export const hitHref = (lang: Lang, hit: Hit) => `/${lang}/docs/${hit.plugin}/${hit.slug}/${hit.section ? `#${hit.section.id}` : ""}`;

/** One request per language per page load, shared by every open of the dialog. */
const indexes = new Map<Lang, Promise<SearchEntry[]>>();

export function loadIndex(lang: Lang): Promise<SearchEntry[]> {
  let index = indexes.get(lang);
  if (!index) {
    index = fetch(`/${lang}/search-index.json`).then((res) => {
      if (!res.ok) throw new Error(`search index: HTTP ${res.status}`);
      return res.json() as Promise<SearchEntry[]>;
    });
    // A failed download is retried on the next open instead of being remembered.
    index.catch(() => indexes.delete(lang));
    indexes.set(lang, index);
  }
  return index;
}

export function SearchDialog({
  lang,
  open,
  onClose,
}: {
  lang: Lang;
  open: boolean;
  onClose: () => void;
}) {
  const d = useDict();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open || entries) return;
    let live = true;
    loadIndex(lang)
      .then((loaded) => live && setEntries(loaded))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [open, entries, lang]);

  const prepared = useMemo(() => prepare(entries ?? []), [entries]);
  // Typing stays responsive on a phone: ranking catches up instead of blocking each key.
  const deferredQuery = useDeferredValue(query);
  const hits = useMemo(() => byPlugin(rank(prepared, deferredQuery)), [prepared, deferredQuery]);

  useEffect(() => setCursor(0), [query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(id);
      document.body.style.overflow = "";
    };
  }, [open]);

  const go = useCallback(
    (hit: Hit) => {
      onClose();
      void router.navigate({ href: hitHref(lang, hit) });
    },
    [lang, onClose, router],
  );

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setCursor((c) => Math.min(c + 1, hits.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    } else if (event.key === "Enter" && hits[cursor]) {
      event.preventDefault();
      go(hits[cursor]);
    } else if (event.key === "Escape") {
      onClose();
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <m.div
          className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[14vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0 bg-canvas/75 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden
          />

          <m.div
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-paper/92 shadow-2xl shadow-black/60 backdrop-blur-2xl"
            role="dialog"
            aria-modal
          >
            <div className="border-b border-line p-3">
              <SearchInput
                ref={inputRef}
                value={query}
                onChange={setQuery}
                debounceMs={0}
                onKeyDown={onKeyDown}
                placeholder={d.search.placeholder}
              />
            </div>

            <div className="max-h-[52vh] overflow-y-auto scroll-thin p-2">
              {query && !entries && (
                <p className="px-3 py-8 text-center text-ui-sm text-ink-3 animate-pulse">
                  {d.search.loading}
                </p>
              )}

              {query && entries && hits.length === 0 && (
                <p className="px-3 py-8 text-center text-ui-sm text-ink-3">
                  {d.search.noResults} <span className="text-ink-2">{query}</span>
                </p>
              )}

              {!query && (
                <p className="px-3 py-8 text-center text-ui-sm text-ink-3">
                  {d.search.empty}
                </p>
              )}

              <ul>
                <SearchHits rows={hits.map((hit) => toRow(hit, hitHref(lang, hit), deferredQuery))} query={deferredQuery} cursor={cursor} setCursor={setCursor} id="search-hit" onPick={onClose} />
              </ul>
            </div>

            <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-ui-xs text-ink-3">
              <span>↑↓ {d.search.navigate}</span>
              <span>↵ {d.search.open}</span>
              <span className="ml-auto">
                {entries ? `${entries.length} ${d.search.pages}` : "…"}
              </span>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export { useSearchHotkey } from "./searchHotkey";
