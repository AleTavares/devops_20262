# Entrega — Aula 12 (TF)

**Aluno:** Matheus Mantovani
**RA:** 1120245
**Data:** 2026-11-07

## Fork do projeto

- URL: https://github.com/Manntto/implement_Moodle
- Commit desta semana: https://github.com/Manntto/implement_Moodle/commit/7b1d9d64c0a374a632dfffb318fd5c89d5bc514a

## O que foi feito nesta aula

Nesta semana avancei no desafio técnico focando em **estratégias de rollback** para o Moodle. Criei o `docs/runbook-rollback-moodle.md` documentando o procedimento completo de rollback para a estratégia Recreate que o projeto utiliza.

O runbook cobre três cenários: rollback de container (identificar tag SHA anterior no ECR, stop/rm/run com a tag antiga), rollback de migração de banco de dados (padrão Expand-Contract para manter compatibilidade backward) e restauração de snapshot RDS (para falhas de schema).

Também defini metas de MTTR: rollback de container em menos de 2 minutos, rollback de migração em menos de 15 minutos e restauração de snapshot em menos de 30 minutos. Esses valores são baseados no que seria aceitável para um ambiente de e-learning onde turmas estão em horário de aula.

O próximo passo é provisionar a infraestrutura AWS com `terraform apply` e validar o deploy real do Moodle na nuvem, incluindo a conectividade EC2 → RDS via PostgreSQL 15.

## Dificuldades encontradas

A principal dificuldade conceitual foi entender como lidar com rollback de banco de dados em conjunto com rollback de código. No Moodle, as migrações de schema são gerenciadas pelo próprio framework, o que significa que um rollback simples de container pode deixar o banco em estado incompatível se uma migração já foi executada. A solução é o padrão Expand-Contract: sempre adicionar campos novos sem remover os antigos no mesmo deploy, e só remover os campos antigos após confirmar que a nova versão está estável em produção.
