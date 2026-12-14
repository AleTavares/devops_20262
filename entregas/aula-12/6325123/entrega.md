# Entrega — Aula 12 (TF)

**Aluno:** Lucas José Campos da Rocha
**RA:** 6325123
**Data:** 10/12/2026

## Fork do projeto

- URL: https://github.com/crocodiles128/implement_Moodle
- Commit desta entrega: https://github.com/crocodiles128/implement_Moodle/commit/80fe3624324a8ef1eab0b849898ad9f1f2d390f3
- PR do projeto: https://github.com/AleTavares/implement_Moodle/pull/10

## O que foi feito nesta aula

- Revisei os módulos `networking`, `compute` e `database` do desafio Moodle e ajustei a região para `us-east-1`.
- Fixei PostgreSQL 15.17, habilitei criptografia do RDS e removi referências a certificado/chave de cliente inexistentes no `user_data.sh`.
- `terraform fmt -check`, `terraform init -backend=false` e `terraform validate` passaram localmente.
- Completei a análise do incidente e o runbook com base nas métricas/logs fornecidos no exercício.
- Não executei `terraform plan` nem alterações no Learner Lab: não há credenciais AWS ativas neste ambiente.
- Próximo passo: validar o plano com credenciais temporárias e implementar os controles de rollback/flags no ambiente TechNova.

## Dificuldades encontradas

Sem sessão AWS, a validação fica limitada à sintaxe e consistência local do Terraform; o `plan` depende de credenciais para consultar recursos e dados da AWS. Mantive o relatório explícito sobre essa limitação.
