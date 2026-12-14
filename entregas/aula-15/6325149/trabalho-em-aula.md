# Trabalho em Aula — Aula 15: Apresentação Final

**Aluno:** Gabriel Reis Cunha
**RA:** 6325149
**Data:** 10/12/2026

> **Registro honesto:** na Aula 15 **não houve apresentações de projeto em sala**. Por isso não há apresentação ao vivo nem avaliação por pares para registrar, e a seção "Avaliação por Pares" abaixo **não se aplica**. O que segue é o material de apresentação do portfólio, preparado a partir do que foi realmente feito.

## Minha Apresentação

- **Link do portfólio (público):** https://github.com/gabrielreis354/implement_Moodle (commit final: [b8a3136](https://github.com/gabrielreis354/implement_Moodle/commit/b8a313600f89475697eabb4ad08a8b07bb4eadbe)). Código dos serviços das aulas 13 e 14: [portfolio/technova](https://github.com/gabrielreis354/devops_20262/tree/portfolio/technova).
- **Resumo da arquitetura (Moodle):** o usuário acessa a EC2 (`t3.micro`, Amazon Linux 2023, subnet pública) pela porta 80, onde o Moodle roda em Docker. A EC2 conversa com um RDS PostgreSQL 15 em subnets privadas pela porta 5432, liberada só para o `sg-app`. A VPC `10.0.0.0/16` tem 2 subnets públicas, 2 privadas e Internet Gateway. Tudo é provisionado com Terraform (módulos `networking`, `compute` e `database`) no Learner Lab. Documento: [architecture-design.md](https://github.com/gabrielreis354/implement_Moodle/blob/b8a313600f89475697eabb4ad08a8b07bb4eadbe/docs/architecture-design.md).
- **Pipeline demonstrado (CI → ECR → deploy):** no microsserviço `technova-notifications` (Aula 13), o push no `develop` rodou no **GitHub Actions** os jobs Lint → Test → **Build & Push no Amazon ECR**, todos com sucesso ([run](https://github.com/gabrielreis354/devops_20262/actions/runs/48686497441)). A imagem foi puxada por uma EC2 com o `LabInstanceProfile` e o `/health` respondeu **200** (deploy feito manualmente; o CD automatizado não foi executado). No Moodle: `terraform-plan` comentando o plan em cada PR, `terraform apply` com health check 200 e `terraform destroy`.
- **Integração de IA:** **Kiro** (Spec do módulo `compute` e Workflow `feature-pipeline`) para gerar o código dos módulos, e **Claude Code** para validar com comandos reais, corrigir defeitos e documentar. Na Aula 14, um agente de PR review com 3 Lambdas, testado localmente (não implantado no Bedrock).
- **Maior lição da jornada Aula 01 → 15:** validar de verdade, com medição. `terraform validate` e `plan` passaram, mas o `apply` real revelou um erro que eles não detectam (descrição do DB Subnet Group aceita só ASCII). E no chaos da Aula 14, a hipótese "a restart policy recupera sozinha" foi **refutada** pela medição. Hipótese que não foi testada é só opinião.

## Avaliação por Pares

**Não se aplica:** não houve apresentações em sala na Aula 15, então não havia colegas a avaliar. Nenhuma nota ou feedback foi inventado.
