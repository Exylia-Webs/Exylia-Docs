import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { buildAssistantRequest, readAssistantTurn } from "@exylia-webs/ui/assistant";
import type { ActionState } from "@exylia-webs/ui";
import { adminDict, adminStrings, fill } from "@/content/admin";
import { LANGS, type Lang } from "@/content/registry";
import { currentAdmin, discordConfigured, requireAdmin } from "@/lib/admin-auth";
import { aiSend } from "@/lib/assistant/ai";
import { monthOf } from "@/lib/assistant/guard";
import { prisma } from "@/lib/db";
import { NoMasterKey, openSecret, platform, platformState, savePlatform, sealSecret } from "@/lib/platform";
import { type AiSettings, AI_PROVIDERS, aiSchema, changedKeys, profileView, switchProvider } from "@/lib/platform-settings";

/** Written by the shared frame: "1" while the rail is folded to icons; "0" once the "Advanced" fold was opened. */
export const RAIL_COOKIE = "docs_admin_rail";
export const FOLD_COOKIE = "docs_admin_fold";
/** The shared language cookie (UI's LOCALE_COOKIE), written by the user menu's language switch. */
const LOCALE_COOKIE = "NEXT_LOCALE";

const isLang = (value: string | undefined): value is Lang => LANGS.includes(value as Lang);

/** The first Accept-Language entry (by q) whose base language the docs offer. */
export function negotiate(header: string | undefined): Lang {
  const ranked = (header ?? "")
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { base: (tag ?? "").toLowerCase().split("-")[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { base } of ranked) if (isLang(base)) return base;
  return "en";
}

const adminLang = (): Lang => {
  const chosen = getCookie(LOCALE_COOKIE);
  return isLang(chosen) ? chosen : negotiate(getRequestHeader("accept-language"));
};

/** The panel's strings in this request's language. */
const text = () => adminStrings(adminDict, adminLang());

/**
 * What every /admin page needs from the request: the language (shared cookie, else the browser's),
 * who is signed in (a super admin or null), the rail state and whether Discord login is set up.
 * The guards built on it only pick what the browser shows; each server function checks again.
 */
export const getAdminFrame = createServerFn({ method: "GET" }).handler(async () => {
  const admin = await currentAdmin();
  return {
    lang: adminLang(),
    admin: admin && { username: admin.username, avatarUrl: admin.avatarUrl },
    rail: getCookie(RAIL_COOKIE) === "1",
    fold: getCookie(FOLD_COOKIE) !== "0",
    discord: discordConfigured(),
  };
});

/** This month's row (the cap's), zeros before its first call. */
async function monthTotals(month: string) {
  const row = await prisma.assistantUsage.findUnique({ where: { month }, select: { tokens: true, calls: true, quotaHits: true } });
  return { tokens: Number(row?.tokens ?? 0n), calls: row?.calls ?? 0, quotaHits: row?.quotaHits ?? 0 };
}

/** The settings without the sealed key: the browser only learns whether one is saved. */
const aiView = (ai: AiSettings) => ({ ...ai, apiKey: ai.apiKey ? true : null, profiles: profileView(ai.profiles) });

/** The assistant this month at a glance. */
export const getOverview = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const month = monthOf();
  const [{ ai }, totals] = await Promise.all([platform(), monthTotals(month)]);
  return { month, ai: aiView(ai), totals };
});

type DayRow = { day: Date; tokens: bigint; calls: number; quotaHits: number; sofar: bigint };

/**
 * Each day of this month that saw a call, newest first, with the month's running total up to it,
 * summed in SQL. `imported` is what the month's row holds beyond its days (the count imported from
 * the old JSON file), and starts the running total.
 */
export const getUsage = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const month = monthOf();
  const start = `${month}-01`;
  const [days, [carried], { ai }] = await Promise.all([
    prisma.$queryRaw<DayRow[]>`SELECT "day", "tokens", "calls", "quotaHits", SUM("tokens") OVER (ORDER BY "day")::bigint AS "sofar"
      FROM "AssistantUsageDay" WHERE "day" >= ${start}::date AND "day" < (${start}::date + INTERVAL '1 month') ORDER BY "day" DESC`,
    prisma.$queryRaw<{ imported: bigint }[]>`SELECT GREATEST(COALESCE((SELECT "tokens" FROM "AssistantUsage" WHERE "month" = ${month}), 0)
      - COALESCE((SELECT SUM("tokens") FROM "AssistantUsageDay" WHERE "day" >= ${start}::date AND "day" < (${start}::date + INTERVAL '1 month')), 0), 0)::bigint AS "imported"`,
    platform(),
  ]);
  const imported = Number(carried?.imported ?? 0n);
  return {
    month,
    cap: ai.monthlyTokens,
    imported,
    days: days.map((row) => ({ day: row.day.toISOString(), tokens: Number(row.tokens), calls: row.calls, quotaHits: row.quotaHits, sofar: Number(row.sofar) + imported })),
  };
});

export const AUDIT_PAGE_SIZE = 50;

/** One page of the panel's change log, newest first; a page past the end is the last one. */
export const getAudit = createServerFn({ method: "GET" })
  .validator(z.object({ page: z.number().int().min(1).max(100_000) }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const pageOf = (page: number) =>
      prisma.adminAuditEvent.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (page - 1) * AUDIT_PAGE_SIZE, take: AUDIT_PAGE_SIZE });
    // The asked page alongside the count; read again only when it was past the end.
    const [total, asked] = await Promise.all([prisma.adminAuditEvent.count(), pageOf(data.page)]);
    const page = Math.min(data.page, Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE)));
    const rows = page === data.page ? asked : await pageOf(page);
    return {
      page,
      total,
      events: rows.map((e) => ({ id: e.id, createdAt: e.createdAt, action: e.action, targetType: e.targetType, targetId: e.targetId, targetLabel: e.targetLabel, meta: e.meta, actorId: e.actorId, actorName: e.actorName })),
    };
  });

/** The settings pages: the stored AI section (key left out) and who changed it last. */
export const getSettings = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const state = await platformState();
  return { ai: aiView(state.settings.ai), updatedAt: state.updatedAt, editor: state.updatedByName, providers: AI_PROVIDERS };
});

/** Validates and saves the AI section, with its audit row (names of the changed fields, never values) in the same transaction. */
async function save(input: unknown): Promise<ActionState> {
  const admin = await requireAdmin();
  const t = text().settings;
  const parsed = aiSchema.safeParse(input);
  if (!parsed.success) return { error: fill(t.errors.invalid, { field: String(parsed.error.issues[0]?.path[0] ?? "") }) };
  try {
    await savePlatform(parsed.data, admin, (before, after) => {
      const changed = changedKeys(before, after);
      return changed.length ? { action: "settings.ai", targetType: "settings", targetId: "ai", targetLabel: "ai", meta: { changed } } : null;
    });
  } catch (error) {
    if (error instanceof NoMasterKey) return { error: t.errors.noMasterKey };
    throw error;
  }
  return { ok: t.saved };
}

// The form's fields as the browser posts them (strings; checkboxes only when ticked). Bounds here are
// the transport's; aiSchema decides what is allowed.
const field = z.string().max(2000).optional();
const saveInput = z.discriminatedUnion("section", [
  z.object({ section: z.literal("answers"), maxTokens: field, timeoutSeconds: field, monthlyTokens: field }),
  z.object({ section: z.literal("ai"), enabled: field, provider: field, model: field, apiKey: field, baseUrl: field, clearKey: field }),
]);

/**
 * `ai` (provider) and `answers`: each page saves only its own fields over the section as stored.
 * Turnstile is not a setting any more (on whenever both TURNSTILE_* keys are set), so its stored flag is kept as is.
 */
export const saveAi = createServerFn({ method: "POST" })
  .validator(saveInput)
  .handler(async ({ data }): Promise<ActionState> => {
    await requireAdmin();
    const current = (await platform()).ai;
    const on = (value: string | undefined) => value === "on";
    if (data.section === "answers") {
      return save({ ...current, maxTokens: Number(data.maxTokens), timeoutSeconds: Number(data.timeoutSeconds), monthlyTokens: Number(data.monthlyTokens) });
    }
    // The key is never sent back to the browser: empty keeps the provider's stored one, the box clears it.
    const provider = (data.provider ?? "").trim();
    const { profiles, apiKey: kept } = switchProvider(current, provider);
    const typed = (data.apiKey ?? "").trim();
    let apiKey = kept;
    if (on(data.clearKey)) apiKey = null;
    else if (typed) {
      try {
        apiKey = sealSecret(typed);
      } catch (error) {
        if (error instanceof NoMasterKey) return { error: text().settings.errors.noMasterKey };
        throw error;
      }
    }
    return save({ ...current, enabled: on(data.enabled), provider, model: (data.model ?? "").trim(), apiKey, baseUrl: (data.baseUrl ?? "").trim(), profiles });
  });

/** One tiny call with the saved settings (switched on or not): do the key, URL and model work? */
export const testAi = createServerFn({ method: "POST" }).handler(async (): Promise<ActionState> => {
  await requireAdmin();
  const t = text().settings.ai.test;
  const { ai } = await platform();
  if (!ai.model) return { error: t.noModel };
  const apiKey = openSecret(ai.apiKey);
  const model = { provider: ai.provider, model: ai.model, apiKey, baseUrl: ai.baseUrl, maxTokens: 64 };
  const request = buildAssistantRequest({ model, system: "You check that an API connection works.", history: [{ role: "user", text: "Answer with exactly: ok" }], tools: [] });
  const started = Date.now();
  try {
    const body = await aiSend({ model, timeoutMs: ai.timeoutSeconds * 1000, monthlyTokens: 0, turnstile: null })(request);
    const ms = Date.now() - started;
    const answer = readAssistantTurn(ai.provider, body).text.trim();
    return answer ? { ok: fill(t.ok, { ms, answer: answer.slice(0, 80) }) } : { error: fill(t.empty, { ms }) };
  } catch (error) {
    // aiSend's errors are already redacted of the key.
    return { error: fill(t.failed, { reason: error instanceof Error ? error.message : String(error) }) };
  }
});
