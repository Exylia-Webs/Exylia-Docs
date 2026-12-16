import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import type { Admin } from "@/lib/admin-auth";
import { adminAuditEvent, db, type Db, type JsonObject, platformSettings, type Tx } from "@/lib/db";
import { type AiSettings, type PlatformSettings, platformSchema, readPlatform, seedFromEnv, type StoredSecret } from "@/lib/platform-settings";

/**
 * The PlatformSettings row, read through a short in-process cache: a save clears it here, and
 * other replicas pick the change up within CACHE_MS, so nothing needs a restart. Before the first
 * save the settings come from the AI_* variables. While the database cannot be read they stay as
 * last read, or off: an outage must never switch back on an assistant an admin switched off.
 */

const ROW = "platform";
const CACHE_MS = 10_000;

export type PlatformState = { settings: PlatformSettings; updatedAt: Date | null; updatedByName: string | null };

let cached: { at: number; value: Promise<PlatformState> } | null = null;
let lastGood: PlatformState | null = null;
let warned = false;

function fromEnv(): PlatformSettings {
  const { settings, error } = seedFromEnv(process.env);
  if (error && !warned) {
    warned = true;
    console.error(`AI assistant off: ${error}`);
  }
  return settings;
}

/** The row as stored, or the environment before the first save. Throws when the database does. */
async function read(q: Db | Tx = db): Promise<PlatformState> {
  const [row] = await q
    .select({ data: platformSettings.data, updatedAt: platformSettings.updatedAt, updatedByName: platformSettings.updatedByName })
    .from(platformSettings)
    .where(eq(platformSettings.id, ROW))
    .limit(1);
  if (!row) return { settings: fromEnv(), updatedAt: null, updatedByName: null };
  return { settings: readPlatform(row.data), updatedAt: row.updatedAt, updatedByName: row.updatedByName };
}

async function load(): Promise<PlatformState> {
  try {
    lastGood = await read();
    return lastGood;
  } catch (error) {
    console.error(`platform settings unreadable, ${lastGood ? "keeping the last read" : "assistant off"}`, error instanceof Error ? error.message : error);
    return lastGood ?? { settings: platformSchema.parse({}), updatedAt: null, updatedByName: null };
  }
}

export function platformState(): Promise<PlatformState> {
  const now = Date.now();
  if (!cached || now - cached.at > CACHE_MS) cached = { at: now, value: load() };
  return cached.value;
}

export const platform = async () => (await platformState()).settings;

export class NoMasterKey extends Error {}

/** A 32-byte AES key from SECRET_KEY for one scope, so a ciphertext copied elsewhere never opens. */
function keyFor(scope: string): Buffer {
  const secret = process.env.SECRET_KEY?.trim();
  if (!secret || secret.length < 32) throw new NoMasterKey("SECRET_KEY must be set, at least 32 characters");
  return Buffer.from(hkdfSync("sha256", secret, "exylia-docs/seal", scope, 32));
}

/** `v1:` + base64(iv[12] | tag[16] | ciphertext), AES-256-GCM. */
export function sealSecret(plain: string, scope = "platform"): { enc: string } {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyFor(scope), iv);
  const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return { enc: `v1:${Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64")}` };
}

/** The plain key, or "" when there is none or it does not open (tampered, another SECRET_KEY). */
export function openSecret(secret: StoredSecret, scope = "platform"): string {
  if (!secret) return "";
  if ("plain" in secret) return secret.plain;
  try {
    if (!secret.enc.startsWith("v1:")) return "";
    const raw = Buffer.from(secret.enc.slice(3), "base64");
    const decipher = createDecipheriv("aes-256-gcm", keyFor(scope), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
  } catch {
    return "";
  }
}

/** Every key of the AI section sealed: the env key a seed carried is never written to the row in the clear. */
function sealAll(ai: AiSettings): AiSettings {
  const seal = (secret: StoredSecret): StoredSecret => (secret && "plain" in secret ? sealSecret(secret.plain) : secret);
  return { ...ai, apiKey: seal(ai.apiKey), profiles: Object.fromEntries(Object.entries(ai.profiles).map(([provider, profile]) => [provider, { ...profile, apiKey: seal(profile.apiKey) }])) };
}

export type AdminEvent = { action: string; targetType: string; targetId?: string | null; targetLabel: string; meta?: JsonObject };

/** One admin log row, written in the transaction of the change it records. */
export const adminAudit = (tx: Tx, admin: Admin, event: AdminEvent) => tx.insert(adminAuditEvent).values({ actorId: admin.discordId, actorName: admin.username, ...event });

/** Serialises saves (any constant; db/migrate.mjs holds 727001502 while it runs). */
const SAVE_LOCK = 727_001_503;

/**
 * Writes the AI section `build` makes from the one stored, keeping the other sections, and `audit`
 * (the admin log row, from the section before and after) in the same transaction. Saves queue on a
 * lock and each builds on the last one's result, so two admins saving different fields at once
 * both land (a row lock would not cover the first save, when there is no row yet). `build` throws
 * to cancel; NoMasterKey when a key would have to be sealed without SECRET_KEY.
 */
export async function savePlatform(build: (current: AiSettings) => AiSettings, admin: Admin, audit: (before: AiSettings, after: AiSettings) => AdminEvent | null) {
  await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${SAVE_LOCK})`);
    // Strict read: a database hiccup must never let the environment overwrite saved settings.
    const current = (await read(tx)).settings;
    const data = platformSchema.parse({ ...current, ai: sealAll(build(current.ai)) });
    const event = audit(current.ai, data.ai);
    // updatedAt is Prisma's @updatedAt: the column has no database default, so insert and conflict `set` both carry it.
    const saved = { data, updatedById: admin.discordId, updatedByName: admin.username, updatedAt: new Date() };
    await tx.insert(platformSettings).values({ id: ROW, ...saved }).onConflictDoUpdate({ target: platformSettings.id, set: saved });
    if (event) await adminAudit(tx, admin, event);
  });
  cached = null;
}
