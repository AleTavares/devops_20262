# TA — Trabalho Anterior | Aula 08: GitHub Actions: CI Completo com Secrets

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

**O que dispara a execução de um workflow do GitHub Actions?**

- [ ] A) O workflow é executado automaticamente a cada 5 minutos pelo GitHub
- [x] B) Eventos configurados no campo `on:` do YAML, como push, pull_request ou workflow_dispatch
- [ ] C) O desenvolvedor precisa clicar em "Run" na UI do GitHub para cada execução
- [ ] D) O workflow só executa quando um administrador do repositório faz deploy

**Resposta: B) Eventos configurados no campo `on:` do YAML, como push, pull_request ou workflow_dispatch**

**Justificativa:** Workflow dispara pelos eventos declarados no `on:` do YAML, como `push`, `pull_request` e `workflow_dispatch`.

## Questão 2

**Qual é a função da keyword `needs` em um workflow multi-stage?**

- [ ] A) Define quais secrets o job precisa para executar
- [ ] B) Indica quais runners são necessários para o job
- [x] C) Cria dependência entre jobs — o job só executa se os jobs listados em `needs` passarem
- [ ] D) Define quantas vezes o job deve ser executado (retry count)

**Resposta: C) Cria dependência entre jobs — o job só executa se os jobs listados em `needs` passarem**

**Justificativa:** `needs` cria a dependência entre jobs: o job dependente só roda se os jobs listados terminarem com sucesso.

## Questão 3

**Onde devem ser armazenadas credenciais AWS (access key e secret key) para uso em GitHub Actions?**

- [ ] A) No arquivo `.env` commitado no repositório, pois o GitHub mascara automaticamente
- [ ] B) Como variáveis de ambiente definidas no `runs-on` do job
- [x] C) Em GitHub Secrets (Settings → Secrets), referenciadas com `${{ secrets.NAME }}`
- [ ] D) Diretamente no YAML do workflow, em um campo `credentials:`

**Resposta: C) Em GitHub Secrets (Settings → Secrets), referenciadas com `${{ secrets.NAME }}`**

**Justificativa:** Credencial vai em GitHub Secrets e é referenciada como `${{ secrets.NAME }}`, nunca commitada no repositório ou escrita no YAML.

## Questão 4

**Qual é o propósito de environments com approval gates no GitHub Actions?**

- [ ] A) Acelerar o pipeline fazendo jobs rodarem em paralelo
- [x] B) Garantir que deploys para ambientes sensíveis (como produção) requeiram aprovação humana antes de executar
- [ ] C) Permitir que secrets sejam visíveis nos logs para debugging
- [ ] D) Criar cópias do repositório em diferentes servidores

**Resposta: B) Garantir que deploys para ambientes sensíveis (como produção) requeiram aprovação humana antes de executar**

**Justificativa:** Environment com approval gate exige aprovação humana antes do deploy em ambiente sensível, como produção.
