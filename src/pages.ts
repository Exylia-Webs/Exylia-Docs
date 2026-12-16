// Relative imports only: vite.config.ts loads this file before the `@/` alias exists.
import { DEFAULT_LANG, LANGS, plugins, SITE, type Lang } from "./content/registry";

export const ORIGIN = SITE.url;

type Page = {
  path: string;
  sitemap?: { exclude?: boolean; priority?: number; alternateRefs?: { href: string; hreflang: string }[] };
};

/** One page's URL in every language, plus x-default, as the sitemap's alternates. */
const alternates = (path: (lang: Lang) => string) => [
  ...LANGS.map((lang) => ({ hreflang: lang, href: `${ORIGIN}${path(lang)}` })),
  { hreflang: "x-default", href: `${ORIGIN}${path(DEFAULT_LANG)}` },
];

const documented = plugins.filter((p) => p.nav.length > 0);

/**
 * Every file the build prerenders (from the registry, never crawled) and the sitemap lists:
 * landings, overviews and doc pages in each language (trailing slash: today's URLs), the search
 * indexes, the llms.txt files and the one 404 page.
 */
export const PAGES: Page[] = [
  ...LANGS.flatMap((lang): Page[] => [
    { path: `/${lang}/`, sitemap: { priority: 1, alternateRefs: alternates((l) => `/${l}/`) } },
    { path: `/${lang}/search-index.json`, sitemap: { exclude: true } },
    ...documented.flatMap((p): Page[] => [
      { path: `/${lang}/docs/${p.id}/`, sitemap: { priority: 0.8, alternateRefs: alternates((l) => `/${l}/docs/${p.id}/`) } },
      { path: `/${lang}/docs/${p.id}/llms.txt`, sitemap: { exclude: true } },
      ...p.nav.flatMap((group) =>
        group.pages.map((ref): Page => ({
          path: `/${lang}/docs/${p.id}/${ref.slugs[lang]}/`,
          sitemap: { priority: 0.6, alternateRefs: alternates((l) => `/${l}/docs/${p.id}/${ref.slugs[l]}/`) },
        })),
      ),
    ]),
  ]),
  { path: "/llms.txt", sitemap: { exclude: true } },
  { path: "/404/", sitemap: { exclude: true } },
];
