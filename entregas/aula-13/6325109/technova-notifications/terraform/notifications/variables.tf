variable "aws_region" {
  description = "Região AWS (Learner Lab: us-east-1)"
  type        = string
  default     = "us-east-1"
}

variable "ami_id" {
  description = "AMI do Amazon Linux 2023"
  type        = string
}

variable "key_name" {
  description = "Nome da key pair SSH"
  type        = string
}

variable "docker_image" {
  description = "Imagem Docker do serviço (ECR)"
  type        = string
}

variable "environment" {
  description = "Ambiente (staging/production)"
  type        = string
  default     = "staging"
}

variable "allowed_ssh_cidr" {
  description = "CIDR permitido para SSH"
  type        = string
  default     = "0.0.0.0/0"
}
