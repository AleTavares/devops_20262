# Trabalho em Aula — Aula 14: Disaster Simulation, Code Review e Agente Bedrock

**Aluno:** Matheus Mantovani  
**RA:** 1120245  
**Data:** 2026-11-21

---

## Questões

### Questão 1 — Por que "quebrar de propósito" é necessário?

Ter restart policies e health checks configurados não garante que o sistema se recupera de uma falha real — apenas indica que o mecanismo existe. A única forma de ter certeza é provocar a falha de forma controlada e observar o comportamento real. Chaos Engineering aplica o método científico à resiliência: define uma hipótese ("o container deve reiniciar em menos de 30 segundos"), executa o experimento (mata o container intencionalmente), mede o resultado e compara com a hipótese. Sem isso, estamos apenas acreditando que o sistema é resiliente, não provando.

### Questão 2 — Diferença entre RTO e MTTR

O **RTO** (Recovery Time Objective) é uma *meta* — o tempo máximo aceitável de indisponibilidade definido antes do incidente. O **MTTR** (Mean Time To Recovery) é um *resultado medido* na prática — o tempo médio real de recuperação observado nos incidentes. O Game Day existe exatamente para comparar os dois: se o RTO é 60 segundos mas o MTTR medido é 4 minutos, há um gap de resiliência que precisa ser endereçado. Ter apenas o RTO definido sem medir o MTTR é uma falsa sensação de segurança.

### Questão 3 — Governance de repositório: por que é necessário?

Quando a equipe cresce, sem governance o código entra sem revisão, PRs ficam inconsistentes e commits viram caos. Os mecanismos principais são: Branch Protection (impede push direto para main, exige PR + CI verde), CODEOWNERS (define automaticamente quem revisa cada área), PR Template (padroniza as informações de todo PR), Conventional Commits (mensagens semânticas verificáveis por automação) e CONTRIBUTING.md (guia para novos contribuidores). Juntos eles garantem que qualquer mudança passa por revisão e segue padrões consistentes independente de quem fez o commit.

### Questão 4 — Conventional Commits e automação

O formato `tipo(escopo): descrição` torna o histórico legível e permite automação. Um workflow de CI pode validar o formato de cada commit e rejeitar PRs com mensagens fora do padrão. Além disso, ferramentas como `semantic-release` conseguem gerar changelog e incrementar versões automaticamente baseadas nos tipos de commits — `feat:` gera minor bump, `fix:` gera patch bump, `feat!:` gera major bump. Isso elimina a necessidade de decidir manualmente qual versão publicar a cada release.

---

## Reflexão da Aula

A aula 14 fecha o ciclo iniciado na aula 10: se o pipeline automatiza o deploy, o Chaos Engineering prova que a automação funciona sob pressão real. No projeto Moodle, o maior cenário de risco identificado na simulação de desastres foi a expiração de credenciais do Learner Lab — um problema não-técnico que interrompe o pipeline. Em produção real isso seria resolvido com OIDC, mas no Lab exige intervenção manual. A governance de repositório (Branch Protection + Conventional Commits) também seria essencial quando o projeto crescesse para múltiplos contribuidores — garante que o histórico permaneça limpo e rastreável, que é o ponto de partida de qualquer investigação de incidente.
