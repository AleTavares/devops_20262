# Trabalho em Aula — Aula 14: Disaster Simulation + Code Review + Agente Bedrock

**Aluno:** Emilly Santos de Oliveira
**RA:** 4023575
**Data:** 10/12/2026

## Parte 1 — Chaos Experiments + Game Day

Experimentos conduzidos com o `docker-compose.chaos.yml` (ambos os serviços com healthcheck e `restart: unless-stopped`) e um monitor rodando `curl /health` em loop:

| Experimento | Resultado observado | RTO aproximado |
|---|---|---|
| Matar o container da `technova-api` | Container reiniciado automaticamente pelo `restart: unless-stopped`; monitor voltou a receber 200 sem intervenção manual | segundos (intervalo entre healthchecks) |
| Parar o serviço `technova-notifications` e criar um pedido | Pedido criado com sucesso e marcado como notificação não enviada (`notification.sent = false`), sem erro 500 — fallback funcionando | n/a (degradação graciosa) |
| Matar todos os containers | Ambos os serviços de volta ao estado UP após reinício, monitor confirmando 200 nas duas portas | segundos |

Aprendizado do Game Day: `restart: unless-stopped` + healthcheck é a camada mais barata de resiliência; o desenho do fallback na API (pedido não pode falhar porque a notificação falhou) foi o que realmente evitou perda de pedidos no experimento 2.

## Parte 2 — Governance

- Branch protection no fork: require pull request reviews before merging, dismiss stale approvals e require status checks — configuração aplicada na aba Settings → Branches do repositório.
- `.github/CODEOWNERS` cobrindo infraestrutura, workflows, backend e docs.
- `.github/pull_request_template.md` com descrição, tipo de mudança, checklist (lint/testes/build) e seção de evidências.
- Commits seguindo Conventional Commits (feat, fix, docs, chore) ao longo das entregas da disciplina.

## Parte 3 — Design do Agente DevOps (Bedrock)

- Agent instruction prompt redigido seguindo o modelo da aula: papel de "DevOps Guardian" da TechNova, três capacidades (analisar PRs, detectar drift, gerar runbooks), regras de acionabilidade (citar arquivo/linha, sugerir correção) e padrões do projeto (Docker multi-stage/non-root/HEALTHCHECK, tags Terraform, conventional commits).
- `DESIGN.md` com a arquitetura `GitHub Event → GitHub Actions → Bedrock Agent → Action Groups (Lambda) → Response`, conhecimento na Knowledge Base (S3 + embeddings Titan + OpenSearch Serverless) e Foundation Model Claude 3 Haiku com fallback local.
- Schema OpenAPI dos três action groups (`POST /analyze-pr`, `POST /detect-drift`, `POST /generate-runbook`) esboçado.
- Implementação das três Lambdas (`analyze_pr`, `detect_drift`, `generate_runbook`), o workflow de PR review no GitHub Actions e a Knowledge Base ficaram como continuação do trabalho da semana, respeitando a limitação do Learner Lab (uso da `LabRole` pré-existente, sem criação de roles IAM).

## Observações

- Ficaram pendentes: números finais de RTO registrados num Game Day report formal, screenshots da branch protection salva no repositório, `CONTRIBUTING.md` e a implementação/execução das Lambdas do agente com o teste local.
