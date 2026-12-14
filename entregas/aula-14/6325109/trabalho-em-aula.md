# Trabalho em Aula — Aula 14: Chaos Engineering, Governance e Bedrock Agent

**Aluno:** Carina Gonçalves dos Santos Dalpino
**RA:** 6325109
**Data:** 03/12/2026

Arquivos em `entregas/aula-14/6325109/`. Os experimentos e testes abaixo foram executados nesta máquina (Docker Desktop 29.2.1, WSL Ubuntu).

## Parte 1 — Chaos + Governance

### Resultados dos 3 experimentos (RTO medido)
Roteiro: [`chaos-experiments/run-chaos.ps1`](chaos-experiments/run-chaos.ps1). Saída bruta: [`chaos-experiments/chaos-results.txt`](chaos-experiments/chaos-results.txt). Os serviços vêm do que construí na aula 13.

**Experimento 1 — Container Kill + Recovery (hipótese: < 30 s)**

| Métrica | Valor |
|---------|-------|
| Hora da falha | 20:27:07 |
| Hora da recuperação | Não houve recuperação automática. Recuperação manual às 20:27:38 |
| RTO medido | Sem automático; 31,2 s desde a falha até o `/health` voltar a 200 com `docker compose up -d` manual (1,1 s após a ação) |
| Hipótese validada? | **Não.** Após 30 s o container seguia `exited (exit code 137)`: o `docker kill` não aciona a restart policy `unless-stopped` |

**Experimento 2 — Degradação Graceful (notifications parado)**

| Métrica | Valor |
|---------|-------|
| API respondeu durante falha? | Sim |
| Status code retornado | 201 |
| Campo notificationSent | false (no meu código o campo se chama `notificationSent`, não `notification.sent`) |
| Pedido foi criado? | Sim (id 4) |

**Experimento 3 — Full System Kill + Recovery (hipótese: < 60 s)**

| Métrica | Valor |
|---------|-------|
| Hora do kill | 20:27:44 |
| Hora recovery completo | 20:27:48 |
| RTO total | 2,3 s (com `docker compose up -d` manual) |
| Qual serviço voltou primeiro? | technova-api, mas os dois responderam 200 na mesma leitura (intervalo de 2 s entre leituras) |

### Game Day Report
[`chaos-experiments/game-day-report.md`](chaos-experiments/game-day-report.md) — resumo: H1 refutada, H2 e H3 validadas, com 4 melhorias identificadas (auto-recuperação real, retry/fila, alertas, teste de crash real).

### Governance
| Item | Situação | Arquivo |
|------|----------|---------|
| CODEOWNERS | Criado | `.github/CODEOWNERS` |
| PR template | Criado | `.github/pull_request_template.md` |
| CONTRIBUTING.md | Criado | `CONTRIBUTING.md` |
| Conventional commits | `commitlint.config.js` e workflow `commitlint.yml` criados. O workflow não foi executado | `commitlint.config.js`, `.github/workflows/commitlint.yml` |
| Branch protection | **Não configurada.** É feita em Settings → Branches de um repositório no GitHub, e não há screenshot | — |

## Parte 2 — Bedrock Agent

Pasta: [`bedrock-agent/`](bedrock-agent/)

| Item | Situação |
|------|----------|
| Agent instruction prompt | [`agent-instruction.md`](bedrock-agent/agent-instruction.md) |
| Design document | [`DESIGN.md`](bedrock-agent/DESIGN.md) |
| Schema OpenAPI (3 endpoints) | [`schemas/api-schema.yaml`](bedrock-agent/schemas/api-schema.yaml) — YAML válido |
| Lambdas | `lambdas/analyze_pr`, `detect_drift`, `generate_runbook` (`handler.py`) |
| Teste local | [`test_local.py`](bedrock-agent/test_local.py), saída em [`test_local_output.txt`](bedrock-agent/test_local_output.txt): **todas as verificações OK** (analyze_pr com e sem problemas, detect_drift, generate_runbook) |
| Workflow GitHub Actions | [`.github/workflows/devops-agent-review.yml`](.github/workflows/devops-agent-review.yml) — YAML válido, **não executado** |
| Knowledge base | 3 documentos em `bedrock-agent/knowledge-base/` |

Trecho da saída de `python test_local.py`:

```
=== Teste: Analyze PR (diff com problemas) ===
  Findings: 4
  Risco: high
  Recomendação: request_changes
    [error] Possível senha hardcoded
    [warning] Dockerfile sem USER — rodará como root
    [warning] Dockerfile sem HEALTHCHECK
    [info] Título não segue conventional commits: "update stuff"
...
✅ Testes locais OK!
```

## Observações
**O que não consegui completar e por quê:**
- **Branch protection e screenshot:** exigem um repositório no GitHub com permissão de admin. Não configurei.
- **Agente no Bedrock:** não criei o agente, as Lambdas nem a Knowledge Base na AWS, e o workflow `devops-agent-review.yml` não foi executado. Isso depende de uma sessão ativa do Learner Lab e dos secrets. O que existe é o design e as Lambdas testadas localmente. Em `DESIGN.md` há a seção "Estado desta entrega" com isso.
- **`detect_drift`:** é uma simulação (retorna um drift de exemplo), como o enunciado propõe.
- **Pull Request `entregas/aula-14/6325109/`:** ainda não aberto.

**Ajustes em relação ao enunciado:**
- `POST /orders` retorna `notificationSent` (não `notification.sent`).
- O `docker-compose.chaos.yml` aponta para o `technova-api` e o `technova-notifications` da aula 13 (`../../../aula-13/6325109/`), no lugar de `../app-technova`.
- Em `analyze_pr`, a checagem de Dockerfile também considera `FROM ` no diff, porque o diff de exemplo do teste tem `FROM node:latest` mas não a palavra "Dockerfile".
- `test_local.py` carrega as três Lambdas por caminho e verifica os resultados com asserções simples. O original só importava uma.
