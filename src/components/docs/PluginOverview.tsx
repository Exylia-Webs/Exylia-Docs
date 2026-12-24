import { buttonClass, IntentLink as Link } from "@exylia-webs/ui";
import { PluginArt } from "@/components/PluginArt";
import { SITE, type Lang } from "@/content/registry";
import { useDict } from "@/content/useDict";
import type { NavSection } from "@/lib/docs";
import type { PluginCard } from "@/server/docs";
import { AskPlugin } from "./AskPlugin";
import { ReadTick, useReadPages } from "./Reading";

/** The pages people come back to look things up in. */
const REFERENCE = ["commands", "permissions", "configuration", "placeholders", "api"];

/** A plugin's first page in the manual: what it is, how to install it, what people look up and what changed. */
export function PluginOverview({ plugin, sections, firstHref, lang }: { plugin: PluginCard; sections: NavSection[]; firstHref: string; lang: Lang }) {
  const d = useDict();
  const t = d.docs;
  const flat = sections.flatMap((s) => s.pages);
  const read = useReadPages(plugin.id);
  const resume = read.length ? flat.find((p) => !read.includes(p.id)) : undefined;
  const install = flat.find((p) => p.id === "installation");
  const reference = REFERENCE.flatMap((id) => flat.find((p) => p.id === id) ?? []);
  const heading = "mb-2 text-ui-sm font-semibold text-ink-3";
  const href = (page: { plugin: string; slug: string }) => `/${lang}/docs/${page.plugin}/${page.slug}/`;
  // Each page is linked once: the button, then the first steps, then the reference, then what is left.
  const start = resume ?? install;
  const steps = (sections[0]?.pages ?? []).filter((p) => p !== start);
  const shown = new Set([start, ...steps, ...reference]);
  const rest = sections.map((s) => ({ ...s, pages: s.pages.filter((p) => !shown.has(p)) })).filter((s) => s.pages.length);
  const updated = flat.some((p) => p.fresh);
  const mark = (page: (typeof flat)[number]) => (
    <>
      {page.badge && <span className="font-normal text-ink-3">· {page.badge}</span>}
      {page.fresh && <span className="font-normal text-accent-ink">· {t.updated}</span>}
      {read.includes(page.id) && <ReadTick />}
    </>
  );
  const link = "flex min-h-8 items-center gap-2 text-ui-sm text-ink-2 hover:text-ink pointer-coarse:min-h-11";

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
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={start ? href(start) : firstHref} className={`${buttonClass("primary", "md")} max-w-full`}>
            <span className="truncate">{resume ? t.continue.replace("{title}", resume.title) : (install?.title ?? t.start)}</span>
          </Link>
          {plugin.download && (
            <a href={plugin.download} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "md")}>
              {t.download.replace("{host}", plugin.download.includes("modrinth.com") ? "Modrinth" : "GitHub")}
            </a>
          )}
          <a href={SITE.discord} target="_blank" rel="noopener noreferrer" className={buttonClass("ghost", "md")}>{t.support}</a>
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-6">
          {steps.map((page) => (
            <li key={page.slug}>
              <Link href={href(page)} className={link}>{page.title} {mark(page)}</Link>
            </li>
          ))}
        </ul>
      </section>

      <AskPlugin name={plugin.name} lang={lang} />

      {reference.length > 0 && (
        <section className="mt-10">
          <h2 className={heading}>{t.reference}</h2>
          <ul className="grid grid-cols-2 gap-x-6 md:grid-cols-3">
            {reference.map((page) => (
              <li key={page.slug}>
                <Link href={href(page)} className="flex min-h-11 flex-wrap items-center gap-x-2 border-b border-line font-semibold hover:text-accent-ink">
                  {page.title} {mark(page)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* From 1024px the side column lists every page; under it, they wait folded. */}
      {rest.length > 0 && (
        <details className="mt-8 rounded-xl border border-line bg-paper px-4 lg:hidden">
          <summary className="cursor-pointer py-3 text-ui-sm font-medium text-ink">{t.morePages}</summary>
          {rest.map((section) => (
            <div key={section.label} className="pb-3">
              <h3 className="text-ui-sm font-semibold text-ink-3">{section.label}</h3>
              <ul>
                {section.pages.map((page) => (
                  <li key={page.slug}>
                    <Link href={href(page)} className={link}>{page.title} {mark(page)}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </details>
      )}
      {updated && <p className="mt-6 text-ui-sm text-ink-3">{t.updatedNote.replace("{v}", plugin.version)}</p>}
    </div>
  );
}
