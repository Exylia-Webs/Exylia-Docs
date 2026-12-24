"use client";

import { IntentLink as Link, Kbd } from "@exylia-webs/ui";
import { useRouter } from "@tanstack/react-router";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { ModK } from "@/components/ModK";
import { useSearchHotkey } from "@/components/searchHotkey";
import type { Lang } from "@/content/registry";
import { useDict } from "@/content/useDict";
import type { Prepared } from "@/lib/search-rank";
import type { LandingPlugin } from "@/server/docs";

/** The three things people come for most, plus the API: the page ids each one covers. */
const TASKS = { all: null, install: ["installation"], commands: ["commands", "permissions"], config: ["configuration", "placeholders"], api: ["api"] };
type Task = keyof typeof TASKS;

/** Ranking and index download on the first sign of intent, not with the page. */
const load = () => import("@/components/Search");

type Row = { href: string; title: string; detail: string; kind: "plugin" | "page" };

/** The field of the front page: results open under it as the reader types. */
export function HeroSearch({ lang, plugins, total }: { lang: Lang; plugins: LandingPlugin[]; total: number }) {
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
    const q = deferred.toLowerCase();
    const found: Row[] =
      q && task === "all"
        ? plugins
            .filter((p) => !p.href && p.name.toLowerCase().includes(q))
            .slice(0, 3)
            .map((p) => ({ href: `/${lang}/docs/${p.id}/`, title: p.name, detail: p.tagline, kind: "plugin" }))
        : [];
    if (!index) return found;
    // A task picked with nothing typed lists that page for every plugin.
    const hits = deferred ? index.m.rank(scoped, deferred, 8) : task === "all" ? [] : scoped.map((p) => ({ ...p.entry, section: undefined }));
    return [
      ...found,
      ...hits.map((h): Row => ({
        href: index.m.hitHref(lang, { ...h, score: 0 }),
        title: h.section ? `${h.title} › ${h.section.text}` : h.title,
        detail: h.pluginName,
        kind: "page",
      })),
    ];
  }, [deferred, task, plugins, index, scoped, lang]);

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
          {rows.map((row, i) => (
            <li key={row.href} role="presentation">
              {row.kind !== rows[i - 1]?.kind && (
                <p aria-hidden className="d-group">{row.kind === "plugin" ? t.plugins : t.pages}</p>
              )}
              <Link
                id={`${list}-${i}`}
                role="option"
                aria-selected={i === cursor}
                tabIndex={-1}
                href={row.href}
                onPointerMove={() => setCursor(i)}
                className="d-hit"
              >
                <b>{row.title}</b>
                <span>{row.detail}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="d-status" role="status">
          {failed ? s.failed : !index ? s.loading : deferred && rows.length === 0 ? `${s.noResults} ${deferred}` : ""}
        </p>
      </div>
    </div>
  );
}
