FROM node:22-alpine AS deps
WORKDIR /workspace
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/account-service/package.json apps/account-service/package.json
COPY apps/admin-centre/package.json apps/admin-centre/package.json
COPY packages/ui/package.json packages/ui/package.json
RUN pnpm install --frozen-lockfile

FROM deps AS builder
COPY . .
RUN NEXT_TELEMETRY_DISABLED=1 \
    BETTER_AUTH_URL=http://localhost:3000 \
    BETTER_AUTH_SECRET=build-only-secret-do-not-use-at-runtime \
    BETTER_AUTH_RESOURCE=http://localhost:3000 \
    DATABASE_URL=postgres://app:app@localhost:5432/app \
    pnpm --filter @account-system/account-service build

FROM node:22-alpine AS runner
WORKDIR /workspace
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs
COPY --from=builder /workspace/apps/account-service/.next/standalone ./
COPY --from=builder /workspace/apps/account-service/.next/static ./apps/account-service/.next/static
COPY --from=builder /workspace/apps/account-service/public ./apps/account-service/public
USER nextjs
EXPOSE 3000
CMD ["node", "apps/account-service/server.js"]
