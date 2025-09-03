resource "aws_efs_file_system" "api" {
  encrypted = true
  tags      = merge(local.tags, { Name = "${local.name}-efs" })
}

resource "aws_efs_mount_target" "a" {
  file_system_id  = aws_efs_file_system.api.id
  subnet_id       = aws_subnet.private_a.id
  security_groups = [aws_security_group.efs.id]
}

resource "aws_efs_mount_target" "b" {
  file_system_id  = aws_efs_file_system.api.id
  subnet_id       = aws_subnet.private_b.id
  security_groups = [aws_security_group.efs.id]
}

resource "aws_efs_access_point" "api" {
  file_system_id = aws_efs_file_system.api.id

  posix_user {
    uid = 1000
    gid = 1000
  }

  root_directory {
    path = "/desafio-bankme/api"

    creation_info {
      owner_gid   = 1000
      owner_uid   = 1000
      permissions = "0755"
    }
  }

  tags = local.tags
}
