# Entrega — Aula 11 (TF)

**Aluno:** Lucas José Campos da Rocha
**RA:** 6325123
**Data:** 10/12/2026

## Fork do projeto

- URL: https://github.com/crocodiles128/implement_Moodle
- Commit desta entrega: https://github.com/crocodiles128/implement_Moodle/commit/80fe3624324a8ef1eab0b849898ad9f1f2d390f3
- PR do projeto: https://github.com/AleTavares/implement_Moodle/pull/10

## O que foi feito nesta aula

- Reaproveitei o fork do desafio Moodle já iniciado e revisei os módulos Terraform, o `user_data.sh` e a documentação de arquitetura.
- Alinhei a região padrão com `us-east-1`, fixei PostgreSQL 15.17, habilitei criptografia do RDS e removi referências a certificados cliente inexistentes.
- Validei `docker compose config`, `terraform fmt`, `terraform init -backend=false`, `terraform validate` e os 47 testes Python.
- Construí e iniciei a stack local; o PostgreSQL ficou saudável, mas o instalador do Moodle ainda processava plugins depois de cinco minutos e a URL não respondeu HTTP 200.
- O ALB e o traffic switch Blue/Green não foram provisionados: não havia credenciais ativas do AWS Learner Lab.
- Próximo passo: concluir a inicialização local e validar a estratégia de deploy em ambiente AWS autorizado.

## Dificuldades encontradas

O primeiro boot do Moodle executa uma instalação extensa no banco e não ficou pronto no intervalo de cinco minutos observado. Sem sessão AWS ativa, também não foi possível validar o ALB ou o plano Terraform remoto; não registrei esses itens como concluídos.
