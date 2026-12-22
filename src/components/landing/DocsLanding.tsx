// The Docs front page on the library landing engine (@exylia-webs/ui/site): the real search is the
// product moment, the bento shows the tools every page has, the catalogue is the domain section.
import { ModK } from "@/components/ModK";
import { useRouter } from "@tanstack/react-router";
import { lazy, Suspense, useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { EXYLIA_APPS, ICONS, IntentLink as Link, LanguageSelect, ThemeToggle } from "@exylia-webs/ui";
import {
  LandingBento,
  LandingBrand,
  LandingButton,
  LandingFinal,
  LandingFooter,
  LandingHero,
  LandingProof,
  LandingSection,
  LandingShell,
  LandingStat,
  LandingSteps,
  LandingTile,
  StatePhrase,
  landingButtonClass,
} from "@exylia-webs/ui/site";
import { PluginBanner } from "@/components/PluginBanner";
import { useSearchHotkey } from "@/components/searchHotkey";
import type { Prepared, rank } from "@/components/Search";
import { useDict } from "@/content/useDict";
import { LANGS, SITE, type Lang } from "@/content/registry";
import { rememberLang } from "@/lib/lang";
import type { getLanding, LandingPlugin } from "@/server/docs";
import "./landing.css";

/** Search code (ranking, dialog) downloads on first use, not with the landing. */
const SearchDialog = lazy(() => import("@/components/Search").then((m) => ({ default: m.SearchDialog })));
const search = () => import("@/components/Search");

export type Landing = Awaited<ReturnType<typeof getLanding>>;
type Copy = Landing["copy"];

type Rank = typeof rank;

const LIMIT = 12;
const HUB = "https://hub.exylia.net";
const plain = (s: string) => s.replace(/\*/g, "");
const STEP_ICONS = [ICONS.bolt, ICONS.sliders, ICONS.layers, ICONS.terminal];

/** The real search, inline: the index downloads on first focus and the results open under the field. */
function HeroSearch({ lang, data }: { lang: Lang; data: Landing }) {
  const l = useDict().landing;
  const s = useDict().search;
  const TOTAL_PAGES = data.totalPages;
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  // The index and its ranking arrive together, on the first focus or hover of the field.
  const [prepared, setPrepared] = useState<{ entries: Prepared[]; rank: Rank } | null>(null);
  const deferred = useDeferredValue(query);
  const load = () => {
    if (!prepared) search().then((m) => m.loadIndex(lang).then((e) => setPrepared({ entries: m.prepare(e), rank: m.rank }))).catch(() => {});
  };
  const hits = useMemo(() => (prepared ? prepared.rank(prepared.entries, deferred, 5) : []), [prepared, deferred]);
  useEffect(() => setCursor(0), [query]);
  const searching = query.trim() !== "";
  const href = (i: number) => `/${lang}/docs/${hits[i].plugin}/${hits[i].slug}/${hits[i].section ? `#${hits[i].section?.id}` : ""}`;
  const idle = data.plugins.filter((p) => !p.href).slice(0, 5);

  return (
    <div className="dl-search">
      <label className="dl-field">
        <span className="dl-glass" aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={load}
          onPointerEnter={load}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => Math.min(c + 1, hits.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
            else if (e.key === "Enter") { e.preventDefault(); if (hits[cursor]) void router.navigate({ href: href(cursor) }); }
            else if (e.key === "Escape") setQuery("");
          }}
          placeholder={l.searchExamples[0]}
          aria-label={l.searchLabel.replace("{n}", String(TOTAL_PAGES))}
        />
        <span className="k dl-count">{TOTAL_PAGES} {s.pages}</span>
      </label>
      <ul className="dl-results" aria-live="polite">
        {!searching && idle.map((p) => (
          <li key={p.id}>
            <Link href={`/${lang}/docs/${p.id}/`} className="dl-hit">
              <b>{p.name}</b>
              <span className="muted">{p.tagline}</span>
            </Link>
          </li>
        ))}
        {searching && !prepared && <li className="muted dl-note">{s.loading}</li>}
        {searching && prepared && hits.length === 0 && <li className="muted dl-note">{s.noResults} <b>{query}</b></li>}
        {searching && hits.map((hit, i) => (
          <li key={`${hit.plugin}/${hit.slug}`}>
            <Link href={href(i)} onMouseEnter={() => setCursor(i)} className="dl-hit" data-active={i === cursor || undefined}>
              <b>{hit.section ? `${hit.title} › ${hit.section.text}` : hit.title}</b>
              <span className="muted">{hit.pluginName} · {hit.group}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Card({ p, lang, pagesLabel }: { p: LandingPlugin; lang: Lang; pagesLabel: string }) {
  const soon = useDict().landing.statusSoon;
  const body = (
    <>
      <PluginBanner plugin={p} className="aspect-[2/1] w-full" rounded="rounded-[12px]" />
      <span className="dl-card-head">
        <b>{p.name}</b>
        <span className="k">{p.href ? soon : `${p.pages} ${pagesLabel}`}</span>
      </span>
      <span className="muted dl-card-tag">{p.tagline}</span>
    </>
  );
  return p.href
    ? <a href={p.href} target="_blank" rel="noopener noreferrer" className="dl-card dl-soon">{body}</a>
    : <Link href={`/${lang}/docs/${p.id}/`} className="dl-card">{body}</Link>;
}

function Catalog({ lang, data, c }: { lang: Lang; data: Landing; c: Copy }) {
  const l = useDict().landing;
  const plugins = data.plugins;
  const GROUPS = data.groups;
  const [cat, setCat] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const list = useMemo(() => (cat ? plugins.filter((p) => GROUPS.find((g) => g.key === cat)?.ids.includes(p.id)) : plugins), [cat, plugins, GROUPS]);
  const shown = all || cat ? list : list.slice(0, LIMIT);
  return (
    <>
      <div className="dl-chips" role="group" aria-label={c.tools.categories}>
        <button type="button" aria-pressed={cat === null} onClick={() => setCat(null)}>{l.filterAll} <span className="k">{plugins.length}</span></button>
        {GROUPS.map((g) => (
          <button key={g.key} type="button" aria-pressed={cat === g.key} onClick={() => setCat(g.key)}>
            {g.label} <span className="k">{g.ids.length}</span>
          </button>
        ))}
      </div>
      <div className="dl-grid">
        {shown.map((p) => <Card key={p.id} p={p} lang={lang} pagesLabel={c.pages} />)}
      </div>
      {!cat && list.length > LIMIT && (
        <button type="button" className={landingButtonClass("paper", "md", "dl-more")} onClick={() => setAll((v) => !v)}>
          {(all ? l.showLess : l.showAll).replace("{n}", String(list.length))}
        </button>
      )}
    </>
  );
}

export function DocsLanding({ lang, data }: { lang: Lang; data: Landing }) {
  const c = data.copy;
  const d = useDict();
  const { plugins, groups: GROUPS, totalPages: TOTAL_PAGES } = data;
  const l = useDict().landing;
  const f = useDict().footer;
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  // Mounted from the first open on, so closing keeps its exit animation.
  const [opened, setOpened] = useState(false);
  const setSearch = useCallback((open: boolean) => {
    if (open) setOpened(true);
    setSearchOpen(open);
  }, []);
  useSearchHotkey(useCallback(() => setSearch(true), [setSearch]));
  const switchLang = (next: string) => {
    if (next === lang || !LANGS.includes(next as Lang)) return;
    rememberLang(next as Lang);
    void router.navigate({ href: `/${next}/${window.location.hash}` });
  };
  const ai = l.featureAssistant;
  // heroTitle marks the promise word with *stars*: "{n} plugins.\nOne way to *read* them."
  const [a, word, z] = l.heroTitle.replace("{n}", String(plugins.length)).replace("\n", " ").split("*");

  return (
    <LandingShell
      brand={<LandingBrand name="Docs" href={`/${lang}/`} />}
      navLabel="Docs"
      links={[
        { href: "#plugins", label: d.nav.plugins },
        { href: "#how", label: d.nav.ecosystem },
        { href: "#features", label: plain(c.tools.lines.join(" ")) },
      ]}
      actions={
        <>
          <button type="button" onClick={() => setSearch(true)} className={landingButtonClass("ghost", "sm", "l-signin")}>
            {c.searchHint} <span className="k"><ModK /></span>
          </button>
          <span className="l-lang"><LanguageSelect locales={LANGS} locale={lang} onChange={switchLang} /></span>
          <ThemeToggle />
        </>
      }
      sheetAction={
        <button type="button" onClick={() => setSearch(true)} className={landingButtonClass("paper")}>{c.searchHint}</button>
      }
      footer={
        <LandingFooter
          brand={<LandingBrand name="Exylia Docs" href={`/${lang}/`} />}
          blurb={f.blurb}
          columns={[
            { title: "Docs", links: [{ href: "#plugins", label: d.nav.plugins }, { href: "#how", label: d.nav.ecosystem }, { href: "/llms.txt", label: "llms.txt" }] },
            { title: f.support, links: [{ href: SITE.discord, label: f.support }, { href: SITE.store, label: f.store }, { href: SITE.modrinth, label: "Modrinth" }] },
            { title: f.legal, links: [{ href: `${HUB}/${lang}/legal`, label: f.legal }, { href: `${HUB}/${lang}/legal/privacy`, label: f.privacy }] },
          ]}
          services={{
            title: f.services,
            items: Object.values(EXYLIA_APPS).map((a) => ({ name: a.name.replace("Exylia ", ""), href: a.url, image: a.image })),
            all: { href: SITE.hub, label: f.allServices },
          }}
          legal={f.madeWith}
        />
      }
    >
      <LandingHero
        kicker={l.kicker}
        title={<>{a}<StatePhrase on state="good">{word}</StatePhrase>{z}</>}
        lead={l.lead}
        actions={
          <>
            <LandingButton href="#plugins" variant="accent" size="lg" trail={ICONS.arrowDown}>{l.ctaPrimary}</LandingButton>
            <LandingButton href={SITE.store} variant="paper" size="lg" external>{l.ctaSecondary}</LandingButton>
          </>
        }
        note={l.statsLead}
        demo={
          <LandingTile index={0} kicker={c.searchHint} title={l.searchLabel.replace("{n}", String(TOTAL_PAGES))}>
            <HeroSearch lang={lang} data={data} />
          </LandingTile>
        }
        demoLabel={c.searchHint}
      />

      <LandingSection id="plugins" kicker={`${GROUPS.length} ${c.tools.categories.toLowerCase()}`} title={plain(c.plugins.lines.join(" "))} lead={plain(c.plugins.lead)}>
        <Catalog lang={lang} data={data} c={c} />
      </LandingSection>

      <LandingSection id="how" kicker={l.structureKicker} title={l.structureTitle} lead={l.structureLead}>
        <LandingSteps steps={l.structureSteps.map((s, i) => ({ title: s.title, body: s.body, icon: STEP_ICONS[i] }))} />
      </LandingSection>

      <LandingSection id="features" kicker={l.featuresKicker} title={plain(c.tools.lines.join(" "))} lead={plain(c.tools.lead)}>
        <LandingBento>
          <LandingTile index={0} span={7} kicker={<ModK />} title={c.tools.items[0][0]}>
            <p className="muted">{c.tools.items[0][1]}</p>
            <ul className="dl-mini">
              {l.searchExamples.slice(0, 4).map((q) => <li key={q} className="l-li"><span className="k"><ModK /></span><b>{q}</b></li>)}
            </ul>
          </LandingTile>
          <LandingTile index={1} span={5} hue="ink" kicker="AI" title={ai.title}>
            <p className="muted">{ai.body}</p>
            <p className="dl-q">{ai.question}</p>
            <p className="muted">{ai.answer}</p>
          </LandingTile>
          <LandingTile index={2} kicker="EN · ES" title={c.tools.items[2][0]}>
            <p className="muted">{c.tools.items[2][1]}</p>
            <div className="row dl-tags"><span className="tag solid">EN</span><span className="tag">ES</span></div>
          </LandingTile>
          <LandingTile index={3} hue="sunk" kicker={l.featureCopy.copied} title={c.tools.items[3][0]}>
            <p className="muted">{c.tools.items[3][1]}</p>
            <div className="l-li dl-code"><code>/exyliaffa arena create</code><span className="tag ok">{l.featureCopy.copied}</span></div>
          </LandingTile>
          <LandingTile index={4} kicker="config.yml" title={c.tools.items[4][0]}>
            <p className="muted">{c.tools.items[4][1]}</p>
            <ul className="dl-mini">
              {["arena.max-players: 16", "kit.cooldown: 30s", "storage.type: mysql"].map((x) => <li key={x} className="l-li"><code>{x}</code></li>)}
            </ul>
          </LandingTile>
          <LandingTile index={5} span={6} hue="sunk" kicker="llms.txt" title={c.tools.items[6][0]}>
            <p className="muted">{c.tools.items[6][1]}</p>
            <div className="l-li dl-code"><code>docs.exylia.net/llms.txt</code></div>
          </LandingTile>
          <LandingTile index={6} span={6} kicker={c.tools.items[7][0]} title={c.tools.items[5][0]}>
            <p className="muted">{c.tools.items[5][1]}</p>
            <ul className="dl-mini">
              {["/exyliaffa join", "/exyliaffa kit", "/exyliaffa stats"].map((x) => <li key={x} className="l-li"><code>{x}</code><span className="tag">cmd</span></li>)}
            </ul>
          </LandingTile>
        </LandingBento>
      </LandingSection>

      <LandingSection label={l.statsLead}>
        <LandingProof>
          <LandingStat index={0} hue="good" label={l.statPlugins} value={String(plugins.length)} />
          <LandingStat index={1} hue="paper" label={l.statPages} value={String(TOTAL_PAGES)} />
          <LandingStat index={2} hue="ink" label={l.statLangs} value={String(LANGS.length)} />
          <LandingStat index={3} hue="paper" label={c.tools.categories} value={String(GROUPS.length)} />
        </LandingProof>
      </LandingSection>

      <LandingFinal
        title={plain(c.start.lines.join(" "))}
        lead={plain(c.start.lead)}
        actions={
          <>
            <LandingButton href="#plugins" variant="accent" size="lg">{c.start.browse[0]}</LandingButton>
            <LandingButton href={SITE.discord} variant="light" size="lg" external>{f.support}</LandingButton>
          </>
        }
      />
      {opened && (
        <Suspense fallback={null}>
          <SearchDialog lang={lang} open={searchOpen} onClose={() => setSearch(false)} />
        </Suspense>
      )}
    </LandingShell>
  );
}
