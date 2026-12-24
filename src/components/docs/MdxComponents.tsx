import { IntentLink as Link } from "@exylia-webs/ui";
import { lazy, Suspense, type ReactNode, type ComponentProps } from "react";
import { CodeBlock } from "./CodeBlock";
import { InlineCode } from "./InlineCode";
import { LiveTable } from "./LiveTable";
import { PreviewLink } from "./PreviewLink";
import type { Lang } from "@/content/registry";
import type { PromptId } from "@/content/aiPrompts";
import { useDict } from "@/content/useDict";

/** On six pages only, with its whole prompt catalogue: its own chunk. */
const AiPrompt = lazy(() => import("./AiPrompt").then((m) => ({ default: m.AiPrompt })));

/* ---------------- Callout ---------------- */

const CALLOUT = {
  note: {
    accent: "color-mix(in oklab, var(--accent) 55%, transparent)",
    ink: "var(--accent-ink)",
    tint: "color-mix(in oklab, var(--accent) 5%, transparent)",
    label: { en: "Note", es: "Nota" },
    icon: (
      <path d="M8 5.2v.1M8 7.4v3.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    ),
  },
  tip: {
    accent: "rgba(120,220,170,0.5)",
    ink: "var(--good-ink)",
    tint: "rgba(120,220,170,0.04)",
    label: { en: "Tip", es: "Consejo" },
    icon: (
      <path d="M6.4 12h3.2M6.6 9.6a3.2 3.2 0 112.8 0v1.1H6.6V9.6z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  warning: {
    accent: "rgba(255,190,90,0.5)",
    ink: "var(--warn-ink)",
    tint: "rgba(255,190,90,0.04)",
    label: { en: "Warning", es: "Atención" },
    icon: (
      <path d="M8 4.6v4M8 11.1v.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    ),
  },
  danger: {
    accent: "rgba(255,110,110,0.5)",
    ink: "var(--bad-ink)",
    tint: "rgba(255,110,110,0.04)",
    label: { en: "Important", es: "Importante" },
    icon: (
      <path d="M8 4.6v4M8 11.1v.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    ),
  },
} as const;

export function Callout({
  lang = "en",
  type = "note",
  title,
  children,
}: {
  lang?: Lang;
  type?: keyof typeof CALLOUT;
  title?: string;
  children: ReactNode;
}) {
  const style = CALLOUT[type] ?? CALLOUT.note; // unknown types (e.g. "info") read as a note instead of breaking the build
  return (
    <div
      className="not-prose my-6 flex gap-3.5 rounded-xl border p-4 pr-5"
      style={{ borderColor: style.accent.replace("0.5", "0.22"), background: style.tint }}
    >
      <svg
        className="mt-0.5 h-4 w-4 shrink-0"
        style={{ color: style.ink }}
        viewBox="0 0 16 16"
        fill="none"
      >
        <circle cx="8" cy="8" r="6.4" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
        {style.icon}
      </svg>
      <div className="min-w-0 text-ui-base leading-relaxed text-ink-2">
        <span
          className="mb-1 block text-ui-sm font-semibold"
          style={{ color: style.ink }}
        >
          {title ?? style.label[lang]}
        </span>
        <div className="prose-docs [&>*:first-child]:mt-0">{children}</div>
      </div>
    </div>
  );
}

/* ---------------- Cards ---------------- */

export function Cards({ children }: { children: ReactNode }) {
  return <div className="not-prose my-7 grid grid-cols-1 gap-px border-l border-t hair sm:grid-cols-2">{children}</div>;
}

export function Card({
  title,
  href,
  children,
}: {
  title: string;
  href?: string;
  children?: ReactNode;
}) {
  // Cards are written in MDX with language-less hrefs; the compiler (lib/mdx.server.ts) prefixes them.
  const body = (
    <>
      <span className="pointer-events-none absolute right-0 top-0 h-0 w-0 border-r-2 border-t-2 border-accent/0 transition-all duration-300 group-hover:h-4 group-hover:w-4 group-hover:border-accent/50" />
      <span className="flex items-center gap-2 font-display text-ui-lg font-medium text-ink">
        {title}
        {href && (
          <svg className="h-3 w-3 text-ink-3 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-ink" viewBox="0 0 16 16" fill="none">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      {children && <span className="mt-2 block text-ui-sm leading-relaxed text-ink-3">{children}</span>}
    </>
  );

  const className =
    "group relative block border-b border-r hair px-5 py-5 transition-colors duration-300 hover:bg-hover";

  return href ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

/* ---------------- Steps ---------------- */

export function Steps({ children }: { children: ReactNode }) {
  return (
    <div className="not-prose my-7 [counter-reset:step] border-l hair pl-0">
      <div className="flex flex-col">{children}</div>
    </div>
  );
}

export function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="relative pb-6 pl-7 last:pb-0 [counter-increment:step]">
      <span className="absolute -left-[13px] top-0 flex h-6 w-6 items-center justify-center rounded-md border border-line bg-canvas text-ui-xs font-medium tabular-nums text-ink-2 before:content-[counter(step)]" />
      <h4 className="!mt-0 font-display text-ui-lg font-medium leading-6 tracking-tightish text-ink">{title}</h4>
      <div className="prose-docs mt-1.5 text-ui-base">{children}</div>
    </div>
  );
}

/* ---------------- Small pieces ---------------- */

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="not-prose inline-flex items-center rounded-md border border-line bg-hover px-2.5 py-0.5 text-ui-sm text-ink-2">
      {children}
    </span>
  );
}

/** Key/value block for things that are not really a table. */
export function Field({
  name,
  type,
  defaultValue,
  children,
}: {
  name: string;
  type?: string;
  defaultValue?: string;
  children: ReactNode;
}) {
  return (
    <div className="not-prose border-b hair py-4 last:border-b-0">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <code className="font-mono text-ui-sm text-ink">{name}</code>
        {type && <span className="text-ui-sm text-ink-3">{type}</span>}
        {defaultValue !== undefined && (
          <span className="font-mono text-ui-xs text-ink-3">
            por defecto <span className="text-ink-2">{defaultValue}</span>
          </span>
        )}
      </div>
      <div className="prose-docs mt-1.5 text-ui-base">{children}</div>
    </div>
  );
}

/** Technical detail most readers skip: folded, but in the HTML so search and crawlers still read it. */
export function Details({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group/d not-prose my-6 rounded-xl border hair bg-hover">
      <summary className="flex cursor-pointer list-none items-center gap-2.5 px-4 py-3 text-ui-base text-ink-2 transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
        <svg className="h-3 w-3 shrink-0 text-ink-3 transition-transform group-open/d:rotate-90" viewBox="0 0 16 16" fill="none">
          <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {title}
      </summary>
      <div className="prose-docs border-t hair px-4 pb-1 pt-1 [&>*:first-child]:mt-3">{children}</div>
    </details>
  );
}

/** `<Since v="1.5.0" />` after a heading or a key: the version that brought it. */
function Since({ v }: { v: string }) {
  const since = useDict().docs.since;
  return (
    <span className="not-prose ml-2 inline-block rounded-sm bg-accent/10 px-2 py-px align-middle text-ui-xs font-normal tracking-normal text-[color-mix(in_srgb,var(--accent)_50%,#fff)]">
      {since.replace("{v}", v)}
    </span>
  );
}

/** A heading with a `#` link that shows on hover, so any section can be shared. */
function Anchored({ as: Tag, id, children }: { as: "h2" | "h3"; id?: string; children?: ReactNode }) {
  return (
    <Tag id={id} className="group/h">
      {children}
      {id && (
        <a href={`#${id}`} aria-label="#" className="heading-anchor">
          #
        </a>
      )}
    </Tag>
  );
}

/**
 * The component map the compiled tree renders with. Links and card hrefs already carry the
 * language (resolved at compile time); `DocLink` is a docs link with its preview resolved there too.
 */
export function createMdxComponents(lang: Lang) {
  return {
    pre: (props: { children?: ReactNode }) => <CodeBlock {...props} lang={lang} />,
    h2: (props: { id?: string; children?: ReactNode }) => <Anchored as="h2" {...props} />,
    h3: (props: { id?: string; children?: ReactNode }) => <Anchored as="h3" {...props} />,
    code: (props: { children?: ReactNode }) => <InlineCode {...props} lang={lang} />,
    table: (props: { children?: ReactNode }) => (
      <LiveTable lang={lang}>
        <table {...props} />
      </LiveTable>
    ),
    a: ({ href = "", ...props }: { href?: string; children?: ReactNode }) => {
      if (href.startsWith("#")) return <a href={href} {...props} />;
      if (href.startsWith("/")) return <Link href={href} {...props} />;
      return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />;
    },
    DocLink: ({ href, children, ...preview }: { href: string; plugin: string; group: string; title: string; section?: string; description: string; children?: ReactNode }) => (
      <PreviewLink href={href} preview={preview}>
        {children}
      </PreviewLink>
    ),
    Since,
    Callout: (props: Omit<ComponentProps<typeof Callout>, "lang">) => <Callout {...props} lang={lang} />,
    Cards,
    Card,
    Steps,
    Step,
    Badge,
    Field,
    Details,
    AiPrompt: (props: { id: PromptId }) => (
      <Suspense fallback={null}>
        <AiPrompt {...props} lang={lang} />
      </Suspense>
    ),
  };
}
