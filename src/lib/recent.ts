"use client";

import { useSyncExternalStore } from "react";

/** The last pages this browser opened, newest first. Per browser: nothing to sign in to. */
export type Recent = { href: string; title: string; plugin: string };

const KEY = "exylia-recent";
const EMPTY: Recent[] = [];
let cache: { raw: string | null; list: Recent[] } = { raw: null, list: EMPTY };

function read(): Recent[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== cache.raw) cache = { raw, list: raw ? (JSON.parse(raw) as Recent[]) : EMPTY };
  } catch {
    return EMPTY;
  }
  return cache.list;
}

export function remember(page: Recent) {
  try {
    localStorage.setItem(KEY, JSON.stringify([page, ...read().filter((p) => p.href !== page.href)].slice(0, 6)));
  } catch {}
}

/** Empty on the server and before hydration. */
export function useRecent(lang: string): Recent[] {
  const all = useSyncExternalStore(() => () => {}, read, () => EMPTY);
  return all.length ? all.filter((p) => p.href.startsWith(`/${lang}/`)) : all;
}
