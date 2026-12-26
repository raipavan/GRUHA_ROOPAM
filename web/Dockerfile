# ---- Stage 1: Install production Node dependencies ----
FROM node:22-bookworm-slim AS deps

WORKDIR /opt/app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm install --no-save --no-audit --no-fund typescript

# ---- Stage 2: Production Runner (uses locally pre-built .next/) ----
FROM node:22-bookworm-slim AS runner

WORKDIR /opt/app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS="--max-old-space-size=384"
ENV PORT=3100
ENV HOSTNAME=0.0.0.0

COPY --from=deps --chown=node:node /opt/app/package.json ./package.json
COPY --from=deps --chown=node:node /opt/app/node_modules ./node_modules
COPY --chown=node:node next.config.ts ./next.config.ts
COPY --chown=node:node public ./public
COPY --chown=node:node .next ./.next

RUN mkdir -p /opt/app/.next/cache && chown -R node:node /opt/app/.next

USER node

EXPOSE 3100

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3100/').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["./node_modules/.bin/next", "start", "-H", "0.0.0.0", "-p", "3100"]
