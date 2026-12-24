"use client";

import { ModK } from "@/components/ModK";
import { useRouter } from "@tanstack/react-router";
import { lazy, Suspense, useCallback, useState } from "react";
import { Kbd } from "@exylia-webs/ui";
import { FrontHeader } from "@exylia-webs/ui/front";
import { useSearchHotkey } from "./searchHotkey";

/** The dialog (and its ranking) downloads the first time the reader opens search, not with every page. */
const SearchDialog = lazy(() => import("./Search").then((m) => ({ default: m.SearchDialog })));
import { LANGS, SITE, type Lang } from "@/content/registry";
import { useDict } from "@/content/useDict";
import { rememberLang } from "@/lib/lang";

/**
 * Switches language without losing the page: every page lists its own URL in each language as an
 * hreflang alternate in the head, so the reader lands on the same page instead of the index.
 */
export function useSwitchLang(lang: Lang) {
  const router = useRouter();
  return (next: string) => {
    if (next === lang || !LANGS.includes(next as Lang)) return;
    rememberLang(next as Lang);
    const alternate = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${next}"]`);
    void router.navigate({ href: alternate ? new URL(alternate.href).pathname : `/${next}/${window.location.hash}` });
  };
}

export function Nav({ lang, front = false }: { lang: Lang; front?: boolean }) {
  const d = useDict();
  const [search, setSearchState] = useState(false);
  // Mounted from the first open on, so closing keeps its exit animation.
  const [opened, setOpened] = useState(false);
  const setSearch = useCallback((open: boolean) => {
    if (open) setOpened(true);
    setSearchState(open);
  }, []);
  const switchLang = useSwitchLang(lang);

  return (
    <>
      <FrontHeader
        name="Docs"
        product="docs"
        href={`/${lang}/`}
        links={[
          { label: d.nav.plugins, href: `/${lang}/#plugins` },
          { label: d.nav.help, href: front ? `/${lang}/#help` : SITE.discord },
        ]}
        locales={LANGS}
        locale={lang}
        onLocale={switchLang}
        // The front page has its own field, so the bar carries none there.
        search={front ? undefined : <SearchButton onOpen={() => setSearch(true)} label={d.nav.search} />}
      />
      {!front && <Hotkey onOpen={() => setSearch(true)} />}
      {opened && (
        <Suspense fallback={null}>
          <SearchDialog lang={lang} open={search} onClose={() => setSearch(false)} />
        </Suspense>
      )}
    </>
  );
}

function Hotkey({ onOpen }: { onOpen: () => void }) {
  useSearchHotkey(onOpen);
  return null;
}

function SearchButton({ onOpen, label }: { onOpen: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="focus-ring flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg border border-line bg-paper px-3 text-ui-sm text-ink-3 transition-colors hover:border-line-2 hover:text-ink pointer-coarse:h-11"
    >
      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden>
        <circle cx="7.2" cy="7.2" r="4.4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10.6 10.6L13.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span>{label}</span>
      <span className="ml-auto hidden sm:block"><Kbd><ModK /></Kbd></span>
    </button>
  );
}
