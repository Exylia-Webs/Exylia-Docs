import { OG, Panel, PanelHead, Rows, Stats, ogImage, truncate } from "@exylia-webs/ui/og";
import { readDoc } from "@/lib/docs";
import { LANGS, SITE, documentedPlugins, getPlugin, pageCount, type Lang } from "@/content/registry";
import { dict } from "@/content/dictionary";

/**
 * Link previews: `/<lang>/og/index.png` for the landing, `/<lang>/og/<plugin>.png` for a plugin and
 * `/<lang>/og/<plugin>/<slug>.png` for a page, each showing what that link is about. Served by
 * routes/$lang/og/$.ts; the page heads point at them through `seo({ image })`.
 */
const HOST = "docs.exylia.net";
const ACCENT = OG.info;
const base = { product: "Docs", accent: ACCENT, host: HOST };

const T = {
  en: { pages: "Pages", plugins: "Plugins", languages: "Languages", version: "Version", minecraft: "Minecraft", onPage: "On this page", contents: "Contents" },
  es: { pages: "Páginas", plugins: "Plugins", languages: "Idiomas", version: "Versión", minecraft: "Minecraft", onPage: "En esta página", contents: "Contenido" },
};

export function landingCard(lang: Lang) {
  const l = dict.landing;
  const t = T[lang];
  const pages = documentedPlugins.reduce((n, p) => n + pageCount(p), 0);
  return ogImage({
    ...base,
    path: `/${lang}`,
    badge: l.kicker[lang],
    eyebrow: "Minecraft plugins",
    title: `${l.line1[lang]} ${l.line2[lang]} ${l.ink.hero[lang]}`,
    subtitle: l.lead[lang],
    panel: (
      <Panel accent={ACCENT}>
        <PanelHead label={SITE.name} dot={ACCENT} right={LANGS.join(" · ")} />
        <Stats
          items={[
            { label: t.plugins, value: String(documentedPlugins.length) },
            { label: t.pages, value: String(pages) },
            { label: t.languages, value: String(LANGS.length) },
          ]}
        />
        <Rows accent={ACCENT} items={documentedPlugins.slice(0, 3).map((p) => ({ label: p.name, sub: p.tagline[lang], value: `v${p.version}` }))} />
      </Panel>
    ),
  });
}

/** Null when the plugin does not exist, so the route answers 404 instead of a card for any URL. */
export function pluginCard(lang: Lang, id: string) {
  const p = getPlugin(id);
  if (!p) return null;
  const t = T[lang];
  return ogImage({
    ...base,
    path: `/${lang}/docs/${p.id}`,
    badge: p.status === "stable" ? `v${p.version}` : `${p.status} · v${p.version}`,
    eyebrow: p.category[lang],
    title: p.name,
    subtitle: p.summary[lang],
    chips: p.tags.slice(0, 4).map((tag) => tag[lang]),
    panel: (
      <Panel accent={ACCENT}>
        <PanelHead label={t.contents} dot={ACCENT} right={`${pageCount(p)} ${t.pages.toLowerCase()}`} />
        <Stats
          items={[
            { label: t.version, value: p.version },
            { label: t.minecraft, value: p.minecraft },
            { label: t.pages, value: String(pageCount(p)) },
          ]}
        />
        <Rows accent={ACCENT} items={p.nav.slice(0, 3).map((group) => ({ label: group.label[lang], sub: group.pages.length === 1 ? `1 ${t.pages.toLowerCase().replace(/s$/, "")}` : `${group.pages.length} ${t.pages.toLowerCase()}`, value: "" }))} />
      </Panel>
    ),
  });
}

export function pageCard(lang: Lang, id: string, slug: string) {
  const p = getPlugin(id);
  const doc = p ? readDoc(id, lang, slug) : null;
  if (!p || !doc) return null;
  const t = T[lang];
  const sections = doc.headings.filter((h) => h.level === 2);
  return ogImage({
    ...base,
    path: `/${lang}/docs/${p.id}/${doc.slug}`,
    badge: `${p.name} · v${p.version}`,
    eyebrow: doc.group || p.name,
    title: doc.title,
    subtitle: doc.description || p.summary[lang],
    chips: doc.badge ? [doc.badge] : undefined,
    panel: sections.length ? (
      <Panel accent={ACCENT}>
        <PanelHead label={t.onPage} dot={ACCENT} right={`${sections.length}`} />
        <Rows accent={ACCENT} items={sections.slice(0, 5).map((h) => ({ label: truncate(h.text, 26), value: "" }))} />
      </Panel>
    ) : undefined,
  });
}
