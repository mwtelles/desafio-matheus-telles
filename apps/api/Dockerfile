# syntax=docker/dockerfile:1

ARG NODE_BASE=node:20-bookworm-slim

FROM ${NODE_BASE} AS builder
WORKDIR /repo
RUN corepack enable && corepack prepare pnpm@9.7.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/api/prisma apps/api/prisma
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm -C apps/api prisma:generate
RUN pnpm -C apps/api build

FROM ${NODE_BASE} AS runtime
WORKDIR /repo
RUN corepack enable && corepack prepare pnpm@9.7.0 --activate
ENV NODE_ENV=production
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
COPY --from=builder /repo /repo

EXPOSE 5029
CMD ["sh","-lc","mkdir -p apps/api/prisma/data && pnpm -C apps/api exec prisma migrate deploy && pnpm -C apps/api prisma:seed || true && node apps/api/dist/src/main.js"]
