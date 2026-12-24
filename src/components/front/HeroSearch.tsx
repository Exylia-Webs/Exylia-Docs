"use client";

import { Kbd } from "@exylia-webs/ui";
import { useRouter } from "@tanstack/react-router";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { ModK } from "@/components/ModK";
import { NoResults, SearchHits, toRow, type Row } from "@/components/SearchHits";
import { useSearchHotkey } from "@/components/searchHotkey";
import type { Lang } from "@/content/registry";
import { useDict } from "@/content/useDict";
import { byPlugin, type Prepared } from "@/lib/search-rank";

/** The three things people come for most, plus the API: the page ids each one covers. */
const TASKS = { all: null, install: ["installation"], commands: ["commands", "permissions"], config: ["configuration", "placeholders"], api: ["api"] };
type Task = keyof typeof TASKS;

/** Ranking and index download on the first sign of intent, not with the page. */
const load = () => import("@/components/Search");

/** The field of the front page: results open under it as the reader types. */
export function HeroSearch({ lang, total }: { lang: Lang; total: number }) {
  const t = useDict().front;
  const s = useDict().search;
  const router = useRouter();
  const list = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [task, setTask] = useState<Task>("all");
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [index, setIndex] = useState<{ entries: Prepared[]; m: Awaited<ReturnType<typeof load>> } | null>(null);
  const [failed, setFailed] = useState(false);
  const deferred = useDeferredValue(query).trim();

  const warm = () => {
    if (index) return;
    setFailed(false);
    load()
      .then((m) => m.loadIndex(lang).then((e) => setIndex({ entries: m.prepare(e), m })))
      .catch(() => setFailed(true));
  };
  useSearchHotkey(() => {
    input.current?.focus();
    input.current?.scrollIntoView({ block: "nearest" });
    setOpen(true);
  });

  const scoped = useMemo(() => {
    const ids = TASKS[task];
    return index && ids ? index.entries.filter((p) => ids.includes(p.entry.id)) : (index?.entries ?? []);
  }, [index, task]);

  const rows = useMemo<Row[]>(() => {
    // A task picked with nothing typed lists that page for every plugin.
    if (!index) return [];
    const searched = index.m.correct(index.entries, deferred);
    const hits = deferred ? index.m.rank(scoped, deferred, 8) : task === "all" ? [] : scoped.map((p) => ({ ...p.entry, score: 0, section: undefined }));
    // A scope asks for one kind of page, never a plugin's own.
    return byPlugin(hits.filter((h) => task === "all" || h.slug).map((h) => toRow(h, index.m.hitHref(lang, h), searched)));
  }, [deferred, task, index, scoped, lang]);

  useEffect(() => setCursor(0), [deferred, task]);
  useEffect(() => {
    document.getElementById(`${list}-${cursor}`)?.scrollIntoView({ block: "nearest" });
  }, [cursor, list]);

  const shown = open && (deferred !== "" || task !== "all");

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setCursor((c) => Math.max(0, Math.min(c + (e.key === "ArrowDown" ? 1 : -1), rows.length - 1)));
    } else if (e.key === "Enter" && shown && rows[cursor]) {
      e.preventDefault();
      void router.navigate({ href: rows[cursor].href });
    } else if (e.key === "Escape") {
      if (shown) setOpen(false);
      else setQuery("");
    }
  }

  return (
    <div
      className="d-search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onPointerEnter={warm}
    >
      <div className="d-field">
        <span className="d-glass" aria-hidden />
        <input
          ref={input}
          role="combobox"
          aria-expanded={shown}
          aria-controls={list}
          aria-activedescendant={shown && rows[cursor] ? `${list}-${cursor}` : undefined}
          aria-label={t.searchLabel.replace("{n}", String(total))}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          value={query}
          placeholder={t.placeholder}
          onFocus={() => {
            warm();
            setOpen(true);
          }}
          onChange={(e) => {
            warm();
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        <span className="d-keys">
          <Kbd>/</Kbd>
          <Kbd><ModK /></Kbd>
        </span>
      </div>

      <div className="d-scope" role="group" aria-label={t.scope}>
        {(Object.keys(TASKS) as Task[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={task === key}
            onClick={() => {
              warm();
              setTask(task === key ? "all" : key);
              setOpen(true);
              input.current?.focus({ preventScroll: true });
            }}
          >
            {t[key]}
          </button>
        ))}
      </div>

      <div className="d-results" hidden={!shown}>
        <ul role="listbox" id={list} aria-label={t.pages}>
          <SearchHits rows={rows} query={index ? index.m.correct(index.entries, deferred) : deferred} cursor={cursor} setCursor={setCursor} id={list} />
        </ul>
        <p className="d-status" role="status">
          {failed ? s.failed : !index ? s.loading : ""}
        </p>
        {index && deferred && rows.length === 0 && <NoResults lang={lang} query={deferred} />}
      </div>
    </div>
  );
}
