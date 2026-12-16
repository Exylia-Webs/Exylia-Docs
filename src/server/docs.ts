import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { z } from "zod";
import { COPY } from "@/components/landing/copy";
import { getPlugin, groupByCategory, LANGS, pageCount, plugins, SITE, translateSlug, type Lang, type Plugin } from "@/content/registry";
import type { ExplorerFile } from "@/components/docs/ConfigExplorer";
import { toPlainText } from "@/lib/assistant/docs-tools";
import { buildConfigMap, noteFor } from "@/lib/config-map";
import { type DocMeta, getFlatNav, getNav, getNeighbours, type Heading, type NavSection, readDoc } from "@/lib/docs";
import { compileMdx } from "@/lib/mdx.server";

// Inputs are checked before anything touches the disk: a language we have, ids and slugs in the
// registry's form (no dots, no slashes), so a crafted call can never walk out of content/.
const id = z.string().regex(/^[a-z0-9-]{1,80}$/);
const NavInput = z.object({ lang: z.enum(LANGS), plugin: id });
const PageInput = NavInput.extend({ slug: id });

// Both functions are static: the prerender runs them once per page and writes their answer next to
// the HTML, and a client navigation fetches that file. No server work for a docs page at runtime.

/** What the client draws of a plugin. The registry (160 KB of every plugin's pages) never ships to the browser. */
export type PluginCard = {
  id: string;
  name: string;
  version: string;
  banner: string;
  summary: string;
  minecraft: string;
  category: string;
  purchase?: string;
  download?: string;
};
const card = (p: Plugin, lang: Lang): PluginCard => ({
  id: p.id,
  name: p.name,
  version: p.version,
  banner: p.banner,
  summary: p.summary[lang],
  minecraft: p.minecraft,
  category: p.category[lang],
  purchase: p.purchase,
  download: p.download,
});

/** A plugin's card and sidebar, with titles from each page's frontmatter. Null when it has no docs. */
export const getPluginNav = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .validator(NavInput)
  .handler(({ data }): { plugin: PluginCard; sections: NavSection[] } | null => {
    const entry = getPlugin(data.plugin);
    if (!entry || entry.nav.length === 0) return null;
    return { plugin: card(entry, data.lang), sections: getNav(entry.id, data.lang) };
  });

export type SwitcherGroup = { key: string; label: string; plugins: (Pick<PluginCard, "id" | "name" | "version" | "banner"> & { ready: boolean })[] };

/** The plugin switcher's catalogue, by category. Fetched when the switcher is about to open, not with every page. */
export const getPluginList = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .validator(z.object({ lang: z.enum(LANGS) }))
  .handler(({ data }): SwitcherGroup[] =>
    groupByCategory().map((g) => ({
      key: g.key,
      label: g.label[data.lang],
      plugins: g.plugins.map((p) => ({ id: p.id, name: p.name, version: p.version, banner: p.banner, ready: p.nav.length > 0 })),
    })),
  );

/** A catalogue card on the landing; `href` is the store page of a plugin that has no docs yet. */
export type LandingPlugin = { id: string; name: string; banner: string; tagline: string; pages: number; href?: string };

/** The landing's catalogue and copy in one language: the registry and the other language stay on the server. */
export const getLanding = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .validator(z.object({ lang: z.enum(LANGS) }))
  .handler(({ data }) => {
    const lang = data.lang;
    const list: LandingPlugin[] = plugins.map((p) => ({
      id: p.id,
      name: p.name,
      banner: p.banner,
      tagline: p.tagline[lang],
      pages: pageCount(p),
      href: p.nav.length ? undefined : (p.purchase ?? p.download ?? SITE.store),
    }));
    return {
      copy: COPY[lang],
      plugins: list,
      groups: groupByCategory().map((g) => ({ key: g.key, label: g.label[lang], ids: g.plugins.map((p) => p.id) })),
      totalPages: list.reduce((n, p) => n + p.pages, 0),
    };
  });

/** The compiled body: a hast tree, plain JSON (positions and data stripped), typed loosely so it crosses the server function. */
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

export type DocPage = {
  doc: Pick<DocMeta, "id" | "slug" | "title" | "description" | "group" | "badge" | "updated"> & { headings: Heading[] };
  tree: Json;
  previous: DocMeta | null;
  next: DocMeta | null;
  index: number;
  total: number;
  minutes: number;
  /** The page as Markdown, for "Copy page". */
  markdown: string;
  explorer: ExplorerFile[] | null;
  /** This page's path in every language (the overview when it has no translation): hreflang and the language switch. */
  paths: Record<Lang, string>;
};

/** Content does not change inside a running build or server: compile each page once there. */
const compiled = new Map<string, Promise<DocPage | null>>();

async function load(lang: Lang, plugin: string, slug: string): Promise<DocPage | null> {
  const entry = getPlugin(plugin);
  const doc = readDoc(plugin, lang, slug);
  if (!entry || !doc) return null;
  const flat = getFlatNav(plugin, lang);
  const { previous, next } = getNeighbours(plugin, lang, slug);
  const config = buildConfigMap(doc.body);
  return {
    doc: { id: doc.id, slug: doc.slug, title: doc.title, description: doc.description, group: doc.group, badge: doc.badge, updated: doc.updated, headings: doc.headings },
    tree: (await compileMdx(doc.body, lang, plugin, `content/${plugin}/${lang}/${slug}.mdx`)) as unknown as Json,
    previous,
    next,
    index: flat.findIndex((d) => d.slug === doc.slug) + 1,
    total: flat.length,
    minutes: Math.max(1, Math.round(doc.body.split(/\s+/).length / 200)),
    markdown: `# ${doc.title}\n\n${doc.description ? `${doc.description}\n\n` : ""}${toPlainText(doc.body, lang, entry.id)}\n\nSource: ${SITE.url}/${lang}/docs/${entry.id}/${doc.slug}\n`,
    paths: Object.fromEntries(
      LANGS.map((code) => {
        const other = code === lang ? doc.slug : translateSlug(plugin, doc.slug, lang, code);
        return [code, other ? `/${code}/docs/${plugin}/${other}/` : `/${code}/docs/${plugin}/`];
      }),
    ) as Record<Lang, string>,
    explorer:
      config?.files.map((f) => ({
        name: f.name,
        lines: f.lines.map((l) => (l.path ? { ...l, note: noteFor(config, l.path, l.anchor) } : l)),
      })) ?? null,
  };
}

/** One docs page: its compiled body (a hast tree) and everything around it. Null when it does not exist. */
export const getDocPage = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .validator(PageInput)
  .handler(({ data }) => {
    const lang = data.lang;
    if (process.env.NODE_ENV !== "production") return load(lang, data.plugin, data.slug);
    const key = `${data.plugin}/${lang}/${data.slug}`;
    let page = compiled.get(key);
    if (!page) {
      page = load(lang, data.plugin, data.slug);
      compiled.set(key, page);
    }
    return page;
  });
