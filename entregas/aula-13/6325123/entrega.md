# Entrega — Aula 13 (TF)

**Aluno:** Lucas José Campos da Rocha
**RA:** 6325123
**Data:** 10/12/2026

## Fork do projeto

- URL: https://github.com/crocodiles128/implement_Moodle
- Commit desta entrega: https://github.com/crocodiles128/implement_Moodle/commit/80fe3624324a8ef1eab0b849898ad9f1f2d390f3
- PR do projeto: https://github.com/AleTavares/implement_Moodle/pull/10

## O que foi feito nesta aula

- Revisei o `user_data.sh` do desafio, que instala Docker/Compose e configura o Moodle para conectar ao RDS sem colocar valores de senha no script versionado.
- Ajustei a configuração Terraform para a região `us-east-1`, PostgreSQL 15.17 e RDS criptografado.
- `terraform fmt -check`, `terraform init -backend=false` e `terraform validate` passaram; os 47 testes do desafio também passaram.
- A configuração Compose validou e a imagem foi construída; o primeiro boot continuou aplicando plugins após cinco minutos e não respondeu HTTP 200.
- Não criei nem publiquei `technova-notifications`, não rodei testes E2E nem fiz push para ECR; não havia credenciais AWS ativas.
- Próximo passo: concluir o serviço de notificações e validar deploy/health check/E2E com o Learner Lab ativo.

## Dificuldades encontradas

O challenge Moodle e a atividade do microserviço TechNova são entregáveis distintos. O código disponível neste fork atende ao primeiro, mas não contém `technova-notifications`; sem acesso ao ambiente AWS, também não pude afirmar que ECR, CD ou E2E funcionaram.
