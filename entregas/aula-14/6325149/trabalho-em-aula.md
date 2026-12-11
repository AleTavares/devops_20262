# Trabalho em Aula — Aula 14: Disaster Simulation, Governance e Agente Bedrock

**Aluno:** Gabriel Reis Cunha
**RA:** 6325149
**Data:** 10/12/2026

## Parte 1 — Chaos + Governance

Executei os 3 experimentos no ambiente local (Docker Compose com `technova-api` + `technova-notifications`, ambos com `restart: unless-stopped`). Relatório completo: [game-day-report.md](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/chaos-experiments/game-day-report.md) · saída bruta: [resultado-bruto.txt](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/chaos-experiments/resultado-bruto.txt) · script: [run-chaos.sh](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/chaos-experiments/run-chaos.sh)

| Experimento | Hipótese | Resultado medido | RTO medido |
|-------------|----------|------------------|------------|
| 1 — Container Kill | Volta sozinho em < 30 s | ❌ **Refutada.** O container ficou `exited (137)` e não voltou sozinho (nem em 4 minutos). | Sem recuperação automática; com `docker start` manual: **0,6 s** |
| 2 — Degradação graceful | API continua criando pedidos com notifications fora | ✅ **Confirmada.** `POST /api/orders` → **HTTP 201**, pedido criado, `notificationSent: false` | N/A |
| 3 — Full System Kill | Sistema volta em < 60 s | ❌ **Refutada.** Nenhum serviço voltou sozinho. | Com intervenção manual: **4,1 s** (notifications 1,8 s, depois a API) |

**Interpretação:** nesta versão do Docker, `docker kill` conta como parada manual e a restart policy não age; ela só cobre *crash* do processo. Logo, o RTO *meta* (30 s e 60 s) **não** foi atingido sem alguém agir, e o RTO *medido* (0,6 s e 4,1 s) só vale com intervenção. A melhoria é um orquestrador (ECS/Kubernetes) que recrie o container quando o healthcheck falha.

**Governance** (arquivos em [governance/](https://github.com/gabrielreis354/devops_20262/tree/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/governance)): [CODEOWNERS](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/governance/CODEOWNERS), [PULL_REQUEST_TEMPLATE.md](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/governance/PULL_REQUEST_TEMPLATE.md), [CONTRIBUTING.md](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/governance/CONTRIBUTING.md) e o workflow [conventional-commits.yml](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/.github/workflows/conventional-commits.yml). **Branch protection configurada** na `main` do fork `gabrielreis354/devops_20262` pela API do GitHub: Pull Request obrigatório com **1 aprovação**, aprovações antigas descartadas a cada novo commit, **conversas resolvidas** antes do merge, **force push e exclusão bloqueados**. Evidência (resposta da API, em JSON): [branch-protection.json](https://github.com/gabrielreis354/devops_20262/blob/e40d678106bb568cb3b5c9606a97cc9a58b5b947/governance/branch-protection.json). Não tenho screenshot da tela de configuração.

## Parte 2 — Agente Bedrock (código local)

Em [bedrock-agent/](https://github.com/gabrielreis354/devops_20262/tree/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/bedrock-agent): [agent-instruction.md](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/bedrock-agent/agent-instruction.md), [DESIGN.md](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/bedrock-agent/DESIGN.md), [schema OpenAPI](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/bedrock-agent/schemas/api-schema.yaml), as 3 Lambdas ([analyze_pr](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/bedrock-agent/lambdas/analyze_pr/handler.py), [detect_drift](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/bedrock-agent/lambdas/detect_drift/handler.py), [generate_runbook](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/bedrock-agent/lambdas/generate_runbook/handler.py)), a knowledge base em Markdown e o workflow [devops-agent-review.yml](https://github.com/gabrielreis354/devops_20262/blob/b07446dd9aaf07a20c53eb00b9b57b4f607676d5/.github/workflows/devops-agent-review.yml) (com fallback por regras locais se o Bedrock estiver indisponível).

**Teste local** (`python test_local.py`, executado): analisa um diff ruim (5 findings: senha hardcoded, Dockerfile sem `USER`, sem `HEALTHCHECK`, tag `latest`, título fora de conventional commits → risco **high**, `request_changes`), um diff bom (0 findings, `approve`), o drift simulado e a geração do runbook de 4 passos. Saída final: **"Testes locais OK"**.

## O que consegui concluir

- [x] 3 experimentos de chaos executados, com RTO medido
- [x] Game Day report completo
- [x] Branch protection configurada (evidência em JSON da API do GitHub; sem screenshot)
- [x] CODEOWNERS, PR template, CONTRIBUTING.md criados
- [x] Conventional commits workflow (escrito; não executado no Actions)
- [x] Agent instruction prompt, design document e schema OpenAPI
- [x] Lambdas analyze_pr, detect_drift e generate_runbook implementadas
- [x] Teste local passando
- [x] GitHub Actions workflow para PR review (escrito; não executado)
- [x] Knowledge base: documentos criados

## Observações

- **O agente não foi implantado no Bedrock.** Em testes anteriores no Learner Lab, listar e invocar modelos retornou *AccessDenied*, e OpenSearch Serverless (vector store) tem custo fora do free tier. Por isso o escopo é design, Lambdas e teste local.
- `detect_drift` devolve um drift **simulado**; em produção executaria `terraform plan -detailed-exitcode`.
- Nenhuma credencial foi gravada nos arquivos; o repositório não tem segredos.
