# Desafio Bankme — Monorepo

> API (NestJS + Prisma + SQLite) • Web (Vite + React) • Docker (API/Web/Redis/Mailhog) • Testes (unit + e2e) • Auth JWT (60s) • Permissões por escopo

## Índice

* [Arquitetura e pastas](#arquitetura-e-pastas)
* [Requisitos](#requisitos)
* [Variáveis de ambiente](#variáveis-de-ambiente)
* [Como rodar (Docker)](#como-rodar-docker)
* [Como rodar (local)](#como-rodar-local)
* [Testes](#testes)
* [Swagger / Autenticação](#swagger--autenticação)
* [Recursos da API](#recursos-da-api)
* [Validações e formato de erros](#validações-e-formato-de-erros)
* [Front-end (estado atual)](#front-end-estado-atual)
* [Checklist dos níveis](#checklist-dos-níveis)
* [Scripts úteis](#scripts-úteis)
* [Notas técnicas e decisões](#notas-técnicas-e-decisões)


## Arquitetura e pastas

```
apps/
api/                  # NestJS + Prisma (monólito simples)
src/
prisma/
data/               # banco SQLite (persistido via volume)
Dockerfile
web/                  # Vite + React
src/
Dockerfile
infra/
docker/
docker-compose.yml  # orquestração local (api, web, redis, mailhog)
.github/
assets/
````
## Requisitos

* Node.js **20+**
* **PNPM 9**
* Docker e Docker Compose

## Variáveis de ambiente

### API (`apps/api/.env` no modo local)

```dotenv
PORT=5029
JWT_SECRET=dev-secret
DATABASE_URL=file:./data/dev.db
````

### Web (`apps/web/.env` no modo local)

```dotenv
VITE_API_URL=http://localhost:5029
```

### Docker (via `docker-compose.yml`)

* `JWT_SECRET`, `DATABASE_URL` são passados para o container.
* Usuário admin inicial pode ser criado no start via:

```dotenv
ADMIN_LOGIN=aprovame
ADMIN_PASSWORD=aprovame
ADMIN_SCOPES=assignor:read,assignor:write,payable:read,payable:write,users:read,users:write
```
 
## Como rodar (Docker)

```bash
pnpm compose:up
```

Acessos:

* API: [http://localhost:5029](http://localhost:5029)  (Swagger em **/docs**)
* Web: [http://localhost:8080](http://localhost:8080)
* Redis: `localhost:6379`
* Mailhog: [http://localhost:8025](http://localhost:8025)

Notas:

* O container da API aplica `prisma migrate deploy` no start.
* Se variáveis `ADMIN_*` forem definidas, cria/atualiza um usuário admin.
* O SQLite persiste no volume `api_data:/app/apps/api/data`.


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
* `JWT_SECRET` é injetado nos testes automaticamente.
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

2. No Swagger, clique em **Authorize**, selecione **BearerAuth** e cole somente o token.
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

* `POST /integrations/payable/with-assignor`
  *(escopos: `assignor:write`, `payable:write`)*


## Validações e formato de erros

* Campos com UUIDs, tamanhos máximos, unicidade (`assignor.document`, `assignor.email`).
* `POST /integrations/payable` exige `assignorId` válido.
* Erros seguem formato:

```json
{
  "errors": [
    { "field": "assignor.email", "code": "isEmail", "message": "email must be an email" }
  ]
}
```

* `401` token inválido/expirado, `403` escopo insuficiente.


## Front-end (estado atual)

* **Nível 1/2**: cadastro de pagável validado (Zod) e envio para API.
* Configurável via `VITE_API_URL`.
* Próximos níveis: listagem, edição, exclusão, autenticação no front.

## Checklist dos níveis

### Back-end

* [x] **Nível 1 – Validação**
* [x] **Nível 2 – Persistência**
* [x] **Nível 3 – Testes**
* [x] **Nível 4 – Autenticação**
* [x] **Nível 5 – Permissões**
* [x] **Nível 6 – Infra & Doc**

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
```
