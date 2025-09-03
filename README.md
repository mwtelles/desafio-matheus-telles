# Desafio Bankme — Monorepo

> API (NestJS + Prisma + SQLite) • Web (Vite + React) • Docker (API/Web/Redis/Mailhog) • Testes (unit + e2e) • Auth JWT (60s) • Permissões por escopo • **Batch assíncrono (BullMQ)** • **Retentativas + DLQ + Notificação por e-mail**

## Índice

- [Arquitetura e pastas](#arquitetura-e-pastas)
- [Requisitos](#requisitos)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Como rodar (Docker)](#como-rodar-docker)
- [Como rodar (local)](#como-rodar-local)
- [Testes](#testes)
- [Swagger / Autenticação](#swagger--autenticação)
- [Recursos da API](#recursos-da-api)
  - [Autenticação](#autenticação)
  - [Usuários](#usuários)
  - [Cedentes (Assignor)](#cedentes-assignor)
  - [Recebíveis (Payable)](#recebíveis-payable)
  - [Criação integrada](#criação-integrada)
  - [Batch (Nível 7/8)](#batch-nível-78)
- [Validações e formato de erros](#validações-e-formato-de-erros)
- [Front-end (estado atual)](#front-end-estado-atual)
- [Checklist dos níveis](#checklist-dos-níveis)
- [Scripts úteis](#scripts-úteis)
- [Notas técnicas e decisões](#notas-técnicas-e-decisões)

## Arquitetura e pastas

```
apps/
api/                  # NestJS + Prisma
src/
prisma/
data/               # banco SQLite (dev local)
Dockerfile
web/                  # Vite + React
src/
Dockerfile
infra/
docker/
docker-compose.yml  # orquestração local (api, web, redis, mailhog)
.github/
assets/
```

## Requisitos

- Node.js **20+**
- **PNPM 9**
- Docker e Docker Compose

## Variáveis de ambiente

### API (`apps/api/.env`, ambiente local)

```dotenv
PORT=5029
JWT_SECRET=dev-secret
DATABASE_URL=file:./data/dev.db
MAIL_HOST=localhost
MAIL_PORT=1025
MAIL_FROM=no-reply@bankme.local
REDIS_HOST=localhost
REDIS_PORT=6379
# Nível 8 (retentativas)
BATCH_MAX_ATTEMPTS=3
BATCH_BACKOFF_MS=2000
````

### Web (`apps/web/.env`, ambiente local)

```dotenv
VITE_API_URL=http://localhost:5029
```

### Docker (`infra/docker/docker-compose.yml`)

* `JWT_SECRET`, `DATABASE_URL`, `MAIL_*`, `REDIS_*`, `BATCH_*` são passados ao container.
* Usuário admin inicial (seed no start) via:

```dotenv
ADMIN_LOGIN=aprovame
ADMIN_PASSWORD=aprovame
ADMIN_SCOPES=assignor:read,assignor:write,payable:read,payable:write,users:read,users:write
```

> **Observação (SQLite no Docker):** no compose, o volume mapeia o caminho do banco no container e `DATABASE_URL` usa caminho **absoluto**. Exemplo usado:
>
> * Volume: `api_data:/app/apps/api/prisma/data`
> * `DATABASE_URL=file:/app/apps/api/prisma/data/dev.db`


## Como rodar (Docker)

```bash
pnpm compose:up
```

Acessos:

* API: [http://localhost:5029](http://localhost:5029)  (Swagger em **/docs**)
* Web: [http://localhost:8080](http://localhost:8080)
* Mailhog: [http://localhost:8025](http://localhost:8025)  (captura os e-mails de notificação)
* Redis: `localhost:6379`

Notas:

* A API roda `prisma migrate deploy` e `seed` no start (quando configurado).
* O SQLite persiste no volume `api_data` (mapeado para `/app/apps/api/prisma/data` no container).
* Redis e Mailhog sobem juntos para suportar **batch** e **e-mail**.

### Dicas de inspeção

Entrar no container e ver o arquivo do banco:

```bash
docker exec -it desafio-bankme-api-1 sh
ls -la /app/apps/api/prisma/data
```

Checar filas (BullMQ) rapidamente:

```bash
docker exec -it desafio-bankme-redis-1 redis-cli
KEYS bull:*
```

Ver e-mails de batch: abra [http://localhost:8025](http://localhost:8025)

## Como rodar (local)

API:

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed   # opcional: cria usuário aprovame/aprovame
pnpm -C apps/api start:dev
```

Web:

```bash
pnpm -C apps/web dev
```

Acessos:

* API: [http://localhost:5029](http://localhost:5029) (Swagger em **/docs**)
* Web: [http://localhost:8080](http://localhost:8080)

## Testes

Unitários:

```bash
pnpm -C apps/api test
```

E2E:

```bash
pnpm -C apps/api test:e2e
```

Observações:

* E2E usa `DATABASE_URL=file:./test.db`.
* `JWT_SECRET` é injetado nos testes.
* O token é obtido via `/integrations/auth`.

## Swagger / Autenticação

1. `POST /integrations/auth` com:

```json
{ "login": "aprovame", "password": "aprovame" }
```

Resposta:

```json
{ "access_token": "<jwt>", "expiresIn": 60 }
```

2. No Swagger, clique em **Authorize**, selecione **BearerAuth** e cole o token.
3. Todas as rotas (exceto `/integrations/auth`) exigem **JWT válido** + **escopos**.

## Recursos da API

### Autenticação

* `POST /integrations/auth`

### Usuários

* `POST /integrations/users` *(escopo: `users:write`)*
* `GET /integrations/users/{login}` *(escopo: `users:read`)*

### Cedentes (Assignor)

* `POST /integrations/assignor` *(escopo: `assignor:write`)*
* `GET /integrations/assignor/{id}` *(escopo: `assignor:read`)*
* `PUT /integrations/assignor/{id}` *(escopo: `assignor:write`)*
* `DELETE /integrations/assignor/{id}` *(escopo: `assignor:write`)*

### Recebíveis (Payable)

* `POST /integrations/payable` *(escopo: `payable:write`)*
* `GET /integrations/payable/{id}` *(escopo: `payable:read`)*
* `PUT /integrations/payable/{id}` *(escopo: `payable:write`)*
* `DELETE /integrations/payable/{id}` *(escopo: `payable:write`)*

### Criação integrada

* `POST /integrations/payable/with-assignor` *(escopos: `assignor:write`, `payable:write`)*

### Batch (Nível 7/8)

**Enfileirar lote**

* `POST /integrations/payable/batch` *(escopos: `assignor:write`, `payable:write`)*

Payload (máx. **10.000** itens):

```json
{
  "notifyEmail": "ops@bankme.local",
  "items": [
    {
      "notifyEmail": "user1@example.com",
      "assignor": {
        "id": "7b6b1a24-7b9f-4f1c-91b1-9b6c3f7c5d10",
        "document": "12345678901",
        "email": "cedente@example.com",
        "phone": "+5511999999999",
        "name": "Empresa XYZ Ltda"
      },
      "payable": {
        "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
        "value": 123.45,
        "emissionDate": "2025-09-02T00:33:41.202Z"
      }
    }
  ]
}
```

Resposta:

```json
{ "jobId": "123" }
```

**Status do job**

* `GET /integrations/payable/batch/:jobId/status` *(escopos: `assignor:read`, `payable:read`)*

Exemplo de resposta:

```json
{
  "id": "123",
  "state": "completed",
  "progress": 100,
  "returnvalue": { "okCount": 1, "failCount": 0, "dlqCount": 0, "attemptsPerItem": [1] },
  "failedReason": null,
  "attemptsMade": 0,
  "finishedOn": 1725300000000,
  "processedOn": 1725299999000
}
```

**DLQ (dead-letter queue)**

* `GET /integrations/payable/batch/dlq?limit=50` *(escopos: `assignor:read`, `payable:read`)*

Retorna itens que estouraram o número de retentativas e foram movidos para a fila `payable-batch-dlq`.

**Comportamento de retentativas (Nível 8)**

* Retentativas por item com **backoff exponencial** configurável:

  * `BATCH_MAX_ATTEMPTS` (padrão: 3)
  * `BATCH_BACKOFF_MS` (padrão: 2000ms)
* Ao final do job, um **e-mail de resumo** é enviado para `notifyEmail` do lote (via Mailhog no ambiente local).
* Cada item pode ter `notifyEmail` próprio, mas o resumo final vai para o e-mail do lote.

## Validações e formato de erros

* Validação de UUIDs, tamanhos, unicidade (`assignor.document`, `assignor.email`).
* `POST /integrations/payable` exige `assignorId` válido.
* Formato de erro:

```json
{
  "errors": [
    { "field": "assignor.email", "code": "isEmail", "message": "email must be an email" }
  ]
}
```

* `401` token ausente/expirado/inválido, `403` escopo insuficiente.

## Front-end (estado atual)

* **Nível 1/2**: formulário de criação de pagável (Zod) integrado na API.
* Configurável via `VITE_API_URL`.
* Próximos níveis: listagem/edição/exclusão e autenticação no front.

## Checklist dos níveis

### Back-end

* [x] **Nível 1 – Validação**
* [x] **Nível 2 – Persistência**
* [x] **Nível 3 – Testes**
* [x] **Nível 4 – Autenticação**
* [x] **Nível 5 – Permissões**
* [x] **Nível 6 – Infra & Doc**
* [x] **Nível 7 – Lotes (BullMQ + Redis + Mailhog)**
* [x] **Nível 8 – Retentativas + DLQ + Status de job**

### Front-end

* [x] **Nível 1 – Cadastro**
* [x] **Nível 2 – Conectar na API**
* [ ] **Nível 3 – Listagem/Detalhes/Editar/Excluir**
* [ ] **Nível 4 – Autenticação (token + expiração)**
* [ ] **Nível 5 – Testes (Front)**

## Scripts úteis

API:

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm -C apps/api start:dev
pnpm -C apps/api build
pnpm -C apps/api test
pnpm -C apps/api test:e2e
```

Web:

```bash
pnpm -C apps/web dev
pnpm -C apps/web build
```

Infra:

```bash
pnpm compose:up
pnpm compose:down
pnpm compose:build:nocache
pnpm compose:restart
```