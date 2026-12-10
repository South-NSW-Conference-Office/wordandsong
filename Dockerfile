# syntax=docker/dockerfile:1.7
#
# Word & Song ministry website (Next.js 15) — multi-stage standalone build.
# Deployed to snswserver (linux/amd64) behind the box's shared
# nginx-proxy + acme-companion stack; built by CI on a GitHub-hosted
# ubuntu-latest runner and pushed to GHCR (snswserver only pulls).
#
# Build locally with:
#   docker build --platform linux/amd64 -t wordandsong .

# ----------------------------------------------------------------------------
# Base — Node 20 (Next 15 needs >= 18.18, nodemailer 10 needs 20, sharp 0.35 needs 20.9).
# Alpine keeps the image small; the app has no native/glibc-only deps.
# ----------------------------------------------------------------------------
FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

# ----------------------------------------------------------------------------
# deps — deterministic install against the committed lockfile.
# ----------------------------------------------------------------------------
FROM base AS deps
COPY package.json package-lock.json .npmrc ./
# The project's ESLint plugin is a file: dependency, linked from here, so it
# must exist before the install. `next build` lints with it.
COPY eslint/plugin ./eslint/plugin
RUN npm ci

# ----------------------------------------------------------------------------
# builder — compile the standalone Next.js output (output:'standalone' is set
# in next.config.mjs).
# ----------------------------------------------------------------------------
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ----------------------------------------------------------------------------
# runner — minimal runtime image: the flat standalone tree (server.js +
# hoisted node_modules + .next), plus static assets and public/.
# ----------------------------------------------------------------------------
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# server.js reads PORT/HOSTNAME; bind 0.0.0.0 so nginx-proxy (same Docker
# network) can reach the container on port 3000.
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# `WORKDIR /app` above ran as root, so /app is root-owned. Create the data
# directory and hand it to `node` BEFORE dropping privileges — otherwise
# lib/newsletter.ts's mkdir/write throws EACCES and every signup is rejected.
RUN mkdir -p /app/data && chown -R node:node /app/data

USER node

COPY --chown=node:node --from=builder /app/.next/standalone ./
COPY --chown=node:node --from=builder /app/.next/static ./.next/static
COPY --chown=node:node --from=builder /app/public ./public

EXPOSE 3000

# Public homepage is a true 200 with no auth or backend dependency.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
