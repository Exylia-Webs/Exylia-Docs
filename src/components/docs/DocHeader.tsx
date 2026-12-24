"use client";

import { CopyButton, IntentLink as Link } from "@exylia-webs/ui";
import { m } from "motion/react"; // domain animation (layoutId indicators, springs) the library helpers do not express; shares ThemeProvider's LazyMotion
import { useDict } from "@/content/useDict";
import type { Lang } from "@/content/registry";

const EASE = [0.16, 1, 0.3, 1] as const;

export function DocHeader({
  lang,
  plugin,
  group,
  title,
  description,
  badge,
  updated,
  minutes,
  index,
  total,
  markdown,
}: {
  lang: Lang;
  plugin: { id: string; name: string };
  group: string;
  title: string;
  description?: string;
  badge?: string;
  updated?: string;
  minutes: number;
  index: number;
  total: number;
  markdown: string;
}) {
  const t = useDict().docs;
  return (
    <header className="pb-10">
      <m.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="flex flex-wrap items-center gap-x-3 gap-y-2 text-ui-sm"
      >
        <Link href={`/${lang}/docs/${plugin.id}/`} className="text-ink-3 transition-colors hover:text-ink">
          {plugin.name}
        </Link>
        <span className="text-ink-3">/</span>
        <span className="text-accent-ink">{group}</span>
        {badge && (
          <span className="text-ink-2">· {badge}</span>
        )}
        {updated && <span className="text-ink-2">· {t.updatedIn.replace("{v}", updated)}</span>}
      </m.div>

      <m.h1
        initial={false}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.75, delay: 0.06, ease: EASE }}
        className="mt-5 font-display text-[clamp(2rem,4.4vw,2.9rem)] font-bold leading-[1.05] tracking-tight2 text-ink"
      >
        {title}
      </m.h1>

      {description && (
        <m.p
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.16, ease: EASE }}
          className="mt-4 max-w-2xl text-ui-lg leading-relaxed text-ink-3"
        >
          {description}
        </m.p>
      )}

      <m.div
        initial={false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.24 }}
        className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-ui-sm text-ink-3"
      >
        <span className="flex items-center gap-2">
          <span className="relative h-1 w-16 overflow-hidden rounded-full bg-sunk">
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent to-white"
              style={{ width: `${(index / total) * 100}%` }}
            />
          </span>
          {t.pageOf.replace("{i}", String(index)).replace("{n}", String(total))}
        </span>
        <span>{t.readTime.replace("{n}", String(minutes))}</span>
        <span className="ml-auto" title={t.copyPageHint}>
          <CopyButton value={markdown} label={t.copyPage} size="xs" />
        </span>
      </m.div>

      <m.span
        initial={false}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.9, delay: 0.22, ease: EASE }}
        className="mt-7 block h-px w-full origin-left bg-gradient-to-r from-accent/50 via-white/[0.08] to-transparent"
      />
    </header>
  );
}

/** Fades the compiled MDX in once, without touching its layout. */
export function ArticleFade({ children }: { children: React.ReactNode }) {
  return (
    <m.div
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.28, ease: EASE }}
    >
      {children}
    </m.div>
  );
}
