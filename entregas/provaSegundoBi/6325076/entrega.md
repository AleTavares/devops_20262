# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Pablo Augusto Ramos Sobral
**RA:** 6325076
**Disciplina:** DevOps
**Semestre:** 2026.2

## Fork do desafio

- **Repositório:** https://github.com/Pablao02/implement_Moodle
- **Branch:** `main`
- **Último commit:** https://github.com/Pablao02/implement_Moodle/commit/e99036e

## Entregável 1 — Docker Local

- Ambiente Moodle executado localmente com Docker Compose.
- Login administrativo realizado com sucesso.
- Evidência: [Moodle em execução](https://github.com/Pablao02/implement_Moodle/blob/main/docs/img/moodletest.png)

## Entregável 2 — Infraestrutura Terraform

- [Módulo Networking](https://github.com/Pablao02/implement_Moodle/tree/main/terraform/modules/networking)
- [Módulo Compute](https://github.com/Pablao02/implement_Moodle/tree/main/terraform/modules/compute)
- [Módulo Database](https://github.com/Pablao02/implement_Moodle/tree/main/terraform/modules/database)
- [Evidência Terraform](https://github.com/Pablao02/implement_Moodle/blob/main/docs/img/terraform.png)

As validações de formatação, sintaxe e planejamento foram realizadas. Não foi executado `terraform apply`.

## Entregável 3 — Documento de Arquitetura

- [Documento de arquitetura](https://github.com/Pablao02/implement_Moodle/blob/main/docs/architecture-design.md)
- [Diagrama da arquitetura](https://github.com/Pablao02/implement_Moodle/blob/main/docs/img/diagrama.png)

## Entregável 4 — CI/CD

- [Workflow Terraform Plan](https://github.com/Pablao02/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml)
- [Workflows do GitHub Actions](https://github.com/Pablao02/implement_Moodle/tree/main/.github/workflows)
- [Evidência do pipeline](https://github.com/Pablao02/implement_Moodle/blob/main/docs/img/pipeline-verde.png)

## Entregável 5 — Kiro e Kiro Workflows

- [Kiro Spec — Networking](https://github.com/Pablao02/implement_Moodle/tree/main/.kiro/specs/moodle-aws-terraform)

A Spec foi criada com Requirements, Design e Tasks. O Kiro foi utilizado como apoio à especificação e organização da implementação.

O Kiro Workflow foi habilitado, mas sua execução não foi concluída porque a ferramenta apresentou uma mensagem de limite mensal de uso. Portanto, não há captura de execução concluída.

## Entregável 6 — Organização e Boas Práticas

- [Evidência dos testes automatizados — 53 aprovados](https://github.com/Pablao02/implement_Moodle/blob/main/docs/img/53passead.png)
- [Outra evidência dos testes](https://github.com/Pablao02/implement_Moodle/blob/main/docs/img/pytest-sucesso.png)
- [Histórico de commits do projeto](https://github.com/Pablao02/implement_Moodle/commits/main)
- README atualizado, `.gitignore` configurado e arquivos organizados.

## Ferramentas utilizadas

Docker, Terraform, AWS Academy Learner Lab, Python, pytest, Git, GitHub, Kiro e ChatGPT.

As ferramentas de inteligência artificial foram utilizadas como apoio à especificação, desenvolvimento, revisão e documentação. As implementações e validações foram acompanhadas manualmente.

## Observações

A infraestrutura Terraform foi validada, mas não provisionada por meio de `terraform apply`. A execução do Kiro Workflow permaneceu pendente devido ao limite mensal de uso da ferramenta.


