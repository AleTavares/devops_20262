# TA — Trabalho Anterior | Aula 10: Terraform Automatizado e CD Pipelines

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

No fluxo GitOps para Terraform, qual evento dispara o `terraform apply`?

- [ ] A) Abertura de um Pull Request com modificações em arquivos `.tf`
- [ ] B) Comentário de aprovação ("LGTM") no Pull Request
- [x] C) Merge do Pull Request na branch `main`
- [ ] D) Push direto na branch `main` sem Pull Request

**Resposta: C) Merge do Pull Request na branch `main`**

**Justificativa:** No GitOps o PR dispara o `plan` para revisão e o merge na `main` é o evento que dispara o `apply`.

## Questão 2

Por que o padrão OIDC é preferível a access keys permanentes em produção para autenticar GitHub Actions na AWS?

- [ ] A) Porque OIDC é mais rápido para autenticar
- [x] B) Porque OIDC gera credenciais temporárias, eliminando chaves permanentes que podem vazar
- [ ] C) Porque OIDC funciona sem internet
- [ ] D) Porque OIDC permite acesso a todos os serviços AWS sem restrição

**Resposta: B) Porque OIDC gera credenciais temporárias, eliminando chaves permanentes que podem vazar**

**Justificativa:** OIDC troca um token de curta duração por credenciais temporárias, eliminando access keys permanentes que podem vazar.

## Questão 3

Qual é a principal desvantagem da estratégia de deploy Recreate em comparação com Blue-Green?

- [ ] A) Recreate é mais complexa de implementar
- [ ] B) Recreate não permite usar Docker
- [x] C) Recreate causa downtime inevitável entre parar o container antigo e iniciar o novo
- [ ] D) Recreate não funciona com GitHub Actions

**Resposta: C) Recreate causa downtime inevitável entre parar o container antigo e iniciar o novo**

**Justificativa:** Recreate para o container antigo antes de subir o novo, então existe downtime inevitável nesse intervalo.

## Questão 4

Em um pipeline CD unificado (CI→Build→Push→Deploy), o que acontece se o job de testes falhar?

- [ ] A) O deploy acontece mesmo assim, mas com um aviso
- [ ] B) Apenas o push para o registry é pulado, mas o deploy ocorre
- [x] C) Todos os jobs seguintes (build, push, deploy) são cancelados — nada é deployado
- [ ] D) O pipeline reinicia automaticamente até os testes passarem

**Resposta: C) Todos os jobs seguintes (build, push, deploy) são cancelados — nada é deployado**

**Justificativa:** No pipeline unificado os jobs são encadeados: se o teste falha, build, push e deploy são cancelados e nada chega a produção.
