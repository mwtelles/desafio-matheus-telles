# Desafio Bankme — Monorepo

> API (NestJS + Prisma + SQLite) • Web (Vite + React) • Docker (API/Web/Redis/Mailhog) • Testes (unit + e2e) • Auth JWT (60s) • Permissões por escopo • **Batch assíncrono (BullMQ)** • **Retentativas + DLQ + Notificação por e-mail** • **CD (ECS/ECR) via GitHub Actions** • **IaC (Terraform) — VPC, ALB, ECS, ECR, EFS, SSM, OIDC**

## Índice

* [Arquitetura e pastas](#arquitetura-e-pastas)
* [Requisitos](#requisitos)
* [Variáveis de ambiente](#variáveis-de-ambiente)
* [Como rodar (Docker)](#como-rodar-docker)
* [Como rodar (local)](#como-rodar-local)
* [Testes](#testes)
* [Swagger / Autenticação](#swagger--autenticação)
* [Recursos da API](#recursos-da-api)

  * [Autenticação](#autenticação)
  * [Usuários](#usuários)
  * [Cedentes (Assignor)](#cedentes-assignor)
  * [Recebíveis (Payable)](#recebíveis-payable)
  * [Criação integrada](#criação-integrada)
  * [Batch (Nível 7/8)](#batch-nível-78)
* [Validações e formato de erros](#validações-e-formato-de-erros)
* [Front-end (estado atual)](#front-end-estado-atual)
* [Deploy (Nível 9/10 — Cloud • ECS/ECR • IaC Terraform)](#deploy-nível-910--cloud--ecsecr--iac-terraform)

  * [Fluxo do pipeline](#fluxo-do-pipeline)
  * [Secrets esperadas (CD)](#secrets-esperadas-cd)
  * [Infra as Code (Terraform)](#infra-as-code-terraform)
  * [Bootstrap único da AWS](#bootstrap-único-da-aws)
  * [Notas de produção](#notas-de-produção)
* [Checklist dos níveis](#checklist-dos-níveis)
* [Scripts úteis](#scripts-úteis)
* [Notas técnicas e decisões](#notas-técnicas-e-decisões)

## Arquitetura e pastas

```
apps/
  api/                     # NestJS + Prisma
    src/
    prisma/
    data/                  # SQLite (dev local)
    Dockerfile
  web/                     # Vite + React
    src/
    Dockerfile

infra/
  docker/
    docker-compose.yml     # orquestração local (api, web, redis, mailhog)
  terraform/               # IaC (VPC, ALB, ECS, ECR, EFS, SSM, OIDC)
    *.tf
.github/
  workflows/
    cd-ecs.yml             # CD: build & push + terraform apply
assets/
```

## Requisitos

* Node.js **20+**
* **PNPM 9**
* Docker e Docker Compose
* (Para IaC) Terraform **1.6+**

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
```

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

> **Observação (SQLite no Docker):** o volume mapeia `/app/apps/api/prisma/data` e `DATABASE_URL=file:/app/apps/api/prisma/data/dev.db`.

## Como rodar (Docker)

```bash
pnpm compose:up
```

Acessos:

* API: [http://localhost:5029](http://localhost:5029) (Swagger em **/docs**)
* Web: [http://localhost:8080](http://localhost:8080)
* Mailhog: [http://localhost:8025](http://localhost:8025)
* Redis: `localhost:6379`

### Dicas de inspeção

Entrar no container e ver o banco:

```bash
docker exec -it desafio-bankme-api-1 sh
ls -la /app/apps/api/prisma/data
```

Chaves das filas:

```bash
docker exec -it desafio-bankme-redis-1 redis-cli
KEYS bull:*
```

## Como rodar (local)

API:

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed   # opcional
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

## Swagger / Autenticação

1. `POST /integrations/auth`:

```json
{ "login": "aprovame", "password": "aprovame" }
```

Resposta:

```json
{ "access_token": "<jwt>", "expiresIn": 60 }
```

2. Em **Authorize** (Swagger), selecione **BearerAuth** e cole o token.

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

Payload (máx. **10.000**):

```json
{
  "notifyEmail": "ops@bankme.local",
  "items": [
    {
      "notifyEmail": "user1@example.com",
      "assignor": { "id": "uuid", "document": "12345678901", "email": "cedente@example.com", "phone": "+5511999999999", "name": "Empresa XYZ Ltda" },
      "payable": { "id": "uuid", "value": 123.45, "emissionDate": "2025-09-02T00:33:41.202Z" }
    }
  ]
}
```

**Status do job**

* `GET /integrations/payable/batch/:jobId/status`

**DLQ**

* `GET /integrations/payable/batch/dlq?limit=50`

**Retentativas (Nível 8)**

* Backoff exponencial com jitter via `BATCH_MAX_ATTEMPTS` e `BATCH_BACKOFF_MS`.

## Validações e formato de erros

Erro padrão:

```json
{
  "errors": [
    { "field": "assignor.email", "code": "isEmail", "message": "email must be an email" }
  ]
}
```

## Front-end (estado atual)

* Nível 1/2: criação de pagável (Zod) integrado na API.
* `VITE_API_URL` define a API.

## Deploy (Nível 9/10 — Cloud • ECS/ECR • IaC Terraform)

Este repo inclui **CD** para AWS **ECS** com imagens no **ECR**, e **IaC com Terraform** para provisionar VPC, ALB, ECS, ECR, EFS, SSM e OIDC (GitHub Actions).

### Fluxo do pipeline

Workflow: `.github/workflows/cd-ecs.yml`
Dispara em `push` no branch **main**.

1. **Build & push** da imagem **API** (`apps/api/Dockerfile`) no ECR com tags `:${{ github.sha }}` e `:latest`.
2. **Build & push** da imagem **Web** (`apps/web/Dockerfile`, target `prod`) no ECR com `build-arg VITE_API_URL`.
3. **Terraform Apply**: atualiza as **task definitions** com as tags das imagens (`TF_VAR_api_image_tag` e `TF_VAR_web_image_tag`) e força o deploy dos serviços ECS.

> Obs.: Os templates `infra/ecs/taskdef-*.json` foram **substituídos** por task definitions gerenciadas no **Terraform**.

### Secrets esperadas (CD)

Configure em **Settings → Secrets and variables → Actions**:

* `AWS_REGION`
* `AWS_ACCOUNT_ID`
* `AWS_ROLE_TO_ASSUME` *(ARN da Role OIDC criada pelo Terraform)*
* `ECR_REPO_API` *(nome, ex.: `bankme-api`)*
* `ECR_REPO_WEB` *(nome, ex.: `bankme-web`)*
* `VITE_API_URL` *(ex.: `http://<alb_dns_name>/api` quando a infra estiver criada)*

> Outros valores (cluster, serviços, roles, EFS, SSM etc.) são **geridos pelo Terraform**.

### Infra as Code (Terraform)

Pasta: `infra/terraform/`
Principais recursos: **VPC**, **Subnets públicas/privadas + NAT**, **ALB**, **ECS Fargate (API/Web)**, **ECR**, **EFS** (persistência SQLite), **SSM** (secrets), **ElastiCache/Redis opcional**, **IAM OIDC** (GitHub Actions).

Validação local (sem tocar cloud):

```bash
pnpm tf:init:local && pnpm tf:fmt && pnpm tf:validate
```

Provisionamento completo (quando conectado à AWS):

```bash
pnpm tf:init
pnpm tf:apply
```

Atualizar task defs com a tag do commit localmente:

```bash
pnpm tf:apply:images   # usa git rev-parse HEAD nas vars api_image_tag/web_image_tag
```

### Bootstrap único da AWS

Antes do primeiro pipeline “valendo”, rode **uma vez** (local/CloudShell):

1. Criar OIDC/Role do GitHub e repositórios ECR (mínimo):

```bash
pnpm tf:init
pnpm tf:apply:bootstrap
```

2. (Opcional) Criar **toda a infra**:

```bash
pnpm tf:apply
```

3. Com os **outputs** do Terraform, preencha os secrets do CD (acima) e faça um push na `main`.

### Notas de produção

* **EFS** armazena o SQLite em `/desafio-bankme/api` (Access Point UID/GID `1000`).
* **ALB** roteia `/api*` para a API e demais paths para a Web.
* **HTTPS**: adicionar `certificate_arn` no Terraform para listener 443 e configurar Route53.
* **Custos**: NAT Gateways geram custo fixo; ajuste para ambientes de dev.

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
* [x] **Nível 9 – Cloud (pipeline ECS/ECR via GitHub Actions)**
* [x] **Nível 10 – IaC (Terraform: VPC, ALB, ECS, ECR, EFS, SSM, OIDC)**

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

Docker/Infra local:

```bash
pnpm compose:up
pnpm compose:down
pnpm compose:build:nocache
pnpm compose:restart
```

Terraform:

```bash
pnpm tf:init
pnpm tf:init:local
pnpm tf:fmt
pnpm tf:validate
pnpm tf:plan
pnpm tf:apply
pnpm tf:destroy
pnpm tf:apply:bootstrap
pnpm tf:apply:images
```