# Entrega — Aula 12 (TF)

**Aluno:** Sirlande Martins de Oliveira Junior
**RA:** 6325269
**Data:** 09/12/2026

## Fork do projeto

- URL: https://github.com/Sir-Jr/implement_Moodle
- Commit desta semana: https://github.com/Sir-Jr/implement_Moodle/commit/266921b

## O que foi feito nesta aula

Nesta etapa, comecei pelo planejamento em vez de sair codando. O código desta etapa entrou no fork em 02/12. Li o enunciado da prova, o `CHALLENGE.md` e o template e
montei uma tabela com as divergências entre eles (tipo da EC2, perfil IAM, número de subnets, gatilho do plan, outputs e
secrets), decidindo seguir sempre a prova. Depois escrevi o `docs/architecture-design.md`, com o diagrama da solução na
AWS, porque ele é o contrato do projeto e o entregável eliminatório. A partir desse documento, gerei no Kiro a Spec do
módulo `networking` (Requirements, Design e Tasks) e a revisei antes de implementar. Por fim, implementei o módulo
`networking`: VPC `10.0.0.0/16`, duas subnets públicas e duas privadas em AZs diferentes, Internet Gateway, route
tables, o `sg-app` (80 público e 22 só de um IP /32, opcional) e o `sg-db` (5432 só a partir do `sg-app`), com os
outputs que os outros módulos usam. O `terraform fmt` e o `validate` passaram. Ainda faltavam os módulos `database` e
`compute`, que eram o próximo passo.

## Dificuldades encontradas

A Spec que o Kiro gerou veio com erros técnicos e precisou de 12 ajustes manuais, como security groups desenhados dentro
das subnets e uma validação de SSH que só recusava o texto exato `0.0.0.0/0` (aceitava, por exemplo, `10.0.0.0/0`). Tratei cada ajuste como uma decisão registrada, com o motivo, em vez
de aceitar o texto gerado. Outra dificuldade foi que o template e a prova pedem coisas diferentes (`t3.medium` com
`LabRole` no template, `t3.micro` com `LabInstanceProfile` na prova), e o `.gitignore` do template ignorava a pasta
`.kiro/`, onde a Spec precisa ficar. Resolvi seguindo a prova e liberando só `.kiro/specs/` no `.gitignore`.
