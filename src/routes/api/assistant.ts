import path from "node:path";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { type AssistantEvent, assistantStream, assistantSystemPrompt, parseAssistantRequest, runAssistant } from "@exylia-webs/ui/assistant";
import { dict } from "@/content/dictionary";
import { DEFAULT_LANG, getPlugin, LANGS } from "@/content/registry";
import { aiConfig, aiSend } from "@/lib/assistant/ai";
import { docsKnowledge, docsTools } from "@/lib/assistant/docs-tools";
import { PASS_COOKIE, PASS_SECONDS, RateLimiter, allow, chargeTokens, clientIp, dailyCap, importUsageFile, issuePass, readCapped, recordQuotaHit, sameOrigin, usedToday, usedTokens, validPass, verifyTurnstile } from "@/lib/assistant/guard";
import { prisma } from "@/lib/db";

/**
 * `/api/assistant/`: the public docs assistant. `GET` tells the page whether it is on (and the
 * Turnstile site key); `POST` runs one turn, read-only tools only, and streams it as NDJSON
 * (`assistantStream`). Off (switched off in /admin/settings, or before the first save no `AI_MODEL`
 * or a bad configuration): both answer 404.
 */
/** History, tool results and the new message together; core caps each part well under this. */
const MAX_BODY_BYTES = 512 * 1024;
const MAX_STEPS = 6;

const perMinute = new RateLimiter(10, 60_000);
const perDay = new RateLimiter(50, 24 * 60 * 60_000);
const usageFile = path.join(process.env.AI_DATA_DIR?.trim() || path.join(process.cwd(), "data"), "assistant-usage.json");

let imported: Promise<void> | null = null;
/** This month's tokens; the first read of the process imports the old JSON count first, once. */
async function spent(): Promise<number> {
  imported ??= importUsageFile(prisma, usageFile).catch((error: unknown) => console.error("assistant usage file not imported", error));
  await imported;
  return usedTokens(prisma);
}
/** True once today's global cap is spent (the monthly cap is checked separately). */
async function dayFull(monthly: number): Promise<boolean> {
  const cap = dailyCap(monthly);
  return cap > 0 && (await usedToday(prisma)) >= cap;
}
const quotaHit = () => recordQuotaHit(prisma).catch((error: unknown) => console.error("assistant quota hit not recorded", error));

type ErrorCode = "off" | "origin" | "json" | "rate" | "challenge" | "too_large" | "bad_request" | "quota" | "daily";
const fail = (status: number, error: ErrorCode, headers?: Record<string, string>) => Response.json({ error }, { status, headers: { "cache-control": "no-store", ...headers } });

/** The status is the same for every visitor: browsers and the edge may keep it for a few minutes (POST still answers 404 when off). */
const STATUS_CACHE = "public, max-age=300, s-maxage=300";

/** The page's language and plugin from the query; the body's outer shape (parseAssistantRequest checks the inside). */
const Query = z.object({ lang: z.enum(LANGS).catch(DEFAULT_LANG), plugin: z.string().regex(/^[a-z0-9-]{1,80}$/).optional().catch(undefined) });
const Body = z.object({ history: z.array(z.unknown()).max(200).optional(), message: z.string().optional(), resume: z.unknown().optional() });

export const Route = createFileRoute("/api/assistant")({
  server: { handlers: { GET: status, POST: turn } },
});

async function status() {
  const config = await aiConfig();
  if (!config) return fail(404, "off", { "cache-control": STATUS_CACHE });
  return Response.json({ enabled: true, turnstileSiteKey: config.turnstile?.siteKey ?? null }, { headers: { "cache-control": STATUS_CACHE } });
}

async function turn({ request }: { request: Request }) {
  const config = await aiConfig();
  if (!config) return fail(404, "off");
  if (!sameOrigin(request.headers)) return fail(403, "origin");
  if (!/^application\/json\s*(;|$)/i.test(request.headers.get("content-type") ?? "")) return fail(415, "json");

  const ip = clientIp(request.headers);
  if (!allow(ip, [perMinute, perDay])) return fail(429, "rate", { "retry-after": "60" });

  // A solved challenge buys this address an hour of questions (a signed cookie), not one request.
  let pass: string | null = null;
  if (config.turnstile) {
    const cookie = /(?:^|;\s*)docs_ai_pass=([^;]+)/.exec(request.headers.get("cookie") ?? "")?.[1];
    if (!validPass(config.turnstile.secretKey, ip, cookie)) {
      if (!(await verifyTurnstile(config.turnstile.secretKey, request.headers.get("x-turnstile-token") ?? "", ip))) return fail(403, "challenge");
      pass = issuePass(config.turnstile.secretKey, ip);
    }
  }

  const raw = await readCapped(request, MAX_BODY_BYTES);
  if (raw === null) return fail(413, "too_large");
  let parsed: ReturnType<typeof parseAssistantRequest>;
  try {
    parsed = parseAssistantRequest(Body.parse(JSON.parse(raw)));
  } catch {
    return fail(400, "bad_request");
  }
  if ((await spent()) >= config.monthlyTokens) {
    await quotaHit();
    return fail(429, "quota");
  }
  if (await dayFull(config.monthlyTokens)) {
    await quotaHit();
    return fail(429, "daily");
  }

  const url = new URL(request.url);
  const query = Query.parse(Object.fromEntries(url.searchParams));
  const lang = query.lang;
  const plugin = query.plugin ? getPlugin(query.plugin)?.id : undefined;
  const text = dict.assistant;
  const system = assistantSystemPrompt({ product: "Exylia Docs", knowledge: docsKnowledge(lang, plugin), user: "An anonymous visitor of the public documentation site. They are not signed in and have no workspace: you only read the docs for them.", locale: lang });

  // Charges still on their way count before the next call is allowed.
  const charges: Promise<void>[] = [];
  const events = runAssistant({
    ...parsed,
    model: config.model,
    system,
    tools: docsTools(lang),
    send: aiSend(config),
    maxSteps: MAX_STEPS,
    beforeCall: async () => {
      await Promise.all(charges);
      if ((await spent()) >= config.monthlyTokens) {
        await quotaHit();
        throw new Error(text.quota[lang]);
      }
      if (await dayFull(config.monthlyTokens)) {
        await quotaHit();
        throw new Error(text.daily[lang]);
      }
    },
    onUsage: (used) => {
      charges.push(chargeTokens(prisma, used.inputTokens + used.outputTokens).catch((error: unknown) => console.error("assistant usage not charged", error)));
    },
  });
  const response = assistantStream(publicErrors(events, { quota: text.quota[lang], daily: text.daily[lang], steps: text.steps[lang], failed: text.failed[lang] }));
  if (pass) response.headers.append("set-cookie", `${PASS_COOKIE}=${pass}; Path=/api/assistant; Max-Age=${PASS_SECONDS}; HttpOnly; SameSite=Strict${url.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https" ? "; Secure" : ""}`);
  return response;
}

/**
 * The run's events with every error made safe to show: the provider's text (statuses, its own
 * messages) goes to the log, the visitor reads one of ours.
 */
async function* publicErrors(events: AsyncGenerator<AssistantEvent>, messages: { quota: string; daily: string; steps: string; failed: string }): AsyncGenerator<AssistantEvent> {
  for await (const event of events) {
    if (event.type !== "error") {
      yield event;
      continue;
    }
    if (event.message === messages.quota || event.message === messages.daily) yield event;
    else if (event.message.startsWith("The assistant took too many steps")) yield { type: "error", message: messages.steps };
    else {
      console.error(`assistant: ${event.message}`);
      yield { type: "error", message: messages.failed };
    }
  }
}
