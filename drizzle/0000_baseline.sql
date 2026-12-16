-- Baseline: the schema Prisma migrations 0001-0003 built (pg_dump --schema-only of the dev DB at head).
-- An existing Prisma database adopts it without running it (db/migrate.mjs); a fresh one runs it.
CREATE TABLE public."AdminAuditEvent" (
    id text NOT NULL,
    "actorId" text NOT NULL,
    "actorName" text NOT NULL,
    action text NOT NULL,
    "targetType" text NOT NULL,
    "targetId" text,
    "targetLabel" text NOT NULL,
    meta jsonb,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE public."AdminSession" (
    id text NOT NULL,
    "tokenHash" text NOT NULL,
    "discordId" text NOT NULL,
    username text NOT NULL,
    "avatarUrl" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    "revokedAt" timestamp(3) without time zone
);
--> statement-breakpoint
CREATE TABLE public."AssistantUsage" (
    month text NOT NULL,
    tokens bigint DEFAULT 0 NOT NULL,
    calls integer DEFAULT 0 NOT NULL,
    "quotaHits" integer DEFAULT 0 NOT NULL,
    "updatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE public."AssistantUsageDay" (
    day date NOT NULL,
    tokens bigint DEFAULT 0 NOT NULL,
    calls integer DEFAULT 0 NOT NULL,
    "quotaHits" integer DEFAULT 0 NOT NULL,
    "updatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE public."PlatformSettings" (
    id text DEFAULT 'platform'::text NOT NULL,
    data jsonb NOT NULL,
    "updatedById" text,
    "updatedByName" text,
    "updatedAt" timestamp(3) without time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE ONLY public."AdminAuditEvent"
    ADD CONSTRAINT "AdminAuditEvent_pkey" PRIMARY KEY (id);
--> statement-breakpoint
ALTER TABLE ONLY public."AdminSession"
    ADD CONSTRAINT "AdminSession_pkey" PRIMARY KEY (id);
--> statement-breakpoint
ALTER TABLE ONLY public."AssistantUsageDay"
    ADD CONSTRAINT "AssistantUsageDay_pkey" PRIMARY KEY (day);
--> statement-breakpoint
ALTER TABLE ONLY public."AssistantUsage"
    ADD CONSTRAINT "AssistantUsage_pkey" PRIMARY KEY (month);
--> statement-breakpoint
ALTER TABLE ONLY public."PlatformSettings"
    ADD CONSTRAINT "PlatformSettings_pkey" PRIMARY KEY (id);
--> statement-breakpoint
CREATE INDEX "AdminAuditEvent_action_createdAt_idx" ON public."AdminAuditEvent" USING btree (action, "createdAt");
--> statement-breakpoint
CREATE INDEX "AdminAuditEvent_createdAt_id_idx" ON public."AdminAuditEvent" USING btree ("createdAt", id);
--> statement-breakpoint
CREATE INDEX "AdminSession_expiresAt_idx" ON public."AdminSession" USING btree ("expiresAt");
--> statement-breakpoint
CREATE UNIQUE INDEX "AdminSession_tokenHash_key" ON public."AdminSession" USING btree ("tokenHash");
