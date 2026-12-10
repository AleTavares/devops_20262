# Entrega — Aula 14 (TF)

**Aluno:** Lucas José Campos da Rocha
**RA:** 6325123
**Data:** 10/12/2026

## Fork do projeto

- URL: https://github.com/crocodiles128/implement_Moodle
- Commit desta entrega: https://github.com/crocodiles128/implement_Moodle/commit/80fe3624324a8ef1eab0b849898ad9f1f2d390f3
- PR do projeto: https://github.com/AleTavares/implement_Moodle/pull/10

## O que foi feito nesta aula

- Corrigi o workflow Terraform para pular a validação de forma compatível quando ainda não há configuração, sem condição `hashFiles` no nível do job.
- Ajustei o lint Docker para falhar em erros, mantendo warnings visíveis; alinhei os recursos Terraform com `us-east-1` e criptografia RDS.
- Completei o documento de arquitetura e removi variáveis de certificado cliente apontadas para arquivos inexistentes no bootstrap.
- `terraform fmt`, `terraform validate` e os 47 testes locais passaram; o comando hadolint terminou sem erros no limiar configurado.
- Não executei Game Day, configurei branch protection nem implementei/agendei agente Bedrock nesta entrega.
- Próximo passo: validar os workflows no GitHub e, com credenciais AWS, executar o plano e a integração Bedrock com `LabRole`.

## Dificuldades encontradas

Não há credenciais AWS Learner Lab neste ambiente; portanto, drift real, Bedrock, Lambdas e execução do plano não puderam ser verificados. O primeiro boot local do Moodle também não concluiu a instalação de plugins em cinco minutos.
