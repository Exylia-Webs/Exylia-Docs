import { randomBytes } from "node:crypto";
import { sql } from "drizzle-orm";
import { bigint, date, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

/**
 * The tables Prisma created (drizzle-kit pull of migrations 0001-0003), names unchanged: a property is
 * its column's name, so the client runs without `casing`. Ids Prisma made in the client (`uuid(7)`) and
 * `@updatedAt` are done here and in every write, the database has no default for them.
 */

/** A UUID v7 (RFC 9562): 48-bit ms time, then random; sorts by creation like Prisma's `uuid(7)`. */
export function uuidv7(): string {
  const bytes = randomBytes(16);
  bytes.writeUIntBE(Date.now(), 0, 6);
  bytes[6] = (bytes[6]! & 0x0f) | 0x70;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
export type JsonObject = { [key: string]: Json };

/** `timestamp(3)` without time zone, read and written as UTC like Prisma did. */
const ts = (name: string) => timestamp(name, { precision: 3, mode: "date" });
const stamped = (name: string) => ts(name).default(sql`CURRENT_TIMESTAMP`).notNull();

/** The public assistant's spend for one calendar month (UTC), every visitor together; `month` is `2026-11`. */
export const assistantUsage = pgTable("AssistantUsage", {
  month: text("month").primaryKey().notNull(),
  tokens: bigint("tokens", { mode: "number" }).default(0).notNull(),
  calls: integer("calls").default(0).notNull(),
  quotaHits: integer("quotaHits").default(0).notNull(),
  updatedAt: stamped("updatedAt"),
});

/** The same counts per day (UTC), for the admin panel's usage page. */
export const assistantUsageDay = pgTable("AssistantUsageDay", {
  day: date("day", { mode: "string" }).primaryKey().notNull(),
  tokens: bigint("tokens", { mode: "number" }).default(0).notNull(),
  calls: integer("calls").default(0).notNull(),
  quotaHits: integer("quotaHits").default(0).notNull(),
  updatedAt: stamped("updatedAt"),
});

/** A super admin's sign-in to /admin; only the SHA-256 of the cookie's token is stored. */
export const adminSession = pgTable(
  "AdminSession",
  {
    id: text("id").primaryKey().notNull().$defaultFn(uuidv7),
    tokenHash: text("tokenHash").notNull(),
    discordId: text("discordId").notNull(),
    username: text("username").notNull(),
    avatarUrl: text("avatarUrl"),
    createdAt: stamped("createdAt"),
    expiresAt: ts("expiresAt").notNull(),
    revokedAt: ts("revokedAt"),
  },
  (t) => [index("AdminSession_expiresAt_idx").on(t.expiresAt), uniqueIndex("AdminSession_tokenHash_key").on(t.tokenHash)],
);

/** One row (`platform`), JSON by section, keys sealed with SECRET_KEY. */
export const platformSettings = pgTable("PlatformSettings", {
  id: text("id").default("platform").primaryKey().notNull(),
  data: jsonb("data").$type<unknown>().notNull(),
  updatedById: text("updatedById"),
  updatedByName: text("updatedByName"),
  // Prisma's @updatedAt: NOT NULL with no database default, so every insert and every conflict `set` carries it.
  updatedAt: ts("updatedAt").notNull().$onUpdate(() => new Date()),
});

/** One action taken from /admin, written in the same transaction as the change it records. */
export const adminAuditEvent = pgTable(
  "AdminAuditEvent",
  {
    id: text("id").primaryKey().notNull().$defaultFn(uuidv7),
    actorId: text("actorId").notNull(),
    actorName: text("actorName").notNull(),
    action: text("action").notNull(),
    targetType: text("targetType").notNull(),
    targetId: text("targetId"),
    targetLabel: text("targetLabel").notNull(),
    meta: jsonb("meta").$type<JsonObject>(),
    createdAt: stamped("createdAt"),
  },
  (t) => [index("AdminAuditEvent_action_createdAt_idx").on(t.action, t.createdAt), index("AdminAuditEvent_createdAt_id_idx").on(t.createdAt, t.id)],
);
