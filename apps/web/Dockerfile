FROM node:20-alpine
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.7.0 --activate

COPY package.json ./
RUN pnpm install || pnpm install --no-frozen-lockfile

COPY . .

EXPOSE 8080
CMD ["pnpm","dev","--host","0.0.0.0"]
