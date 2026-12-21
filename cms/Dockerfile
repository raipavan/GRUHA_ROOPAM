# ---- Stage 1: Install Node dependencies ----
FROM node:22-bookworm-slim AS deps

RUN apt-get update && apt-get install -y --no-install-recommends \
  build-essential \
  python3 \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /opt/app

COPY package.json package-lock.json ./
RUN npm install --no-audit --no-fund

# ---- Stage 2: Production Runner (uses pre-built dist/) ----
FROM node:22-bookworm-slim AS runner

WORKDIR /opt/app
ENV NODE_ENV=production
ENV NODE_OPTIONS="--max-old-space-size=512"

COPY --from=deps --chown=node:node /opt/app/package.json ./package.json
COPY --from=deps --chown=node:node /opt/app/package-lock.json ./package-lock.json
COPY --from=deps --chown=node:node /opt/app/node_modules ./node_modules
COPY --chown=node:node config ./config
COPY --chown=node:node src ./src
COPY --chown=node:node dist ./dist
COPY --chown=node:node public ./public
COPY --chown=node:node tsconfig.json ./tsconfig.json
COPY --chown=node:node types ./types
COPY --chown=node:node favicon.png ./favicon.png

RUN mkdir -p /opt/app/public/uploads /opt/app/.tmp /opt/app/database/migrations && chown -R node:node /opt/app

USER node

EXPOSE 1337

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:1337/_health').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["npm", "run", "start"]
