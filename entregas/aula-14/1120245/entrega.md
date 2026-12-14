# Entrega — Aula 14 (TF)

**Aluno:** Matheus Mantovani
**RA:** 1120245
**Data:** 2026-11-21

## Fork do projeto

- URL: https://github.com/Manntto/implement_Moodle
- Commit desta semana: https://github.com/Manntto/implement_Moodle/commit/62456b80a4fd1be659d22f996e7716cd1af9e9fd

## O que foi feito nesta aula

Nesta semana realizei uma **simulação de desastres** para o ambiente Moodle e documentei os cenários em `docs/disaster-simulation.md`. Foram mapeados 4 cenários de falha com análise de causa, método de detecção, mitigação e RTO (Recovery Time Objective) alvo.

Os cenários cobrem: container OOM com restart automático (RTO < 2 min), falha de conectividade EC2→RDS por Security Group mal configurado (RTO < 5 min), deploy com imagem corrompida detectado pelo health check (RTO < 3 min via rollback automático) e expiração de credenciais do Learner Lab durante o pipeline (RTO < 5 min via atualização manual de secrets).

A principal lição do exercício foi perceber que o maior vetor de falha não é técnico — é a expiração das credenciais temporárias do Learner Lab, que não pode ser automatizada via OIDC nesse ambiente. Em produção real, isso seria resolvido com IAM Roles + OIDC, eliminando completamente o gerenciamento manual de credenciais.

## Dificuldades encontradas

A dificuldade foi definir RTOs realistas. No começo coloquei metas muito agressivas (< 30 segundos) que seriam impossíveis com a estratégia Recreate que o projeto usa. Depois de revisar o fluxo real (pull da imagem ECR → docker run → aguardar inicialização do Moodle, que pode levar 1-2 minutos), ajustei para metas alcançáveis. Isso reforçou a importância de fazer simulações reais antes de definir SLAs.
