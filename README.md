# Desafio Bankme — Monorepo

> API (NestJS + Prisma + SQLite) • Web (Vite + React) • Docker (API/Web/Redis/Mailhog) • Testes (unit + e2e) • Auth JWT (60s) • Permissões por escopo • **Batch assíncrono (BullMQ)** • **Retentativas + DLQ + Notificação por e-mail** • **CD (ECS/ECR) via GitHub Actions** • **IaC (Terraform) — VPC, ALB, ECS, ECR, EFS, SSM, OIDC**
> **Front sem framework de UI:** componentes e estilos **feitos à mão** (toaster, tabela, badge de UUID etc.), sem Bootstrap/MUI/Tailwind e sem bibliotecas de componentes.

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
* [Front-end](#front-end)

  * [Tecnologias e decisão de não usar framework de UI](#tecnologias-e-decisão-de-não-usar-framework-de-ui)
  * [Páginas e fluxos implementados](#páginas-e-fluxos-implementados)
  * [Componentes feitos à mão](#componentes-feitos-à-mão)
  * [Acessibilidade](#acessibilidade)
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

Unitários (API):

```bash
pnpm -C apps/api test
```

E2E (API):

```bash
pnpm -C apps/api test:e2e
```

Front (unit/integration com Vitest + Testing Library):

```bash
pnpm -C apps/web test
# ou:
pnpm -C apps/web test:watch
```

Observações:

* E2E usa `DATABASE_URL=file:./test.db`.
* `JWT_SECRET` é injetado nos testes.
* No front, testamos comportamento e acessibilidade dos componentes (foco, ARIA, roles).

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
      "assignor": {
        "id": "uuid",
        "document": "12345678901",
        "email": "cedente@example.com",
        "phone": "+5511999999999",
        "name": "Empresa XYZ Ltda"
      },
      "payable": {
        "id": "uuid",
        "value": 123.45,
        "emissionDate": "2025-09-02T00:33:41.202Z"
      }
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

## Front-end

### Tecnologias e decisão de não usar framework de UI

* **Vite + React**.
* **Sem framework de UI** (sem Bootstrap, MUI, Tailwind, Chakra, etc.).
  **Todos os componentes e estilos foram feitos à mão**, com CSS-in-JS no escopo do projeto e utilitários leves.
* Testes: **Vitest + @testing-library/react + user-event**.

### Páginas e fluxos implementados

* **Login**: autentica via `POST /integrations/auth`, guarda o token e usa em `Authorization: Bearer`.

  * **Tratamento de expiração (60s)**: interceptação de 401 → feedback de sessão expirada e redirecionamento ao login.
* **Recebíveis (Payables)**:

  * **Listar** com paginação, ordenação por colunas e “Linhas por página”.
  * **Ver detalhes** (carrega por ID).
  * **Criar / Editar** (validação, estados de loading/erro).
  * **Excluir** com confirmação.
* **Feedbacks** de sucesso/erro via Toaster.

### Componentes feitos à mão

* **Table**: ordenável, com **skeleton**, **estado vazio**, **paginações**, alinhamento por coluna, navegação por teclado/ARIA.
* **Toaster**: ícones por tipo (success/error/info/warning), fechamento por clique e botão, **progress** opcional por duração.
* **UUIDBadge**: exibe valor, botão **Copiar** com fallback de status **Copiado** e opção **Gerar novo** (callback externo).
* Inputs, botões e helpers foram ajustados pontualmente para acessibilidade e consistência visual.

### Acessibilidade

* Uso de `role`, `aria-label`, `aria-sort`, `aria-hidden` coerentes.
* Componentes interativos com foco e área de clique adequada.
* Testes cobrem renderização, estados e interações com leitores (`getByRole`, `getByText`, etc.).

## Deploy (Nível 9/10 — Cloud • ECS/ECR • IaC Terraform)

Este repo inclui **CD** para AWS **ECS** com imagens no **ECR**, e **IaC com Terraform** para provisionar VPC, ALB, ECS, ECR, EFS, SSM e OIDC (GitHub Actions).

### Fluxo do pipeline

Workflow: `.github/workflows/cd-ecs.yml` (push na **main**)

1. **Build & push** da imagem **API** (`apps/api/Dockerfile`) no ECR com tags `:${{ github.sha }}` e `:latest`.
2. **Build & push** da imagem **Web** (`apps/web/Dockerfile`, target `prod`) no ECR com `build-arg VITE_API_URL`.
3. **Terraform Apply**: atualiza as **task definitions** com as tags das imagens (`TF_VAR_api_image_tag` e `TF_VAR_web_image_tag`) e força o deploy.

> Os templates `infra/ecs/taskdef-*.json` foram substituídos por task definitions gerenciadas no **Terraform**.

### Secrets esperadas (CD)

Configure em **Settings → Secrets and variables → Actions**:

* `AWS_REGION`
* `AWS_ACCOUNT_ID`
* `AWS_ROLE_TO_ASSUME` *(ARN da Role OIDC criada pelo Terraform)*
* `ECR_REPO_API` *(ex.: `bankme-api`)*
* `ECR_REPO_WEB` *(ex.: `bankme-web`)*
* `VITE_API_URL` *(ex.: `http://<alb_dns_name>/api`)*

### Infra as Code (Terraform)

Pasta: `infra/terraform/`
Principais recursos: **VPC**, **Subnets públicas/privadas + NAT**, **ALB**, **ECS Fargate (API/Web)**, **ECR**, **EFS** (persistência SQLite), **SSM** (secrets), **ElastiCache/Redis opcional**, **IAM OIDC** (GitHub Actions).

Validação local (sem tocar cloud):

```bash
pnpm tf:init:local && pnpm tf:fmt && pnpm tf:validate
```

Provisionamento completo:

```bash
pnpm tf:init
pnpm tf:apply
```

Atualizar task defs com a tag do commit:

```bash
pnpm tf:apply:images
```

### Bootstrap único da AWS

1. Criar OIDC/Role e repositórios ECR:

```bash
pnpm tf:init
pnpm tf:apply:bootstrap
```

2. (Opcional) Criar toda a infra:

```bash
pnpm tf:apply
```

3. Com os **outputs**, preencha os secrets do CD e faça um push na `main`.

### Notas de produção

* **EFS** armazena o SQLite em `/desafio-bankme/api` (Access Point UID/GID `1000`).
* **ALB** roteia `/api*` para a API e demais paths para a Web.
* **HTTPS**: adicionar `certificate_arn` para listener 443 e configurar Route53.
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
* [x] **Nível 3 – Listagem/Detalhes/Editar/Excluir**
* [x] **Nível 4 – Autenticação (token + expiração)**
* [x] **Nível 5 – Testes (Front)**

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
pnpm -C apps/web test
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