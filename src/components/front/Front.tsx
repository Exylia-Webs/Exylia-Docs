// The front page of the manual: search, the pages of this browser, every plugin with its direct links,
// what changed and where to ask.
import { buttonClass, IntentLink as Link, SearchInput } from "@exylia-webs/ui";
import { FrontHalo, FrontShell } from "@exylia-webs/ui/front";
import { useMemo, useState } from "react";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { PluginArt } from "@/components/PluginArt";
import { SITE, type Lang } from "@/content/registry";
import { useDict } from "@/content/useDict";
import { useRecent } from "@/lib/recent";
import type { getLanding, LandingPlugin } from "@/server/docs";
import { HeroSearch } from "./HeroSearch";
import "./front.css";

export type Landing = Awaited<ReturnType<typeof getLanding>>;

const slugOfCategory = (key: string) => `c-${key.toLowerCase()}`;

function Row({ p, lang }: { p: LandingPlugin; lang: Lang }) {
  const t = useDict().front;
  const body = (
    <>
      <PluginArt id={p.id} size={56} />
      <span className="d-text">
        <b>{p.name}</b>
        <span>{p.tagline}</span>
      </span>
    </>
  );
  const links = [
    [p.install, t.shortInstall],
    [p.commands, t.shortCommands],
    [p.config, t.shortConfig],
  ];
  return (
    <li className="d-row">
      {p.href ? (
        <a href={p.href} target="_blank" rel="noopener noreferrer" className="d-main">{body}</a>
      ) : (
        <Link href={`/${lang}/docs/${p.id}/`} className="d-main">{body}</Link>
      )}
      <span className="d-links">
        {p.href ? (
          <span className="d-soon">{t.soon}</span>
        ) : (
          links.map(([slug, label]) =>
            slug ? (
              <Link key={slug} href={`/${lang}/docs/${p.id}/${slug}/`} aria-label={`${label}, ${p.name}`}>{label}</Link>
            ) : null,
          )
        )}
      </span>
    </li>
  );
}

function Index({ lang, data }: { lang: Lang; data: Landing }) {
  const t = useDict().front;
  const [filter, setFilter] = useState("");
  const [az, setAz] = useState(false);
  const found = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return q ? data.plugins.filter((p) => `${p.name} ${p.tagline}`.toLowerCase().includes(q)) : data.plugins;
  }, [filter, data.plugins]);
  const groups = az
    ? [{ key: "az", label: "", list: [...found].sort((a, b) => a.name.localeCompare(b.name)) }]
    : data.groups.map((g) => ({ ...g, list: found.filter((p) => p.category === g.key) })).filter((g) => g.list.length);

  return (
    <section id="plugins" className="fx-wrap d-index" aria-labelledby="d-plugins">
      <div className="d-bar">
        <h2 id="d-plugins" className="fx-h3">
          {t.plugins} <span>{found.length}</span>
        </h2>
        <SearchInput value={filter} onChange={setFilter} debounceMs={0} size="sm" placeholder={t.filter} aria-label={t.filter} className="d-filter" />
        <div className="d-seg" role="group" aria-label={t.sort}>
          <button type="button" aria-pressed={!az} onClick={() => setAz(false)}>{t.byCategory}</button>
          <button type="button" aria-pressed={az} onClick={() => setAz(true)}>{t.az}</button>
        </div>
      </div>
      {!az && (
        <nav className="d-jump" aria-label={t.jump}>
          {groups.map((g) => (
            <a key={g.key} href={`#${slugOfCategory(g.key)}`}>
              {g.label} <span>{g.list.length}</span>
            </a>
          ))}
        </nav>
      )}
      {found.length === 0 && <p className="fx-note d-none" role="status">{t.noPlugin}</p>}
      {groups.map((g) => (
        <div key={g.key} id={az ? undefined : slugOfCategory(g.key)} className="d-cat">
          {g.label && <h3>{g.label}</h3>}
          <ul className="d-grid">
            {g.list.map((p) => <Row key={p.id} p={p} lang={lang} />)}
          </ul>
        </div>
      ))}
    </section>
  );
}

export function Front({ lang, data }: { lang: Lang; data: Landing }) {
  const d = useDict();
  const t = d.front;
  const recent = useRecent(lang);
  const date = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const pages = recent.length ? recent.slice(0, 5) : data.shared.map((p) => ({ ...p, plugin: "" }));

  return (
    <FrontShell halo={<FrontHalo shape="corner" strength={0.6} />} header={<Nav lang={lang} front />} footer={<Footer lang={lang} note={d.nav.aiNotice} />}>
      <div className="fx-wrap d-top">
        <div className="d-lead">
          <h1>{t.title}</h1>
          <p>{t.lead}</p>
          <HeroSearch lang={lang} plugins={data.plugins} total={data.totalPages} />
          <div className="d-recent" data-shared={recent.length ? undefined : ""}>
            <h2>{recent.length ? t.recent : t.shared}</h2>
            <ul>
              {pages.map((p) => (
                <li key={p.href}>
                  <Link href={p.href}>
                    {p.title}
                    {p.plugin && <span> {p.plugin}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <p className="fx-note d-counts">
            {t.counts.replace("{p}", String(data.plugins.length)).replace("{n}", String(data.totalPages))}
          </p>
        </div>
        <aside id="updates" className="d-updates" aria-labelledby="d-updates">
          <h2 id="d-updates">{t.updated}</h2>
          <ul>
            {data.updates.map((u) => (
              <li key={u.id}>
                <Link href={`/${lang}/docs/${u.id}/`}>
                  <b>{u.name}</b>
                  <span>{u.version}</span>
                  <time dateTime={u.date}>{date.format(new Date(u.date))}</time>
                </Link>
              </li>
            ))}
          </ul>
          <p className="fx-note">{t.updatedNote}</p>
        </aside>
      </div>

      <Index lang={lang} data={data} />

      {/* Phones keep the first screen for search and plugins: the shared guides wait under the list. */}
      <div className="fx-wrap d-shared">
        <h2>{t.shared}</h2>
        <ul>
          {data.shared.map((p) => (
            <li key={p.href}>
              <Link href={p.href}>{p.title}</Link>
            </li>
          ))}
        </ul>
      </div>

      <section id="help" className="fx-wrap d-help" aria-labelledby="d-help">
        <div>
          <h2 id="d-help" className="fx-h3">{t.helpTitle}</h2>
          <p className="fx-note">{t.helpBody}</p>
        </div>
        <div className="fx-actions">
          <a className={buttonClass("primary", "md")} href={SITE.discord} target="_blank" rel="noopener noreferrer">{t.helpDiscord}</a>
          <a className={buttonClass("secondary", "md")} href="/llms.txt">{t.helpLlms}</a>
        </div>
      </section>
    </FrontShell>
  );
}
