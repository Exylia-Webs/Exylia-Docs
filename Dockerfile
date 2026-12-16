# syntax=docker/dockerfile:1
# Exylia Docs: every public page prerendered at build time (TanStack Start, dist/client), served by the
# shared Exylia UI server, which hands the rest (assistant, admin, OG cards) to dist/server/server.js.
# It runs its migrations as it starts.
#
#   docker build -t exylia-docs --secret id=NPMRC,env=NPMRC .
#
# dist/server is one bundle carrying every package (Drizzle and postgres.js included) except the externals in
# vite.config.ts; the runtime installs only those, srvx, and drizzle-orm + postgres for db/migrate.mjs.

# ---------------------------------------------------------------- deps ------
FROM node:24-slim AS deps
WORKDIR /app
# No TTY in a build: the install must never stop to ask.
ENV CI=true

COPY --from=oven/bun:1.3.14 /usr/local/bin/bun /usr/local/bin/bun
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Only the manifests, so a content-only change reuses the install layer.
COPY package.json bun.lock bunfig.toml .npmrc ./
# The registry token for @exylia-webs/ui is a build secret (an .npmrc line), mounted only for this
# step so it never lands in a layer. Each build-time variable is passed as a secret under its own name.
RUN --mount=type=secret,id=NPMRC,target=/root/.npmrc --mount=type=cache,id=bun-cache,target=/root/.bun/install/cache NODE_ENV=development bun install --frozen-lockfile

# --------------------------------------------------------------- build ------
FROM deps AS build
WORKDIR /app
COPY . .
# Vite inlines NEXT_PUBLIC_* (its envPrefix) into the client bundle; they arrive as build secrets,
# mounted as env here. `bun run build` builds, prerenders ~2300 pages
# and gives each its CSP <meta> (scripts/csp.mjs).
RUN --mount=type=secret,id=NEXT_PUBLIC_GA_ID,env=NEXT_PUBLIC_GA_ID \
    --mount=type=secret,id=NEXT_PUBLIC_CLARITY_ID,env=NEXT_PUBLIC_CLARITY_ID \
    bun run build
# ------------------------------------------------------------- runtime ------
FROM node:24-slim AS runtime
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates curl \
    && rm -rf /var/lib/apt/lists/*

# Port 80, as before, so the stack keeps its port. Binding it as a non-root user works because
# Docker (20.10+) sets net.ipv4.ip_unprivileged_port_start=0 in every container; on a runtime that
# does not, set PORT=3000 and point the stack's port at 3000.
# The heap cap keeps the process well inside the container's 1 GB limit: V8 collects instead of
# growing until the kernel kills it under load. Each NODE_WORKERS copy gets its own 640 MB heap:
# raise the container limit with the copy count.
ENV NODE_ENV=production \
    NODE_OPTIONS=--max-old-space-size=640 \
    HOSTNAME=0.0.0.0 \
    PORT=80 \
    AI_DATA_DIR=/app/data

# Dependencies and code in separate layers: the install only changes with the externals' versions, so a
# deploy uploads and pulls just the code layer.
COPY --from=build /app/dist/runtime/package.json ./package.json
RUN --mount=type=cache,id=npm-cache,target=/root/.npm npm install --omit=dev --no-audit --no-fund
COPY --from=build --chown=node:node /app/cluster.mjs ./
COPY --from=build --chown=node:node /app/drizzle ./drizzle
COPY --from=build --chown=node:node /app/db ./db
# The server reads the pages' markdown and each plugin's data.json from content/ at request time.
COPY --from=build --chown=node:node /app/content ./content
COPY --from=build --chown=node:node /app/dist ./dist

# Where the assistant kept its monthly token count before the database: the first request of this
# version imports this month's count from it, once. Keep the volume mounted until then.
RUN mkdir -p /app/data && chown node:node /app/data
VOLUME ["/app/data"]

# Never run as root.
USER node

EXPOSE 80

HEALTHCHECK --interval=10s --start-interval=1s --timeout=5s --start-period=10s --retries=6 \
  CMD curl -fsS -o /dev/null "http://127.0.0.1:${PORT}/robots.txt" || exit 1

# Migrations run as the new container starts (a Prisma database adopts the Drizzle baseline first; a failed
# adoption exits here, so the container never turns healthy and the old one keeps serving), so it never serves
# against a schema it does not match. Then cluster.mjs + the UI's srvx server (static files first, no request log).
CMD ["sh", "-c", "node db/migrate.mjs && exec node cluster.mjs dist/serve.mjs dist/server/server.js"]
