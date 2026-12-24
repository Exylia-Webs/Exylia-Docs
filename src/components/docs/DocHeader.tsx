"use client";

import { CopyButton, IntentLink as Link } from "@exylia-webs/ui";
import { useDict } from "@/content/useDict";
import type { Lang } from "@/content/registry";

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
    <header className="mb-8 border-b border-line pb-5">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ui-sm text-ink-3">
        <Link href={`/${lang}/docs/${plugin.id}/`} className="transition-colors hover:text-ink">
          {plugin.name}
        </Link>
        <span aria-hidden>/</span>
        <span className="text-accent-ink">{group}</span>
        {badge && <span className="text-ink-2">· {badge}</span>}
        {updated && <span>· {t.updatedIn.replace("{v}", updated)}</span>}
      </p>

      <h1 className="fx-h1 mt-3 !text-[clamp(1.75rem,2.6vw,2.25rem)]">{title}</h1>

      {description && <p className="mt-3 max-w-2xl text-ui-lg leading-relaxed text-ink-2">{description}</p>}

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-ui-sm text-ink-3">
        <span className="tabular-nums">{t.pageOf.replace("{i}", String(index)).replace("{n}", String(total))}</span>
        <span>{t.readTime.replace("{n}", String(minutes))}</span>
        <span className="ml-auto" title={t.copyPageHint}>
          <CopyButton value={markdown} label={t.copyPage} size="xs" />
        </span>
      </div>
    </header>
  );
}
