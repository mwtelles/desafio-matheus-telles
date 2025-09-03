resource "aws_ecs_cluster" "this" {
  name = "${local.name}-cluster"
  tags = local.tags
}

resource "aws_ecs_task_definition" "api" {
  family                   = "${local.name}-api"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.api_cpu
  memory                   = var.api_memory
  execution_role_arn       = aws_iam_role.ecs_task_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  volume {
    name = "api-data"
    efs_volume_configuration {
      file_system_id     = aws_efs_file_system.api.id
      transit_encryption = "ENABLED"
      authorization_config {
        access_point_id = aws_efs_access_point.api.id
        iam             = "DISABLED"
      }
    }
  }

  container_definitions = jsonencode([
    {
      name         = "api",
      image        = "${aws_ecr_repository.api.repository_url}:${var.api_image_tag}",
      essential    = true,
      portMappings = [{ containerPort = 5029, protocol = "tcp" }],
      environment = concat(
        [
          { name = "PORT", value = "5029" },
          { name = "NODE_ENV", value = "production" },
          { name = "DATABASE_URL", value = "file:/app/apps/api/prisma/data/dev.db" },
          { name = "MAIL_PORT", value = tostring(var.mail_port_value) },
          { name = "MAIL_FROM", value = var.mail_from_value },
          { name = "REDIS_PORT", value = "6379" },
          { name = "BATCH_MAX_ATTEMPTS", value = "3" },
          { name = "BATCH_BACKOFF_MS", value = "2000" }
        ],
        var.create_redis ? [{ name = "REDIS_HOST", value = aws_elasticache_replication_group.redis[0].primary_endpoint_address }] : [],
        var.mail_host_value != "" ? [{ name = "MAIL_HOST", value = var.mail_host_value }] : []
      ),
      secrets = [
        { name = "JWT_SECRET", valueFrom = aws_ssm_parameter.jwt_secret.arn }
      ],
      mountPoints = [
        { sourceVolume = "api-data", containerPath = "/app/apps/api/prisma/data", readOnly = false }
      ],
      logConfiguration = {
        logDriver = "awslogs",
        options = {
          awslogs-group         = aws_cloudwatch_log_group.api.name,
          awslogs-region        = var.region,
          awslogs-stream-prefix = "ecs"
        }
      },
      healthCheck = {
        command     = ["CMD-SHELL", "curl -fsS http://localhost:5029/healthz || exit 1"],
        interval    = 15,
        timeout     = 5,
        retries     = 3,
        startPeriod = 10
      }
    }
  ])

  tags = local.tags
}

resource "aws_ecs_service" "api" {
  name             = "${local.name}-api-svc"
  cluster          = aws_ecs_cluster.this.id
  task_definition  = aws_ecs_task_definition.api.arn
  desired_count    = var.api_desired_count
  launch_type      = "FARGATE"
  platform_version = "1.4.0"

  network_configuration {
    subnets          = [aws_subnet.private_a.id, aws_subnet.private_b.id]
    security_groups  = [aws_security_group.ecs_tasks.id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.api.arn
    container_name   = "api"
    container_port   = 5029
  }

  tags       = local.tags
  depends_on = [aws_lb_listener.http]
}

resource "aws_ecs_task_definition" "web" {
  family                   = "${local.name}-web"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.web_cpu
  memory                   = var.web_memory
  execution_role_arn       = aws_iam_role.ecs_task_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([
    {
      name         = "web",
      image        = "${aws_ecr_repository.web.repository_url}:${var.web_image_tag}",
      essential    = true,
      portMappings = [{ containerPort = 80, protocol = "tcp" }],
      environment  = [],
      logConfiguration = {
        logDriver = "awslogs",
        options = {
          awslogs-group         = aws_cloudwatch_log_group.web.name,
          awslogs-region        = var.region,
          awslogs-stream-prefix = "ecs"
        }
      },
      healthCheck = {
        command     = ["CMD-SHELL", "wget -qO- http://localhost/healthz || exit 1"],
        interval    = 15,
        timeout     = 5,
        retries     = 3,
        startPeriod = 10
      }
    }
  ])
  tags = local.tags
}

resource "aws_ecs_service" "web" {
  name            = "${local.name}-web-svc"
  cluster         = aws_ecs_cluster.this.id
  task_definition = aws_ecs_task_definition.web.arn
  desired_count   = var.web_desired_count
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = [aws_subnet.private_a.id, aws_subnet.private_b.id]
    security_groups  = [aws_security_group.ecs_tasks.id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.web.arn
    container_name   = "web"
    container_port   = 80
  }

  tags       = local.tags
  depends_on = [aws_lb_listener.http]
}
