# TA — Trabalho Anterior | Aula 03: Terraform e Segurança AWS (IAM)

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

Qual é o principal benefício da Infraestrutura como Código (IaC) em comparação com a criação manual de recursos pelo Console AWS?

- [ ] A) IaC é mais rápida porque não precisa de autenticação na AWS
- [x] B) IaC torna a infraestrutura documentada, reproduzível, versionável e auditável — se algo der errado, o código permite recriar tudo de forma idêntica
- [ ] C) IaC funciona apenas para S3, não para outros serviços AWS
- [ ] D) IaC elimina a necessidade de ter uma conta na AWS

**Resposta: B) IaC torna a infraestrutura documentada, reproduzível, versionável e auditável — se algo der errado, o código permite recriar tudo de forma idêntica**

**Justificativa:** Com IaC a infraestrutura fica em código versionado: documentada, reproduzível, auditável e recriável de forma idêntica.

## Questão 2

No fluxo do Terraform, qual é o propósito do comando `terraform plan`?

- [ ] A) Criar os recursos na nuvem imediatamente
- [x] B) Mostrar exatamente o que será criado, alterado ou destruído ANTES de executar, permitindo revisão e evitando surpresas
- [ ] C) Fazer backup dos recursos existentes
- [ ] D) Verificar se a conta AWS tem créditos suficientes

**Resposta: B) Mostrar exatamente o que será criado, alterado ou destruído ANTES de executar, permitindo revisão e evitando surpresas**

**Justificativa:** O `terraform plan` é a prévia do que será criado, alterado ou destruído, permitindo revisar antes do `apply`.

## Questão 3

Na TechNova, o estagiário precisa apenas visualizar objetos no bucket S3 `technova-dados`. Qual abordagem segue o princípio do menor privilégio?

- [ ] A) Dar ao estagiário `AdministratorAccess` — assim ele nunca terá problemas de permissão
- [ ] B) Dar ao estagiário `AmazonS3FullAccess` — assim ele pode acessar qualquer bucket
- [x] C) Criar uma policy customizada que permite apenas `s3:GetObject` e `s3:ListBucket` no recurso `arn:aws:s3:::technova-dados` e `arn:aws:s3:::technova-dados/*`
- [ ] D) Compartilhar a access key root com o estagiário — é mais fácil

**Resposta: C) Criar uma policy customizada que permite apenas `s3:GetObject` e `s3:ListBucket` no recurso `arn:aws:s3:::technova-dados` e `arn:aws:s3:::technova-dados/*`**

**Justificativa:** Menor privilégio é conceder só o necessário: ler objetos daquele bucket específico, sem acesso administrativo nem a outros buckets.

## Questão 4

Por que usar IAM Roles (com credenciais temporárias) é melhor que usar access keys fixas para comunicação entre serviços AWS (ex: EC2 acessando S3)?

- [ ] A) Roles são mais baratos que access keys
- [x] B) Roles geram credenciais temporárias com rotação automática — se vazarem, expiram rapidamente. Access keys são permanentes e, se vazarem, dão acesso até serem manualmente revogadas
- [ ] C) Access keys não funcionam com S3
- [ ] D) Roles permitem mais ações que access keys

**Resposta: B) Roles geram credenciais temporárias com rotação automática — se vazarem, expiram rapidamente. Access keys são permanentes e, se vazarem, dão acesso até serem manualmente revogadas**

**Justificativa:** Roles usam credenciais temporárias com rotação automática; se vazarem, expiram rápido, diferente de access keys permanentes.
