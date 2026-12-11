# Trabalho em Aula — Aula 15: Apresentação Final

**Aluno:** Gabriel Reis Cunha
**RA:** 6325149
**Data:** 10/12/2026

## Minha Apresentação

- **Link do portfólio (público):** https://github.com/gabrielreis354/implement_Moodle (commit final: [b8a3136](https://github.com/gabrielreis354/implement_Moodle/commit/b8a313600f89475697eabb4ad08a8b07bb4eadbe))
- **Resumo da arquitetura:** o usuário acessa a EC2 (`t3.micro`, Amazon Linux 2023, subnet pública) pela porta 80, onde o Moodle roda em Docker. A EC2 conversa com um RDS PostgreSQL 15 em subnets privadas pela porta 5432, liberada só para o `sg-app`. A VPC `10.0.0.0/16` tem 2 subnets públicas, 2 privadas e Internet Gateway. Tudo é provisionado com Terraform (módulos `networking`, `compute` e `database`) no Learner Lab. Documento: [architecture-design.md](https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/docs/architecture-design.md).
- **Pipeline demonstrado:** Push/PR → GitHub Actions (`terraform-plan`, `terraform-validate`, `Docker Lint`) → `terraform plan` comentado no PR. O deploy é feito por `terraform apply`, com health check HTTP 200 na EC2, e depois `terraform destroy`. **Não houve push de imagem no Amazon ECR neste projeto**: o Moodle é construído na própria EC2 (limitação registrada no TODO de produção em `docker-compose.aws.yml`).
- **Integração de IA:** **Kiro** (Spec do módulo `compute` e Workflow `feature-pipeline`) para gerar o código dos módulos, e **Claude Code** para validar com comandos reais, corrigir defeitos e documentar. Declarado no `entrega.md` da prova.
- **Maior lição da jornada Aula 01 → 15:** validar de verdade. `terraform validate` e `plan` passaram, mas o `apply` real revelou um erro que eles não detectam (descrição do DB Subnet Group aceita só ASCII); e IA gera rápido, mas a revisão humana é que achou os defeitos.

## Avaliação por Pares

Não tenho registro das avaliações feitas em sala, então a tabela abaixo não foi preenchida para não inventar notas e feedbacks.

| Apresentador | Pipeline | Portfólio | Demo Clara | Nota (1-5) | Feedback |
|--------------|----------|-----------|------------|------------|----------|
| — | — | — | — | — | Sem registro |
