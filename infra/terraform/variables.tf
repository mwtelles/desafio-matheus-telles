variable "region" {
  type = string
}

variable "name" {
  type    = string
  default = "desafio-bankme"
}

variable "environment" {
  type    = string
  default = "prod"
}

variable "tags" {
  type    = map(string)
  default = {}
}

variable "certificate_arn" {
  type    = string
  default = ""
}

variable "github_repo" {
  type = string
}

variable "github_oidc_role_name" {
  type    = string
  default = "github-actions-oidc"
}

variable "ecr_repo_api" {
  type    = string
  default = "bankme-api"
}

variable "ecr_repo_web" {
  type    = string
  default = "bankme-web"
}

variable "api_cpu" {
  type    = number
  default = 512
}

variable "api_memory" {
  type    = number
  default = 1024
}

variable "web_cpu" {
  type    = number
  default = 256
}

variable "web_memory" {
  type    = number
  default = 512
}

variable "api_desired_count" {
  type    = number
  default = 1
}

variable "web_desired_count" {
  type    = number
  default = 1
}

variable "create_redis" {
  type    = bool
  default = true
}

variable "redis_node_type" {
  type    = string
  default = "cache.t4g.micro"
}

variable "jwt_secret_value" {
  type      = string
  sensitive = true
}

variable "mail_host_value" {
  type    = string
  default = ""
}

variable "mail_port_value" {
  type    = number
  default = 587
}

variable "mail_from_value" {
  type    = string
  default = "no-reply@bankme.local"
}

variable "vite_api_url" {
  type    = string
  default = ""
}

variable "api_image_tag" {
  type = string
}

variable "web_image_tag" {
  type = string
}
