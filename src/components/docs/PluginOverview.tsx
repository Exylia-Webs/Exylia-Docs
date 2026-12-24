import { buttonClass, IntentLink as Link } from "@exylia-webs/ui";
import { PluginArt } from "@/components/PluginArt";
import { SITE, type Lang } from "@/content/registry";
import { useDict } from "@/content/useDict";
import type { NavSection } from "@/lib/docs";
import type { PluginCard } from "@/server/docs";
import { AskPlugin } from "./AskPlugin";
import { ReadTick, useReadPages } from "./Reading";

/** The pages people come back to look things up in. */
const MOST_USED = ["commands", "permissions", "configuration", "placeholders", "api"];

/** A plugin's first page in the manual: what it is, how to install it, what people look up and what changed. */
export function PluginOverview({ plugin, sections, firstHref, lang }: { plugin: PluginCard; sections: NavSection[]; firstHref: string; lang: Lang }) {
  const d = useDict();
  const t = d.docs;
  const flat = sections.flatMap((s) => s.pages);
  const read = useReadPages(plugin.id);
  const resume = read.length ? flat.find((p) => !read.includes(p.id)) : undefined;
  const install = flat.find((p) => p.id === "installation");
  const steps = sections[0]?.pages ?? [];
  const used = MOST_USED.flatMap((id) => flat.find((p) => p.id === id) ?? []);
  const fresh = flat.filter((p) => p.fresh);
  const href = (page: { plugin: string; slug: string }) => `/${lang}/docs/${page.plugin}/${page.slug}/`;
  const get = plugin.purchase ?? plugin.download;
  const heading = "mb-2 text-ui-sm font-semibold text-ink-3";
  const row = "flex min-h-11 flex-wrap items-baseline gap-x-3 border-b border-line py-2.5 hover:text-accent-ink";

  return (
    <div className="pb-6">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <PluginArt id={plugin.id} size={128} eager className="max-sm:!size-24" />
        <div className="min-w-0">
          <h1 className="fx-h1 !text-[clamp(1.75rem,2.6vw,2.25rem)]">{plugin.name}</h1>
          <p className="mt-2 max-w-2xl text-ui-lg leading-relaxed text-ink-2">{plugin.summary}</p>
          <p className="mt-3 text-ui-sm text-ink-3">
            v{plugin.version} · Minecraft {plugin.minecraft} · {plugin.category}
          </p>
        </div>
      </header>

      <section aria-labelledby="ov-install" className="mt-8 rounded-2xl border border-line bg-paper p-5">
        <h2 id="ov-install" className="fx-h3">{d.front.install}</h2>
        {install?.description && <p className="mt-1 max-w-2xl text-ui-sm text-ink-2">{install.description}</p>}
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-ui-sm">
          {steps.map((page) => (
            <li key={page.slug}>
              <Link href={href(page)} className="inline-flex min-h-9 items-center gap-1.5 font-medium text-ink underline decoration-line-2 underline-offset-4 hover:decoration-accent">
                {page.title}
                {read.includes(page.id) && <ReadTick />}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={resume ? href(resume) : install ? href(install) : firstHref} className={`${buttonClass("primary", "md")} max-w-full`}>
            <span className="truncate">{resume ? t.continue.replace("{title}", resume.title) : t.start}</span>
          </Link>
          {get && (
            <a href={get} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "md")}>
              {plugin.purchase ? t.buy : t.download}
            </a>
          )}
          <a href={SITE.discord} target="_blank" rel="noopener noreferrer" className={buttonClass("ghost", "md")}>{t.support}</a>
        </div>
      </section>

      <AskPlugin name={plugin.name} lang={lang} />

      <div className="mt-10 grid gap-10 md:grid-cols-2">
        {used.length > 0 && (
          <section>
            <h2 className={heading}>{t.mostUsed}</h2>
            <ul>
              {used.map((page) => (
                <li key={page.slug}>
                  <Link href={href(page)} className={row}>
                    <b className="font-semibold">{page.title}</b>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {fresh.length > 0 && (
          <section>
            <h2 className={heading}>{t.news.replace("{v}", plugin.version)}</h2>
            <ul>
              {fresh.map((page) => (
                <li key={page.slug}>
                  <Link href={href(page)} className={row}>
                    <b className="font-semibold">{page.title}</b>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <section className="mt-10">
        <h2 className={heading}>{t.allPages}</h2>
        <div className="columns-1 gap-10 sm:columns-2 xl:columns-3">
          {sections.map((section) => (
            <div key={section.label} className="mb-6 break-inside-avoid">
              <h3 className="border-b border-line pb-1.5 text-ui-sm font-semibold text-ink">{section.label}</h3>
              <ul className="pt-1">
                {section.pages.map((page) => (
                  <li key={page.slug}>
                    <Link href={href(page)} className="flex min-h-8 items-center gap-2 text-ui-sm text-ink-2 hover:text-ink pointer-coarse:min-h-11">
                      {page.title}
                      {page.badge && <span className="text-ink-3">· {page.badge}</span>}
                      {read.includes(page.id) && <ReadTick />}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
