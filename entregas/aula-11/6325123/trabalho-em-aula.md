# Trabalho em Aula — Aula 11: Blue/Green e Canary

**Aluno:** Lucas José Campos da Rocha
**RA:** 6325123
**Data:** 10/12/2026

## Parte 1 — Escolhendo a Estratégia Certa

| Cenário | Estratégia | Argumento Principal |
|---------|:----------:|-------------------|
| A - API Pedidos | Canary | Refatoração de pagamento é de alto risco. Expor 5% inicialmente limita o impacto, permite validar métricas com tráfego real e mantém a versão estável pronta para rollback. |
| B - Dashboard | Recreate | Poucos usuários, sem SLA e janela fora do expediente: uma breve indisponibilidade é aceitável e evita o custo/complexidade de manter duas versões. |
| C - Hotfix | Blue/Green | O problema causa perda de dados e o fix é simples e de alta confiança. Validaria Green, faria o switch assim que saudável e observaria por cinco minutos; o Blue permanece pronto para rollback instantâneo. |

## Parte 2 — Planejando o Rollout Canary

| Etapa | % Canary | Duração de monitoramento | Métricas observadas | Threshold de rollback |
|:-----:|:--------:|:------------------------:|---------------------|----------------------|
| 1 | 5% | 10 min | 5xx, p99, CPU, pedidos e cupons concluídos | 5xx > 5% ou >2x baseline; p99 >2x baseline; CPU >80% |
| 2 | 25% | 15 min | Mesmas métricas, segmentadas por versão e tipo de pedido | Mesmos limites; qualquer target unhealthy |
| 3 | 50% | 20 min | 5xx, p99, taxa de sucesso de frete/cupons e saúde dos targets | Mesmos limites; queda de sucesso >2 pontos percentuais |
| 4 | 100% | 30 min | Métricas de serviço e negócio, comparadas com stable/baseline | Qualquer violação persistente por 2 janelas consecutivas |

### Discussão

- **Stickiness:** habilitaria por sessão durante cada etapa para evitar alternância de comportamento; acompanharia métricas por versão e faria probes sem stickiness para que a afinidade não mascare falhas.
- **Horário:** período de expediente com tráfego representativo e equipe de plantão disponível, fora do pico, para haver amostra suficiente e capacidade de resposta.
- **Aprovação:** thresholds automatizados executam rollback imediato; uma pessoa responsável aprova a promoção para 25%, 50% e 100% devido ao risco em pagamentos.
- **Requests em andamento:** mudar pesos afeta novas escolhas de target; requests já encaminhados podem terminar no Canary. Não encerraria conexões à força; usaria drenagem, timeouts e retries idempotentes.
- **Canary de 1%:** útil em tráfego muito alto ou mudança extremamente arriscada; em baixo volume pode não produzir amostra suficiente.
- **Stickiness e mascaramento:** sim; alguns usuários podem ficar presos a uma versão, por isso métricas segmentadas e probes independentes são necessários.
- **Sem rollback automático:** quando o sinal pode ser falso positivo ou a reversão pode piorar uma migração de dados; nesse caso pausaria a promoção e exigiria avaliação humana.

## Autoavaliação do TA

1. Blue/Green mantém Blue em standby: **b**.
2. Canary limita o impacto e valida com tráfego real: **b**.
3. Erro de 12% acima do limite de 5% exige rollback imediato: **c**.
4. Duas AZs dão alta disponibilidade ao ALB: **b**.

As respostas acima são minha análise individual; não representam uma discussão ou apresentação presencial.
