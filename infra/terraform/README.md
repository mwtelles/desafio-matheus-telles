# IaC — Terraform (AWS)

Infraestrutura do desafio provisionada via Terraform: **VPC, Subnets, NAT, ALB, ECS Fargate (API/Web), ECR, EFS, SSM, OIDC (GitHub Actions)** e **Redis opcional (ElastiCache)**.

## Estrutura

```
infra/terraform/
  versions.tf
  main.tf
  variables.tf
  outputs.tf
  vpc.tf
  security_groups.tf
  ecr.tf
  iam.tf
  iam_github_oidc.tf
  cloudwatch.tf
  ssm.tf
  efs.tf
  redis.tf
  alb.tf
  ecs.tf
  terraform.tfvars.example
```

## Pré-requisitos

* Terraform **1.6+**
* AWS CLI configurado (se for aplicar localmente)
* Acesso AWS com permissão para criar: IAM, ECR, ECS, EC2 (VPC/SG/ALB), EFS, SSM, ElastiCache (opcional)

## Variáveis

Edite `terraform.tfvars` (copie do example) ou exporte como `TF_VAR_*`.

| Variável           | Tipo           | Exemplo                 | Obs.                |
| ------------------ | -------------- | ----------------------- | ------------------- |
| `region`           | string         | `sa-east-1`             | Região AWS          |
| `name`             | string         | `desafio-bankme`        | Prefixo de nomes    |
| `environment`      | string         | `prod`                  | Tag de ambiente     |
| `github_repo`      | string         | `org/repo`              | Para OIDC do GitHub |
| `ecr_repo_api`     | string         | `bankme-api`            | Nome do ECR API     |
| `ecr_repo_web`     | string         | `bankme-web`            | Nome do ECR Web     |
| `jwt_secret_value` | string (sens.) | `...`                   | Vai para SSM        |
| `mail_host_value`  | string         | `smtp.seu.provedor`     | SMTP                |
| `mail_port_value`  | number         | `587`                   | SMTP                |
| `mail_from_value`  | string         | `no-reply@bankme.local` | SMTP                |
| `create_redis`     | bool           | `true`                  | Cria ElastiCache    |
| `redis_node_type`  | string         | `cache.t4g.micro`       | Custo baixo         |
| `api_image_tag`    | string         | `latest`                | **CI sobrepõe**     |
| `web_image_tag`    | string         | `latest`                | **CI sobrepõe**     |
| `certificate_arn`  | string         | `arn:aws:acm:...`       | HTTPS opcional      |

## Comandos rápidos

> Todos rodam de dentro do repo: `-chdir=infra/terraform`.

Validação local (sem backend/sem AWS):

```bash
pnpm tf:init:local && pnpm tf:fmt && pnpm tf:validate
```

Provisionamento completo:

```bash
pnpm tf:init
pnpm tf:apply
```

Atualizar task defs com a tag do commit local:

```bash
pnpm tf:apply:images
```

Destruir:

```bash
pnpm tf:destroy
```

## Bootstrap único (antes do primeiro pipeline)

Cria **OIDC + Role do GitHub** e **ECR** (mínimo para o CD funcionar). Com credenciais válidas:

```bash
pnpm tf:init
pnpm tf:apply:bootstrap
```

> Se preferir, já crie tudo com `pnpm tf:apply`.

Depois, configure no GitHub (Settings → Secrets → Actions):

* `AWS_REGION`, `AWS_ACCOUNT_ID`
* `AWS_ROLE_TO_ASSUME` (output `github_actions_role_arn`)
* `ECR_REPO_API`, `ECR_REPO_WEB`
* `VITE_API_URL` (após criar ALB, use `http://<alb_dns_name>/api`)

## Backend remoto (opcional, recomendado)

Crie S3/Dynamo para state/lock:

```bash
aws s3 mb s3://tf-state-desafio-<ACCOUNT>-sa-east-1 --region sa-east-1
aws dynamodb create-table \
  --table-name tf-lock-desafio \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region sa-east-1
```

Arquivo `backend.tf`:

```hcl
terraform {
  backend "s3" {
    bucket         = "tf-state-desafio-<ACCOUNT>-sa-east-1"
    key            = "desafio-bankme/terraform.tfstate"
    region         = "sa-east-1"
    dynamodb_table = "tf-lock-desafio"
    encrypt        = true
  }
}
```

Reinicialize:

```bash
terraform -chdir=infra/terraform init -reconfigure
```

## Integração com o CD (GitHub Actions)

Workflow `.github/workflows/cd-ecs.yml`:

1. **Build & push** imagens no ECR (tags `latest` e `${{ github.sha }}`).
2. **Terraform Apply** com:

   * `TF_VAR_api_image_tag=${{ github.sha }}`
   * `TF_VAR_web_image_tag=${{ github.sha }}`

O Terraform atualiza as **task definitions** e o ECS realiza o **rolling deploy**.

### Secrets mínimas para o CD

* `AWS_REGION`, `AWS_ACCOUNT_ID`
* `AWS_ROLE_TO_ASSUME` (Role OIDC criada aqui)
* `ECR_REPO_API`, `ECR_REPO_WEB`
* `VITE_API_URL`

> Demais ARNs/nomes (cluster, services, roles, EFS, SSM) são geridos pelo Terraform.

## Outputs importantes

Após `apply`, anote:

* `alb_dns_name`
* `ecs_cluster_name`, `ecs_service_api`, `ecs_service_web`
* `ecs_task_execution_role_arn`, `ecs_task_role_arn`
* `ecr_repo_api_url`, `ecr_repo_web_url`
* `ssm_jwt_secret_arn`
* `efs_filesystem_id`
* `redis_endpoint` (se `create_redis=true`)
* `github_actions_role_arn`

## Multi-ambiente (opções)

### A) Workspaces

```bash
terraform -chdir=infra/terraform workspace new staging
terraform -chdir=infra/terraform workspace select staging
terraform -chdir=infra/terraform apply -var-file=staging.tfvars
```

### B) `-var-file`

Mantenha `staging.tfvars` e `prod.tfvars` e use `-var-file=...` no `plan/apply`.

> Para CD com matrix, passe `-var-file` conforme o ambiente e use backends de state distintos (ou workspaces).

## HTTPS e domínio

* Passe `certificate_arn` para habilitar listener 443 (ver `alb.tf`).
* Crie um **A/AAAA Alias** no Route53 apontando para o ALB (`alb_dns_name`).

## Redis (opcional)

* Com `create_redis=true`, um **Replication Group** é criado em Multi-AZ.
* Use o output `redis_endpoint` no app (o pipeline também pode definir `REDIS_HOST` se necessário).

## Notas de custo

* **NAT Gateway** tem custo fixo por AZ. Considere 1 NAT ou subnets públicas (trade-off de segurança/HA).
* ElastiCache e EFS também geram custo. Ajuste `desired_count`, tamanhos e `redis_node_type`.

## Segurança

* Use `TF_VAR_*` em secrets do CI ou SSM.
* OIDC GitHub restringe `sub` para `repo:${var.github_repo}:*`.
* Logs em CloudWatch (`/ecs/<name>/api`, `/ecs/<name>/web`).

## Troubleshooting

* **Provider/versões**: rode `terraform init -upgrade`.
* **Permissões IAM**: a credencial usada no bootstrap precisa de `iam:*`, `ecr:*`, `ecs:*`, `ec2:*`, `elasticloadbalancing:*`, `efs:*`, `ssm:*`, `elasticache:*` (se Redis).
* **Windows/PowerShell e TF\_VAR**:

  ```powershell
  $env:TF_VAR_api_image_tag = (git rev-parse HEAD)
  $env:TF_VAR_web_image_tag = (git rev-parse HEAD)
  terraform -chdir=infra/terraform apply
  ```
* **State remoto**: sempre `init -reconfigure` após criar o backend.
