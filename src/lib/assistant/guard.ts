import { createHmac, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { sql } from "drizzle-orm";
import type { AssistantSend, AssistantUsage } from "@exylia-webs/ui/assistant";
import { SITE } from "@/content/registry";
import type { Db, Tx } from "@/lib/db";

/**
 * What stands between an anonymous visitor and the AI bill: the real client address, per-address
 * rate limits, a monthly token cap for everyone together, a same-origin check and an optional
 * Turnstile pass. The cap lives in the database (AssistantUsage), the rate limits in memory.
 */

// --- Client address (copied from Exylia-Utils) ----------------------------------------------------

/**
 * The address a request came from. Behind Cloudflare, cloudflared, NPMplus and Traefik (which
 * rewrites X-Forwarded-For), `cf-connecting-ip` is the visitor; otherwise the rightmost forwarded
 * hop. Anything that is not an IP address is treated as unknown.
 */
export function clientIp(headers: Headers): string {
  const cloudflare = headers.get("cf-connecting-ip")?.trim() ?? "";
  if (isIP(cloudflare)) return cloudflare;
  const hop = headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || headers.get("x-real-ip")?.trim() || "";
  return isIP(hop) ? hop : "unknown";
}

// --- Request shape ---------------------------------------------------------------------------------

/** Only this site's own pages may call: a browser sends Origin on every POST, and Sec-Fetch-Site when it knows. */
export function sameOrigin(headers: Headers): boolean {
  const site = headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = headers.get("origin");
  if (!origin) return false;
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  const own = headers.get("x-forwarded-host")?.split(",")[0]?.trim() || headers.get("host");
  return host === own || host === new URL(SITE.url).host;
}

/** The body as text up to `maxBytes`, streamed so an oversized body is never buffered; null when larger. */
export async function readCapped(request: Request, maxBytes: number): Promise<string | null> {
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

// --- Rate limits -----------------------------------------------------------------------------------

/**
 * Fixed windows per key: `limit` requests a `windowMs`.
 * ponytail: per-process memory, so a restart forgets them. With NODE_WORKERS copies (cluster.mjs)
 * each one allows its share of the limit; two replicas would each allow it. Move to Redis if it ever
 * scales out. The map is swept of expired windows once it passes 10 000 keys, so memory stays bounded.
 */
export class RateLimiter {
  private hits = new Map<string, { count: number; resetAt: number }>();
  readonly limit: number;
  readonly windowMs: number;
  constructor(limit: number, windowMs: number, workers = Math.max(1, Number.parseInt(process.env.NODE_WORKERS ?? "1", 10) || 1)) {
    this.limit = Math.max(1, Math.floor(limit / workers));
    this.windowMs = windowMs;
  }

  /** Whether `key` has used this window up (without counting a new hit). */
  exceeded(key: string, now = Date.now()): boolean {
    const entry = this.hits.get(key);
    return Boolean(entry && entry.resetAt > now && entry.count >= this.limit);
  }

  hit(key: string, now = Date.now()): void {
    const entry = this.hits.get(key);
    if (entry && entry.resetAt > now) {
      entry.count++;
      return;
    }
    if (this.hits.size > 10_000) {
      for (const [k, v] of this.hits) if (v.resetAt <= now) this.hits.delete(k);
      // Still full of live windows: drop the oldest inserted (Map keeps insertion order).
      for (const k of this.hits.keys()) {
        if (this.hits.size <= 10_000) break;
        this.hits.delete(k);
      }
    }
    this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
  }
}

/** Every limiter must have room; then the request counts against all of them. */
export function allow(key: string, limiters: RateLimiter[], now = Date.now()): boolean {
  if (limiters.some((limiter) => limiter.exceeded(key, now))) return false;
  for (const limiter of limiters) limiter.hit(key, now);
  return true;
}

// --- Monthly token cap -----------------------------------------------------------------------------

/** `2026-11`, in UTC. */
export const monthOf = (date = new Date()) => date.toISOString().slice(0, 7);
/** `2026-11-05`, in UTC. */
export const dayOf = (date = new Date()) => date.toISOString().slice(0, 10);

/** Tokens every visitor together may spend in a UTC day: `AI_DAILY_TOKENS`, else the monthly cap / 30 (0 monthly = no cap, as before). */
export function dailyCap(monthly: number, env: Record<string, string | undefined> = process.env): number {
  const set = Number(env.AI_DAILY_TOKENS);
  return Number.isFinite(set) && set > 0 ? Math.floor(set) : Math.ceil(monthly / 30);
}

export type Caps = { month: number; day: number };
export type Used = { month: number; day: number };

/** Tokens every visitor together has spent this month and today (UTC), in one query. */
export async function usage(db: Db, now = new Date()): Promise<Used> {
  const [row] = await db.execute<{ month: string | null; day: string | null }>(sql`SELECT
    (SELECT "tokens" FROM "AssistantUsage" WHERE "month" = ${monthOf(now)}) AS "month",
    (SELECT "tokens" FROM "AssistantUsageDay" WHERE "day" = ${dayOf(now)}::date) AS "day"`);
  return { month: Number(row?.month ?? 0), day: Number(row?.day ?? 0) };
}

/** True when `used` has reached a cap (a day cap of 0 is none; a month cap of 0 refuses everything). */
export const capReached = (used: Used, caps: Caps): "quota" | "daily" | null => (used.month >= caps.month ? "quota" : caps.day > 0 && used.day >= caps.day ? "daily" : null);

type Delta = { tokens?: number; calls?: number; quotaHits?: number };

/**
 * Adds `delta` to the month's row, then the day's, creating either on its first write, and returns
 * their totals. Each upsert locks its row until the transaction ends; every writer takes the month
 * before the day, so two of them never deadlock.
 */
async function add(tx: Tx, now: Date, { tokens = 0, calls = 0, quotaHits = 0 }: Delta): Promise<Used> {
  const [month] = await tx.execute<{ tokens: string }>(sql`INSERT INTO "AssistantUsage" ("month", "tokens", "calls", "quotaHits", "updatedAt") VALUES (${monthOf(now)}, ${tokens}, ${calls}, ${quotaHits}, NOW())
    ON CONFLICT ("month") DO UPDATE SET "tokens" = "AssistantUsage"."tokens" + EXCLUDED."tokens", "calls" = "AssistantUsage"."calls" + EXCLUDED."calls", "quotaHits" = "AssistantUsage"."quotaHits" + EXCLUDED."quotaHits", "updatedAt" = NOW()
    RETURNING "tokens"`);
  const [day] = await tx.execute<{ tokens: string }>(sql`INSERT INTO "AssistantUsageDay" ("day", "tokens", "calls", "quotaHits", "updatedAt") VALUES (${dayOf(now)}::date, ${tokens}, ${calls}, ${quotaHits}, NOW())
    ON CONFLICT ("day") DO UPDATE SET "tokens" = "AssistantUsageDay"."tokens" + EXCLUDED."tokens", "calls" = "AssistantUsageDay"."calls" + EXCLUDED."calls", "quotaHits" = "AssistantUsageDay"."quotaHits" + EXCLUDED."quotaHits", "updatedAt" = NOW()
    RETURNING "tokens"`);
  return { month: Number(month?.tokens ?? 0), day: Number(day?.tokens ?? 0) };
}

/** Adds to the month's and the day's counts together (a charge, a correction, a refused question). */
export const addUsage = (db: Db, delta: Delta, now = new Date()) => db.transaction((tx) => add(tx, now, delta)).then(() => undefined);

/** Counts a question refused by the spent cap, on its month and its day, for the admin panel. */
export const recordQuotaHit = (db: Db, now = new Date()) => addUsage(db, { quotaHits: 1 }, now);

/**
 * Holds `tokens` for one model call while neither cap is reached, or counts a refusal. The check
 * and the hold happen under the rows' locks, so concurrent questions on any number of instances
 * queue there and each sees what the ones before it hold: at the end of the budget only the calls
 * that fit go through. Like the check it replaces, the cap is soft by at most the last call's size.
 */
export async function reserveTokens(db: Db, tokens: number, caps: Caps, now = new Date()): Promise<"ok" | "quota" | "daily"> {
  return db.transaction(async (tx) => {
    const refused = capReached(await add(tx, now, {}), caps);
    await add(tx, now, refused ? { quotaHits: 1 } : { tokens: Math.max(0, Math.ceil(tokens)), calls: 1 });
    return refused ?? "ok";
  });
}

/**
 * `send` metered against the caps: each call holds its worst case first (the request's size in
 * tokens plus the answer's limit), then `onUsage` puts the call's real usage in its place, or a
 * failed call gives the hold back. A correction that cannot be written leaves the hold counted:
 * the cap errs on the side of the estimate, never on zero.
 */
export function metered(db: Db, send: AssistantSend, options: { maxTokens: number; caps: Caps; refused: (reason: "quota" | "daily") => Error }) {
  let held: { tokens: number; at: Date } | null = null;
  let correcting: Promise<void> = Promise.resolve();
  const correct = (delta: Delta, at: Date) => {
    correcting = correcting.then(() => addUsage(db, delta, at)).catch((error: unknown) => console.error("assistant usage not corrected", error));
  };
  return {
    send: (async (request) => {
      // The last call's correction first, so this hold is checked against real usage.
      await correcting;
      const at = new Date();
      const tokens = Math.ceil(JSON.stringify(request.body).length / 4) + options.maxTokens;
      const verdict = await reserveTokens(db, tokens, options.caps, at);
      if (verdict !== "ok") throw options.refused(verdict);
      try {
        const body = await send(request);
        held = { tokens, at };
        return body;
      } catch (error) {
        correct({ tokens: -tokens, calls: -1 }, at);
        throw error;
      }
    }) satisfies AssistantSend,
    onUsage: (used: AssistantUsage) => {
      if (!held) return;
      correct({ tokens: Math.max(0, Math.ceil(used.inputTokens + used.outputTokens)) - held.tokens }, held.at);
      held = null;
    },
    /** Resolves once every correction is written (or logged as failed). */
    settled: () => correcting,
  };
}

// --- Turnstile -------------------------------------------------------------------------------------

export const PASS_COOKIE = "docs_ai_pass";
/** How long one solved challenge lets an address keep asking. */
export const PASS_SECONDS = 60 * 60;

const sign = (secret: string, ip: string, expires: number) => createHmac("sha256", secret).update(`docs-ai-pass|${ip}|${expires}`).digest("base64url");

/** A pass for this address until `expires` (seconds since the epoch), as the cookie value. */
export function issuePass(secret: string, ip: string, now = Date.now()): string {
  const expires = Math.floor(now / 1000) + PASS_SECONDS;
  return `${expires}.${sign(secret, ip, expires)}`;
}

export function validPass(secret: string, ip: string, value: string | undefined, now = Date.now()): boolean {
  const [raw, signature] = value?.split(".") ?? [];
  const expires = Number(raw);
  if (!signature || !Number.isInteger(expires) || expires * 1000 <= now) return false;
  const expected = Buffer.from(sign(secret, ip, expires));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Asks Cloudflare whether a Turnstile token is good. Any failure to ask is a no. */
export async function verifyTurnstile(secret: string, token: string, ip: string): Promise<boolean> {
  if (!token || token.length > 2048) return false;
  try {
    const body = new URLSearchParams({ secret, response: token, ...(ip !== "unknown" ? { remoteip: ip } : {}) });
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, signal: AbortSignal.timeout(5_000), cache: "no-store" });
    const result = (await response.json()) as { success?: unknown };
    return result.success === true;
  } catch {
    return false;
  }
}
