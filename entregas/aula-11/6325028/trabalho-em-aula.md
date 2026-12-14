# Trabalho em Aula — Aula 11: Blue/Green e Canary

**Aluno:** Denise Maider Batista de Macedo
**RA:** 6325028
**Data da aula:** A confirmar

## Parte 1 — Escolhendo a Estratégia Certa

| Cenário | Estratégia | Argumento principal |
|---|---|---|
| A - API Pedidos | Canary | Limita exposição da refatoração de pagamento, valida tráfego real e permite rollback rápido sem janela de manutenção |
| B - Dashboard | Recreate | Baixo risco, poucos usuários e janela fora do expediente; menor custo |
| C - Hotfix | Blue/Green | Perda de dados ativa e correção simples; validar Green com smoke tests por 2–5 min e trocar tráfego rapidamente, monitorando por pelo menos 15 min |

No hotfix, não retornar automaticamente à versão que perde dados sem avaliar mitigação alternativa. Garantir compatibilidade de dados e preservar pedidos em andamento.

## Parte 2 — Planejando o Rollout Canary

| Etapa | % Canary | Duração de monitoramento | Métricas observadas | Threshold de rollback |
|---|---|---|---|---|
| 1 | 5% | 10 min | 5xx, p95, sucesso de pedidos e cupons | 5xx > 5% ou perda de pedido |
| 2 | 25% | 15 min | Mesmas métricas, frete e CPU | 5xx > 5% ou p95 > 2x baseline por 5 min |
| 3 | 50% | 20 min | Mesmas métricas e saturação | Mesmos limites ou erro de cálculo confirmado |
| 4 | 100% | 30 min | SLA, erros, latência e pedidos | Mesmos limites; manter versão estável disponível |

Limites e tempos são propostas iniciais, sujeitos ao SLO e volume mínimo de amostras; perda de dados exige ação imediata em qualquer etapa. Comparar métricas por versão e não apenas agregadas.

### Discussão
- Stickiness: habilitar se a sessão exigir consistência entre versões; pode mascarar bugs em coortes específicas, então analisar métricas por coorte e testar jornadas diversas.
- Horário: período de tráfego moderado com equipe disponível, evitando picos e madrugada sem suporte.
- Pipeline verifica métricas e bloqueia avanço automaticamente; humano aprova etapas críticas. Canary de 1% é útil com tráfego suficiente ou risco muito alto, mas pode ter amostra insuficiente.
- Rollback em 50%: direcionar novos requests à versão estável, drenar conexões existentes com timeout e evitar interromper transações. Usar idempotência para retries.
- Não automatizaria rollback de migração irreversível de dados sem análise humana; nesses casos, pausar rollout e avaliar recuperação ou correção adiante.
