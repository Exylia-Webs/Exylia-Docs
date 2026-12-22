"use client";

import { ModK } from "@/components/ModK";
import { useRouter } from "@tanstack/react-router";
import { lazy, Suspense, useCallback, useState } from "react";
import { IntentLink as Link, LanguageSelect, ThemeToggle } from "@exylia-webs/ui";
import { LandingBrand, SiteHeader } from "@exylia-webs/ui/site";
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
function useSwitchLang(lang: Lang) {
  const router = useRouter();
  return (next: string) => {
    if (next === lang || !LANGS.includes(next as Lang)) return;
    rememberLang(next as Lang);
    const alternate = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${next}"]`);
    void router.navigate({ href: alternate ? new URL(alternate.href).pathname : `/${next}/${window.location.hash}` });
  };
}

export function Nav({ lang }: { lang: Lang }) {
  const d = useDict();
  const links = [
    { label: d.nav.plugins, href: `/${lang}/#plugins` },
    { label: d.nav.ecosystem, href: `/${lang}/#how` },
  ];
  const [search, setSearchState] = useState(false);
  // Mounted from the first open on, so closing keeps its exit animation.
  const [opened, setOpened] = useState(false);
  const setSearch = useCallback((open: boolean) => {
    if (open) setOpened(true);
    setSearchState(open);
  }, []);
  const switchLang = useSwitchLang(lang);
  useSearchHotkey(useCallback(() => setSearch(true), [setSearch]));

  const searchButton = (
    <button
      type="button"
      onClick={() => setSearch(true)}
      className="focus-ring flex h-9 w-full items-center gap-2.5 rounded-lg border border-line bg-paper px-3 text-ui-sm text-ink-3 transition-colors hover:border-line-2 hover:text-ink"
    >
      <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden>
        <circle cx="7.2" cy="7.2" r="4.4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10.6 10.6L13.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span>{d.nav.search}</span>
      <kbd className="ml-auto hidden rounded border border-line px-1.5 py-0.5 font-mono text-ui-xs text-ink-3 sm:block"><ModK /></kbd>
    </button>
  );
  const linkCls = "rounded-lg px-2 py-1.5 text-ui-sm text-ink-3 transition-colors hover:text-ink";

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50">
        <p className="border-b border-line bg-canvas px-6 py-1.5 text-center text-ui-sm text-ink-3">{d.nav.aiNotice}</p>
        <SiteHeader
          className="relative"
          menuLabel={d.nav.menu}
          brand={<LandingBrand name="Exylia Docs" href={`/${lang}/`} />}
          search={searchButton}
          nav={
            <>
              {links.map((l) => (
                <Link key={l.href} href={l.href} className={linkCls}>
                  {l.label}
                </Link>
              ))}
              <a href={SITE.discord} target="_blank" rel="noopener noreferrer" className={linkCls}>
                Discord
              </a>
              <LanguageSelect locales={LANGS} locale={lang} onChange={switchLang} />
            </>
          }
          controls={<ThemeToggle />}
          menu={
            <>
              {searchButton}
              {links.map((l) => (
                <Link key={l.href} href={l.href} className={`${linkCls} py-3`}>
                  {l.label}
                </Link>
              ))}
              <a href={SITE.discord} target="_blank" rel="noopener noreferrer" className={`${linkCls} py-3`}>
                Discord ↗
              </a>
              <LanguageSelect locales={LANGS} locale={lang} onChange={switchLang} />
            </>
          }
        />
      </div>

      {opened && (
        <Suspense fallback={null}>
          <SearchDialog lang={lang} open={search} onClose={() => setSearch(false)} />
        </Suspense>
      )}
    </>
  );
}
