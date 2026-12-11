# Entrega — Aula 12 (TF)

**Aluno:** Gabriel Carneiro da Silva
**RA:** 6325300
**Data:** 11/12/2026

## Fork do projeto

- URL: https://github.com/gcdsofc/implement_Moodle
- Commit desta semana: https://github.com/gcdsofc/implement_Moodle/commit/75e991c2252126ff9b9c554d1ea41bda5b52802b
- PR no fork: https://github.com/gcdsofc/implement_Moodle/pull/3
- Runbook: https://github.com/gcdsofc/implement_Moodle/blob/main/docs/runbook-rollback-aiops.md

## O que foi feito nesta aula

Sobre o Blue/Green da aula 11, adicionei rollback automático e uma análise AIOps:
- **Log JSON no proxy nginx:** cada requisição registra cor, status e latência.
- **`scripts/auto-rollback.sh`:** mede erro 5xx e p95 da cor em canary por janela de tempo. Com 2 janelas seguidas fora do SLO (erro > 5% ou p95 > 3 s), chama o `rollback.sh` sozinho.
- **`scripts/aiops/anomaly_report.py`:**
  - detecta anomalias com z-score contra a linha de base das janelas anteriores, mais o SLO fixo;
  - correlaciona com a cor e sugere o runbook certo (R1: falha só na versão nova; R2: latência; R3: erro nas duas cores, ou seja, banco/host).
- **Simulação real:** canary de 30% na cor blue, depois `docker compose stop moodle-blue`.
  - O monitor detectou em ~40 s e o rollback levou ~6 s até 100% em green.
  - O relatório AIOps apontou a cor blue como causa e recomendou o R1.
- **Runbook:** documentei MTTD/MTTR, rollback por estratégia e o limite do rollback quando há migração de banco (snapshot do RDS, expand-contract).

Ainda não está pronto: levar isso para CloudWatch (alarmes no ALB + anomaly detector + SNS/Lambda).
Próximo passo: o novo serviço com pipeline end-to-end (aula 13).

## Dificuldades encontradas

- **Na 1ª simulação o rollback automático falhou.**
  - O `upstream.conf` tinha blocos `upstream` estáticos, e o `nginx -t` exige resolver todos os hosts. Com o container blue parado, o reload era recusado, ou seja, o rollback quebrava exatamente no incidente.
  - Corrigi com `resolver 127.0.0.11` + `proxy_pass` com variável (resolve na hora da requisição) e rodei de novo com sucesso. As duas execuções estão nas evidências, e escrevi um mini-postmortem no runbook.
- **Falso positivo do z-score:** com a linha de base muito estável (desvio ~0), 31 ms contra 11 ms virava "anomalia". Coloquei um piso no desvio.
- **Amazon Bedrock no Learner Lab:** a chamada `bedrock-runtime converse` retornou `AccessDeniedException` para a role `voclabs`. O script registra o erro e mantém o diagnóstico por regras.

Uso de IA: o trabalho foi feito com o Claude Code (Anthropic), que gerou os scripts e a documentação e executou as simulações locais.
