import { IntentLink as Link, Kbd } from "@exylia-webs/ui";
import type { DocMeta } from "@/lib/docs";
import { useDict } from "@/content/useDict";
import type { Lang } from "@/content/registry";

const Arrow = ({ back = false }: { back?: boolean }) => (
  <svg className={`h-3.5 w-3.5 transition-transform duration-300 ${back ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"}`} viewBox="0 0 16 16" fill="none" aria-hidden>
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Previous / next in the reading order: the next page leads, with what it covers. */
export function Pager({ previous, next, lang }: { previous: DocMeta | null; next: DocMeta | null; lang: Lang }) {
  const d = useDict();
  if (!previous && !next) return null;
  const href = (d: DocMeta) => `/${lang}/docs/${d.plugin}/${d.slug}/`;

  const link = "group flex min-w-0 flex-col gap-1 rounded-xl border border-line bg-paper px-4 py-3 transition-colors hover:border-line-2 hover:bg-hover";

  return (
    <nav aria-label={`${d.docs.previous} / ${d.docs.next}`} className="mt-14">
      <div className="grid gap-3 sm:grid-cols-2">
        {previous ? (
          <Link href={href(previous)} rel="prev" className={link}>
            <span className="flex items-center gap-2 text-ui-sm text-ink-3">
              <Arrow back />
              {d.docs.previous}
            </span>
            <span className="font-medium text-ink">{previous.title}</span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next && (
          <Link href={href(next)} rel="next" className={`${link} sm:items-end sm:text-right`}>
            <span className="flex items-center gap-2 text-ui-sm text-ink-3">
              {d.docs.next}
              <Arrow />
            </span>
            <span className="font-medium text-ink">{next.title}</span>
          </Link>
        )}
      </div>

      <p className="mt-3 hidden items-center justify-end gap-1.5 text-ui-sm text-ink-3 lg:flex">
        <Kbd>←</Kbd>
        <Kbd>→</Kbd>
        <span className="ml-1">{d.docs.keysHint}</span>
      </p>
    </nav>
  );
}
