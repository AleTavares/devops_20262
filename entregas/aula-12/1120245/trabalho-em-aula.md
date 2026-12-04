# Trabalho em Aula — Aula 12: Rollback Strategies e AIOps

**Aluno:** Matheus Mantovani  
**RA:** 1120245  
**Data:** 2026-11-07

---

## Questões

### Questão 1 — TTD e MTTR com health checks automatizados

A resposta correta é a alternativa **b) TTD (Time to Detect)** — o tempo para perceber que algo está errado. O MTTR é composto de TTD + TTR. Health checks automatizados atacam diretamente o TTD: em vez de esperar que um usuário reclame (o que pode levar minutos ou horas), o sistema detecta a falha em segundos. No projeto Moodle, o `health-check-script.sh` consulta o endpoint `/login/index.php` a cada 5 segundos — se o Moodle não responder em 30 tentativas, o pipeline falha imediatamente. Isso reduz o TTD de "alguém percebe e abre um chamado" para "o pipeline detecta e alerta automaticamente".

### Questão 2 — Padrão Expand-Contract

A resposta correta é **b) Para permitir rollback seguro — a versão anterior do código ainda funciona com o schema**. O Expand-Contract existe precisamente porque código e banco de dados evoluem juntos, mas o rollback de código é instantâneo (troca de container) enquanto o rollback de schema pode ser complexo. Se a versão v1 do código espera a coluna `nome_completo` e a versão v2 migra para `primeiro_nome` + `sobrenome`, um rollback para v1 quebrará se a coluna `nome_completo` já foi removida. Manter ambas as colunas durante a fase de transição garante que qualquer versão do código funciona.

### Questão 3 — Rollback Blue-Green vs Recreate

A alternativa correta é **b) O rollback Blue-Green tem downtime zero pois o ambiente anterior ainda está rodando**. Na estratégia Recreate (usada no projeto Moodle), o container antigo é parado antes do novo ser iniciado — há uma janela de indisponibilidade. No Blue-Green, o ambiente Blue (versão antiga) permanece ativo enquanto o Green (versão nova) é deployado. Um rollback é simplesmente redirecionar o load balancer de volta para o Blue, sem nenhum restart de container. O custo é infraestrutura duplicada, o que é aceitável para sistemas com SLA rigoroso.

### Questão 4 — Ops Flag vs Release Flag

A resposta correta é **c) Ops flags são permanentes e servem para emergências operacionais (desligar features com problemas)**. Release flags são temporárias — existem durante o desenvolvimento de uma feature e são removidas após o release. Ops flags são permanentes por design: são kill switches que ficam no código indefinidamente para permitir desativar uma funcionalidade em produção sem redeploy. Exemplo clássico: `FF_CHECKOUT_V2=false` desativa o novo checkout se ele apresentar problemas, em segundos, sem precisar reverter código.

### Questão 5 — Thresholds dinâmicos no AIOps

A resposta correta é **c) Thresholds dinâmicos se adaptam ao padrão temporal da métrica, reduzindo falsos positivos e detectando degradações graduais**. Um threshold fixo de CPU > 80% pode gerar falsos positivos toda segunda-feira de manhã (pico de acesso normal) e perder uma degradação gradual que vai de 30% para 75% ao longo de semanas. O anomaly detection do CloudWatch aprende o padrão histórico da métrica — incluindo sazonalidade (hora do dia, dia da semana) — e alerta apenas quando o comportamento foge do esperado para aquele contexto específico.

### Questão 6 — Lambda coleta contexto antes do Bedrock

A resposta correta é **b) Porque a Lambda precisa fornecer contexto relevante para que o LLM faça uma análise precisa da situação**. Um LLM sem contexto apenas especula. Com contexto (métricas dos últimos 15 minutos, logs de erro, histórico de deploys recentes), o Bedrock consegue correlacionar os dados e sugerir causa raiz precisa. A Lambda age como orquestradora: coleta dados do CloudWatch, formata em um prompt estruturado e envia para o Bedrock — que então analisa o quadro completo em vez de um evento isolado.

---

## Reflexão da Aula

O conteúdo desta aula conecta diretamente com o desafio prático na TechNova. O projeto Moodle usa estratégia Recreate por simplicidade (sem load balancer, sem dois ambientes rodando em paralelo), mas isso implica em aceitar downtime durante rollbacks. Compreender essa limitação e documentá-la no runbook é o que separa uma operação madura de uma que descobre problemas somente em produção. O padrão Expand-Contract para migrações de banco foi o insight mais valioso: o Moodle gerencia seu próprio schema via PHP, e qualquer rollback de container sem considerar o estado do banco pode resultar em erros críticos de banco de dados. O AIOps com Bedrock aparece como evolução natural do monitoramento manual — no Learner Lab não é possível implementar completamente, mas entender o fluxo Lambda + CloudWatch + Bedrock é essencial para ambientes de produção reais.

