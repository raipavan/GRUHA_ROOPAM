# ---- Stage 1: Build Strapi v5 Admin & Server ----
FROM node:22-bookworm-slim AS builder

RUN apt-get update && apt-get install -y --no-install-recommends \
  build-essential \
  python3 \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /opt/app

COPY package.json package-lock.json ./
RUN npm install --no-audit --no-fund

COPY . .

ENV NODE_ENV=production
ENV NODE_OPTIONS="--max-old-space-size=1536"
# Build-time placeholders only so `strapi build` compiles the admin bundle without baking real secrets
RUN APP_KEYS="build-key-1,build-key-2" \
  API_TOKEN_SALT="build-api-token-salt" \
  ADMIN_JWT_SECRET="build-admin-jwt-secret" \
  TRANSFER_TOKEN_SALT="build-transfer-token-salt" \
  JWT_SECRET="build-jwt-secret" \
  ENCRYPTION_KEY="build-encryption-key" \
  DATABASE_CLIENT=sqlite \
  npm run build

# ---- Stage 2: Production Runner ----
FROM node:22-bookworm-slim AS runner

WORKDIR /opt/app
ENV NODE_ENV=production
ENV NODE_OPTIONS="--max-old-space-size=512"

COPY --from=builder --chown=node:node /opt/app/package.json ./package.json
COPY --from=builder --chown=node:node /opt/app/package-lock.json ./package-lock.json
COPY --from=builder --chown=node:node /opt/app/node_modules ./node_modules
COPY --from=builder --chown=node:node /opt/app/config ./config
COPY --from=builder --chown=node:node /opt/app/src ./src
COPY --from=builder --chown=node:node /opt/app/dist ./dist
COPY --from=builder --chown=node:node /opt/app/public ./public
COPY --from=builder --chown=node:node /opt/app/tsconfig.json ./tsconfig.json
COPY --from=builder --chown=node:node /opt/app/types ./types
COPY --from=builder --chown=node:node /opt/app/favicon.png ./favicon.png

RUN mkdir -p /opt/app/public/uploads /opt/app/.tmp /opt/app/database/migrations && chown -R node:node /opt/app

USER node

EXPOSE 1337

HEALTHCHECK --interval=30s --timeout=5s --start-period=45s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:1337/_health').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["npm", "run", "start"]
