resource "aws_ssm_parameter" "jwt_secret" {
  name        = "/${local.name}/${local.environment}/JWT_SECRET"
  type        = "SecureString"
  value       = var.jwt_secret_value
  description = "JWT secret"
  tags        = local.tags
}

resource "aws_ssm_parameter" "mail_host" {
  name        = "/${local.name}/${local.environment}/MAIL_HOST"
  type        = "String"
  value       = var.mail_host_value
  description = "SMTP host"
  tags        = local.tags
}
