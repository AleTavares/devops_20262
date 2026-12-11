# Trabalho em Aula — Aula 14: Chaos Engineering, Governance e Agente Bedrock

**Aluno:** Matheus Maciel de Paula
**RA:** 6325065
**Data:** 12/11/2026

## Parte 1 — Chaos Experiments

| Experimento | Hipótese | Resultado | RTO medido |
|---|---|---|---|
| 1 — Container kill + recovery | Container se recupera em < 30 s via restart policy | ✅ Confirmada: o Docker reiniciou o container sozinho (`pkill -9 node` dentro do container) | 2 s (02:26:44 → 02:26:46) |
| 2 — Degradação graceful (notifications down) | API continua criando pedidos com notifications fora (`notification.sent = false`, sem erro 500) | ✅ Confirmada: com notifications parado, `POST /orders` → HTTP 201 com `notificationSent: false`; após religar, `notificationSent: true` | N/A |
| 3 — Full system kill + recovery | Sistema completo se recupera em < 60 s | ✅ Confirmada: notifications voltou em 2 s e a API em 3 s | 3 s |

### Game Day Report

- Link: https://github.com/mtmaciel1/unifaat-devops-portfolio/blob/main/chaos-experiments/game-day-report.md
- Resumo executivo: as 3 hipóteses foram confirmadas no ambiente Docker local (`docker-compose.chaos.yml`), com RTO de 2 s no crash de um container e 3 s na queda do sistema inteiro, bem abaixo das metas de 30 s e 60 s. A queda do serviço de notificações não derrubou a criação de pedidos.
- Melhorias identificadas: reenviar notificações que falharam (fila/retry); limite de memória nos containers (INC-001); alertas quando o health check falhar; repetir os experimentos na EC2.
- Lições aprendidas: a restart policy resolve crash do processo, mas não age em `docker kill`/`docker stop` (contam como parada manual); o try/catch com timeout na integração é o que garante a degradação graceful; medir o RTO por script é mais confiável do que cronometrar.

## Governance

- [x] Branch protection (screenshot): regra na `main` exigindo PR com 1 aprovação, checks obrigatórios (`Validar commits e título do PR` e `AI Code Review`) e conversas resolvidas
- [x] CODEOWNERS: https://github.com/mtmaciel1/unifaat-devops-portfolio/blob/main/.github/CODEOWNERS
- [x] PR template: https://github.com/mtmaciel1/unifaat-devops-portfolio/blob/main/.github/pull_request_template.md
- [x] CONTRIBUTING.md: https://github.com/mtmaciel1/unifaat-devops-portfolio/blob/main/CONTRIBUTING.md
- [x] Conventional commits: https://github.com/mtmaciel1/unifaat-devops-portfolio/blob/main/.github/workflows/commitlint.yml (validação dos commits e do título do PR; demonstrada no PR https://github.com/mtmaciel1/unifaat-devops-portfolio/pull/4)

## Parte 2 — Agente DevOps (Bedrock)

- DESIGN.md: https://github.com/mtmaciel1/unifaat-devops-portfolio/blob/main/bedrock-agent/DESIGN.md
- Lambdas (analyze_pr, detect_drift, generate_runbook): https://github.com/mtmaciel1/unifaat-devops-portfolio/tree/main/bedrock-agent/lambdas
- Workflow de review automático: https://github.com/mtmaciel1/unifaat-devops-portfolio/blob/main/.github/workflows/devops-agent-review.yml (comentou no PR #4)
- Saída do `python test_local.py`:

```
=== Teste 1: Analyze PR (diff com problemas) ===
  Findings: 2 | Risco: high | Recomendação: request_changes
    [error] Possível senha hardcoded
    [info] Título não segue conventional commits: "update stuff"
  OK   senha hardcoded gera risco alto
  OK   recomenda pedir mudanças
  OK   título fora de conventional commits é apontado

=== Teste 2: Analyze PR (diff limpo) ===
  Findings: 0 | Risco: low | Recomendação: approve
  OK   PR limpo é aprovado

=== Teste 3: Detect Drift ===
  aws_security_group.technova-notifications-sg → ingress.cidr_blocks: esperado ["10.0.0.0/16"], real ["0.0.0.0/0"]
  OK   drift detectado
  OK   traz passos de remediação

=== Teste 4: Generate Runbook ===
  Runbook: technova-notifications fora do ar | severidade: high | 4 passos
    1. Verificar status do serviço: docker ps -a --filter name=technova-notifications
    2. Verificar logs recentes: docker logs --tail 50 technova-notifications
    3. Reiniciar serviço: docker restart technova-notifications
    4. Validar health check: curl -f http://localhost:3001/health
  OK   runbook com 4 passos
  OK   severidade preservada

✅ Testes locais OK!
```

## Observações

- O agente não foi criado no console do Bedrock no Learner Lab. O workflow está pronto para usar o agente quando os secrets `BEDROCK_AGENT_ID` e `BEDROCK_AGENT_ALIAS_ID` existirem; sem eles, usa a análise local (`local_review.py`, que reaproveita a Lambda `analyze_pr`). Foi essa análise que comentou no PR #4.
- No PR #4 o agente apontou 2 "errors" que são falsos positivos: a senha de exemplo do próprio `test_local.py` e o `0.0.0.0/0` citado na knowledge base. A análise por regex não diferencia código real de teste/documentação; melhoria possível: ignorar arquivos de teste e `.md`.
- O check de conventional commits falhou de início por dois motivos: a action `wagoid/commitlint-github-action@v6` só aceita config `.mjs` (corrigido para `commitlint.config.mjs`) e duas mensagens começavam com maiúscula (commits refeitos).
- No experimento 1 usei `pkill -9 node` dentro do container em vez de `docker kill`, porque o Docker trata `docker kill` como parada manual e não aplica a restart policy. Para isso o compose usa `init: true`.
- Como sou o único colaborador do repositório, a aprovação obrigatória é contornada pelo dono (a opção "Do not allow bypassing" ficou desmarcada); em equipe, o CODEOWNER aprovaria.
