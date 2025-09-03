locals {
  name        = var.name
  environment = var.environment
  tags = merge(var.tags, {
    Project     = local.name
    Environment = local.environment
    ManagedBy   = "terraform"
  })
}
