# Entrega — Aula 14 (TF)

**Aluno:** Sirlande Martins de Oliveira Junior
**RA:** 6325269
**Data:** 09/12/2026

## Fork do projeto

- URL: https://github.com/Sir-Jr/implement_Moodle
- Commit desta semana: https://github.com/Sir-Jr/implement_Moodle/commit/b1896ab

## O que foi feito nesta aula

Nesta etapa, fechei a parte de CI/CD e de organização. O código desta etapa entrou no fork em 02/12. Implementei o `terraform-plan.yml`, que roda `fmt`, `validate`
e `plan` a cada Pull Request e publica o plano como comentário, usando os 3 secrets do Learner Lab (com o
`AWS_SESSION_TOKEN`), permissões mínimas e as actions fixadas por SHA. Rodei o Kiro Workflow `investigate` para
diagnosticar o instalador do Moodle local e usei o agente de Bug Fix do Kiro para corrigir os volumes trocados do compose.
Validei o Docker local (contêineres saudáveis, Moodle em `localhost:8080`), rodei os 65 testes do `pytest` e atualizei o
README. Por fim, fiz uma revisão final contra o enunciado e uma varredura de segurança com o Trivy, que resultou em tags
de governança, validação das variáveis usadas no `user_data`, healthcheck no Dockerfile e o Moodle local publicado só em
`localhost`. O que ficou para a entrega final foi o teste num `git clone` limpo, a PR com o plan comentado e o
`entrega.md` da prova, concluídos em 09/12.

## Dificuldades encontradas

O próprio template tinha defeitos: o `terraform-validate.yml` usava `hashFiles()` no `if` do job, o GitHub rejeitava
o arquivo e registrava uma falha a cada push, e o `docker-lint.yml` reprovava o Dockerfile do template no hadolint.
Corrigi os dois e registrei o motivo. No Kiro, confundi no início o agente de Bug Fix com o Kiro Workflow pedido na prova;
o painel Workflows fica desligado por padrão, e precisei refazer a evidência com a recipe `investigate`. Também rejeitei
duas conclusões do `investigate` que eram falsas, conferindo com o deploy real. Por fim, o Trivy apontou a saída
irrestrita do `sg-app` como crítica, mas o enunciado pede exatamente essa regra; mantive o que a prova pede e testei a
versão restrita como evolução.
