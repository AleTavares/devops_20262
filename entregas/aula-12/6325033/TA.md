# TA — Trabalho Anterior | Aula 12: Rollback Strategies e AIOps

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

**Na TechNova, o MTTR do incidente de sexta-feira foi de 35 minutos. Qual componente do MTTR pode ser mais reduzido com a implementação de health checks automatizados?**

- [ ] A) TTR (Time to Recover) — o tempo para executar o rollback
- [x] B) TTD (Time to Detect) — o tempo para perceber que algo está errado
- [ ] C) Tempo de deploy — o tempo para o pipeline executar
- [ ] D) Tempo de aprovação — o tempo para o PR ser aprovado

**Resposta: B) TTD (Time to Detect) — o tempo para perceber que algo está errado**

**Justificativa:** Health check automatizado encurta principalmente o tempo de detectar o problema (TTD), que é o primeiro componente do MTTR.

## Questão 2

**No padrão Expand-Contract para migrações de banco de dados, qual é a principal razão de manter a coluna antiga durante a fase de transição?**

- [ ] A) Para economizar espaço em disco, já que colunas antigas são comprimidas
- [x] B) Para permitir rollback seguro — a versão anterior do código ainda funciona com o schema
- [ ] C) Para manter compatibilidade com ferramentas de backup que dependem do schema original
- [ ] D) Para satisfazer requisitos de auditoria que exigem histórico completo de colunas

**Resposta: B) Para permitir rollback seguro — a versão anterior do código ainda funciona com o schema**

**Justificativa:** Manter a coluna antiga na transição permite que a versão anterior do código continue funcionando, viabilizando rollback seguro.

## Questão 3

**Qual é a principal vantagem do rollback em um deploy Blue-Green comparado ao Recreate?**

- [ ] A) O rollback Blue-Green é mais barato pois não requer nova imagem Docker
- [x] B) O rollback Blue-Green tem downtime zero pois o ambiente anterior ainda está rodando
- [ ] C) O rollback Blue-Green é mais seguro pois não altera o banco de dados
- [ ] D) O rollback Blue-Green é mais rápido pois não precisa fazer pull de imagens

**Resposta: B) O rollback Blue-Green tem downtime zero pois o ambiente anterior ainda está rodando**

**Justificativa:** No Blue-Green o ambiente anterior continua rodando, então voltar o tráfego é imediato e sem downtime, diferente do Recreate.

## Questão 4

**Uma feature flag do tipo "Ops flag" (kill switch) é diferente de uma "Release flag" porque:**

- [ ] A) Ops flags são temporárias e removidas após cada sprint
- [ ] B) Ops flags controlam acesso baseado em roles do usuário
- [x] C) Ops flags são permanentes e servem para emergências operacionais (desligar features com problemas)
- [ ] D) Ops flags só funcionam em ambiente de produção, nunca em staging

**Resposta: C) Ops flags são permanentes e servem para emergências operacionais (desligar features com problemas)**

**Justificativa:** Ops flag (kill switch) é permanente e operacional: serve para desligar rapidamente uma feature com problema em emergência.

## Questão 5

**No contexto de AIOps, qual é a principal vantagem de thresholds dinâmicos (anomaly detection) sobre thresholds fixos?**

- [ ] A) Thresholds dinâmicos consomem menos CPU para serem calculados
- [ ] B) Thresholds dinâmicos são mais fáceis de configurar inicialmente
- [x] C) Thresholds dinâmicos se adaptam ao padrão temporal da métrica, reduzindo falsos positivos e detectando degradações graduais
- [ ] D) Thresholds dinâmicos não requerem armazenamento de dados históricos

**Resposta: C) Thresholds dinâmicos se adaptam ao padrão temporal da métrica, reduzindo falsos positivos e detectando degradações graduais**

**Justificativa:** Threshold dinâmico aprende o padrão temporal da métrica, reduzindo falso positivo e detectando degradação gradual que um limite fixo não pega.

## Questão 6

**Na arquitetura Lambda + Bedrock para AIOps, por que a Lambda coleta métricas e logs ANTES de enviar para o Bedrock?**

- [ ] A) Porque o Bedrock não tem acesso direto ao CloudWatch por questões de segurança
- [x] B) Porque a Lambda precisa fornecer contexto relevante para que o LLM faça uma análise precisa da situação
- [ ] C) Porque o Bedrock cobra por tempo de conexão, e buscar dados previamente reduz custos
- [ ] D) Porque logs precisam ser criptografados antes de serem enviados para qualquer serviço externo

**Resposta: B) Porque a Lambda precisa fornecer contexto relevante para que o LLM faça uma análise precisa da situação**

**Justificativa:** A Lambda coleta métricas e logs e entrega esse contexto ao Bedrock; sem contexto, o LLM analisaria o incidente no escuro.
