# Game Day Report — TechNova

## Informações Gerais
- **Data:** 03/12/2026
- **Participante:** Carina Gonçalves dos Santos Dalpino — RA 6325109
- **Ambiente:** Docker local (Docker Desktop 29.2.1, docker compose)
- **Serviços testados:** technova-api, technova-notifications
- **Dados brutos:** [`chaos-results.txt`](chaos-results.txt), gerado por [`run-chaos.ps1`](run-chaos.ps1)

## Resumo Executivo

| Hipótese | Resultado | RTO Medido | Meta |
|----------|-----------|------------|------|
| H1: Container Recovery | ❌ Refutada | Sem recuperação automática. Recuperação manual em 31,2 s desde a falha (1,1 s após a ação manual) | < 30s |
| H2: Degradação Graceful | ✅ Validada | N/A | API não falha |
| H3: Full System Recovery | ✅ Validada (com `up -d` manual) | 2,3 s | < 60s |

## Detalhes dos Experimentos

### H1 — Container Kill Recovery
- Restart policy: `unless-stopped`
- Docker health check interval: 5s
- Comando da falha: `docker kill <container technova-notifications>`
- Hora da falha: 20:27:07 | observação por 30 s
- Resultado: após 30,1 s o container continuava `exited (exit code 137, restarting=false)`. A restart policy **não** o reiniciou.
- Recuperação manual: `docker compose up -d technova-notifications` às 20:27:37; `/health` voltou a 200 às 20:27:38 (RTO manual de 1,1 s; 31,2 s contando desde a falha).
- Comportamento observado: o Docker trata `docker kill` como uma parada solicitada pelo operador e não aplica a restart policy. Uma falha real do processo (crash, OOM) provavelmente tem outro comportamento, mas este experimento não a reproduz e eu não testei. A hipótese, como foi escrita (kill + restart policy), está refutada.

### H2 — Degradação Graceful
- Com `technova-notifications` parado, `POST /orders` retornou **HTTP 201** e criou o pedido (id 4).
- Campo `notificationSent: false`, sem erro 500.
- Resiliência implementada: `try/catch` em volta da chamada HTTP com `axios` (timeout de 5 s). A falha é registrada em log e o pedido é mantido.
- Pattern: tolerância a falha da dependência (circuit breaker simplificado). Ainda não há retry, fila ou circuit breaker de fato, então a notificação daquele pedido se perde.

### H3 — Full System Recovery
- `docker compose kill` às 20:27:44 e `docker compose up -d` em seguida.
- Ordem de recuperação: os dois serviços responderam 200 na mesma leitura (2,3 s). Pela medição, a API apareceu primeiro, mas a diferença é menor que o intervalo de 2 s entre as leituras.
- Dependência entre serviços: a API não depende da disponibilidade do notifications para subir (a chamada só acontece ao criar um pedido).
- RTO total: 2,3 s. O valor é pequeno porque os containers já existiam e as imagens estavam em cache, e o comando de subida foi executado manualmente.

## Melhorias Identificadas
1. [ ] Garantir recuperação automática de verdade: rodar em orquestrador (ECS/Kubernetes) ou adicionar um watchdog (por exemplo `autoheal`) que reinicie containers `unhealthy` ou `exited`.
2. [ ] Adicionar retry com backoff ou uma fila (SQS) para não perder notificações quando o notifications está fora.
3. [ ] Criar alerta/monitoramento do `/health` para a falha ser detectada sem depender de alguém observando.
4. [ ] Testar um crash real do processo (ex.: exceção não tratada) para comparar com `docker kill`.

## Lições Aprendidas
- Uma restart policy não é sinônimo de auto-recuperação: o `docker kill` manual não dispara o restart. A hipótese precisa ser testada, e não assumida.
- O `try/catch` na chamada inter-serviço manteve a API funcionando com a dependência fora do ar (H2).
- Medir o RTO exige definir o que conta como "recuperado" e se há ação humana no meio. Aqui a recuperação dependeu de um comando manual.
