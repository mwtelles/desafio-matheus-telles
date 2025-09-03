# syntax=docker/dockerfile:1

ARG NODE_IMAGE=node:20-alpine
ARG NGINX_IMAGE=nginx:alpine

FROM ${NODE_IMAGE} AS base
WORKDIR /repo
RUN corepack enable && corepack prepare pnpm@9.7.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
RUN pnpm install -r --frozen-lockfile --filter ./apps/web...

FROM base AS dev
WORKDIR /repo
COPY . .
WORKDIR /repo/apps/web
EXPOSE 8080
CMD ["pnpm","dev","--host","0.0.0.0","--port","8080","--strictPort"]

FROM base AS build
WORKDIR /repo
COPY . .
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
RUN pnpm -C apps/web build

FROM ${NGINX_IMAGE} AS prod
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/web/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx","-g","daemon off;"]
