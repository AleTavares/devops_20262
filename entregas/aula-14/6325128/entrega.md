# Entrega — Aula 14 (TF)

**Aluno:** Felipe Damasceno
**RA:** 6325128
**Data:** 03/12/2026

## Fork do projeto

- URL: https://github.com/FelipeDesda/implement_Moodle
- Commit desta semana: https://github.com/FelipeDesda/implement_Moodle/commit/f941440df8b7ed11d77fb0b13201ea948357a7b5

## O que foi feito nesta aula

Foram implementados os dois entregáveis que faltavam. O workflow terraform-plan.yml saiu de stub vazio para funcional, com todos os steps exigidos: credenciais AWS, init, fmt, validate, plan e publicação do resultado como comentário na PR. A Kiro Spec do módulo networking foi criada com os três arquivos obrigatórios (requirements, design, tasks), documentando decisões como a ausência de NAT Gateway e o isolamento do RDS em subnets privadas. O .gitignore foi corrigido para parar de bloquear a pasta .kiro/, o que teria impedido a Spec de chegar ao repositório. Tudo foi commitado com mensagem semântica (feat:), mantendo o histórico organizado.

## Dificuldades encontradas

Nas primeiras tentavias sempre é encontrado um erro inesperado, com a ajuda da IA consegui indentificar o problema e resolvê-lo.