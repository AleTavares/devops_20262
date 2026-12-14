# TA — Trabalho Anterior | Aula 06: Terraform Modules

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

**Qual é o principal benefício de usar módulos Terraform?**

- [ ] A) Módulos tornam o código mais difícil de entender
- [x] B) Módulos permitem reutilizar código e eliminar duplicação (DRY)
- [ ] C) Módulos são obrigatórios para usar Terraform com AWS
- [ ] D) Módulos substituem a necessidade de variáveis

**Resposta: B) Módulos permitem reutilizar código e eliminar duplicação (DRY)**

**Justificativa:** Módulo é reuso: a mesma infraestrutura é declarada uma vez e reaproveitada em vários ambientes, eliminando duplicação (DRY).

## Questão 2

**Qual a principal diferença entre `count` e `for_each`?**

- [ ] A) `count` é mais rápido que `for_each`
- [ ] B) `for_each` só funciona com módulos do Registry
- [x] C) `count` indexa por número (0, 1, 2); `for_each` indexa por chave nomeada
- [ ] D) `for_each` não pode ser usado com maps

**Resposta: C) `count` indexa por número (0, 1, 2); `for_each` indexa por chave nomeada**

**Justificativa:** `count` endereça por índice numérico, o que embaralha os recursos ao remover um item do meio; `for_each` endereça por chave nomeada e estável.

## Questão 3

**Em qual situação é mais recomendado usar um módulo do Terraform Registry ao invés de criar um módulo local?**

- [ ] A) Quando você quer aprender como módulos funcionam internamente
- [x] B) Quando precisa de infraestrutura padrão (VPC, RDS) com muitas opções e em produção
- [ ] C) Quando seu código tem apenas 10 linhas
- [ ] D) Quando você não tem acesso à internet

**Resposta: B) Quando precisa de infraestrutura padrão (VPC, RDS) com muitas opções e em produção**

**Justificativa:** Para infraestrutura padrão e complexa em produção, o módulo do Registry já traz opções testadas pela comunidade; módulo local vale para customização e aprendizado.

## Questão 4

**Como funciona a composição de módulos no Terraform?**

- [ ] A) Módulos não podem se comunicar entre si
- [ ] B) Você precisa usar um arquivo especial de conexão entre módulos
- [x] C) O output de um módulo é passado como input (variável) para outro módulo
- [ ] D) Módulos se conectam automaticamente por nome

**Resposta: C) O output de um módulo é passado como input (variável) para outro módulo**

**Justificativa:** Composição é ligar módulos pelos dados: o output de um (ex.: VPC) entra como variável de input do outro (ex.: EC2/RDS).
