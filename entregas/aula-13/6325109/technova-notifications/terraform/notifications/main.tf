terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# Security Group para o serviço de notificações
resource "aws_security_group" "notifications" {
  name        = "technova-notifications-sg-${var.environment}"
  description = "Security group para technova-notifications"

  ingress {
    description = "HTTP do servico"
    from_port   = 3001
    to_port     = 3001
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "SSH para deploy"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.allowed_ssh_cidr]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "technova-notifications-sg"
    Project     = "technova"
    Service     = "notifications"
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

# EC2 para technova-notifications
resource "aws_instance" "notifications" {
  ami                    = var.ami_id
  instance_type          = "t2.micro"
  key_name               = var.key_name
  vpc_security_group_ids = [aws_security_group.notifications.id]

  # Learner Lab: perfil pré-existente que permite o docker pull do ECR
  iam_instance_profile = "LabInstanceProfile"

  user_data = templatefile("${path.module}/userdata.sh", {
    docker_image = var.docker_image
    service_port = 3001
    aws_region   = var.aws_region
  })

  tags = {
    Name        = "technova-notifications"
    Project     = "technova"
    Service     = "notifications"
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}
