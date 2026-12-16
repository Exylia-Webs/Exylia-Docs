import { DEFAULT_LANG, LANGS, SITE, type Lang } from "@/content/registry";

/**
 * A page's head: title, description, canonical and its hreflang set, Open Graph and the X card.
 * `paths` is this page's path in every language (`/en/docs/exyliaffa/introduction/`), `image` the
 * path of its preview card. TanStack keeps the deepest route's meta per name, so each page passes its full set.
 */
export function seo({
  lang,
  paths,
  title,
  documentTitle = `${title} — ${SITE.name}`,
  description,
  image,
}: {
  lang: Lang;
  paths: Record<Lang, string>;
  title: string;
  /** The tab's title, when it is not `title — Exylia Docs` (the landing). */
  documentTitle?: string;
  description: string;
  image: string;
}) {
  const url = `${SITE.url}${paths[lang]}`;
  const card = `${SITE.url}${image}`;
  return {
    meta: [
      { title: documentTitle },
      { name: "description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE.name },
      { property: "og:url", content: url },
      { property: "og:locale", content: lang === "es" ? "es_ES" : "en_US" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:image", content: card },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: card },
    ],
    links: [
      { rel: "canonical", href: url },
      ...LANGS.map((l) => ({ rel: "alternate", hrefLang: l, href: `${SITE.url}${paths[l]}` })),
      { rel: "alternate", hrefLang: "x-default", href: `${SITE.url}${paths[DEFAULT_LANG]}` },
    ],
  };
}

/** The head of a page that turned out not to exist (its loader threw notFound): a title, never indexed. */
export const MISSING = { meta: [{ title: "404 — Exylia Docs" }, { name: "robots", content: "noindex" }] };
