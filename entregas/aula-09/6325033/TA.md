# TA — Trabalho Anterior | Aula 09: Docker Registry e IA no CI/CD

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

Qual estratégia de tagging é mais adequada para um pipeline CI/CD automatizado que precisa de rastreabilidade total entre imagem e código-fonte?

- [ ] A) Tag `latest` porque é sempre atualizada automaticamente
- [ ] B) Tag com data/hora (ex: `2024-01-15-1430`) porque mostra quando foi buildada
- [x] C) Tag com Git SHA (ex: `sha-a1b2c3d`) porque vincula a imagem ao commit exato
- [ ] D) Tag com nome do branch (ex: `main`) porque identifica a origem

**Resposta: C) Tag com Git SHA (ex: `sha-a1b2c3d`) porque vincula a imagem ao commit exato**

**Justificativa:** Tag com o Git SHA vincula a imagem ao commit exato que a gerou, dando rastreabilidade total; `latest` e nome de branch mudam com o tempo.

## Questão 2

No AWS Academy Learner Lab, como o Docker se autentica no Amazon ECR para fazer push de uma imagem?

- [ ] A) Usando um usuário IAM dedicado criado especialmente para o CI
- [x] B) Com `aws ecr get-login-password` passando o token temporário para `docker login` com o usuário `AWS`
- [ ] C) Com o `GITHUB_TOKEN`, igual ao ghcr.io
- [ ] D) Sem autenticação, pois o ECR é público por padrão

**Resposta: B) Com `aws ecr get-login-password` passando o token temporário para `docker login` com o usuário `AWS`**

**Justificativa:** No Learner Lab o login no ECR usa o token temporário de `aws ecr get-login-password` passado ao `docker login` com usuário `AWS`.

## Questão 3

Em um sistema de AI PR Review com quality gates, qual é a ação correta quando a IA encontra um achado classificado como CRITICAL?

- [ ] A) Ignorar e permitir o merge, pois IA comete erros
- [ ] B) Bloquear o PR (exit 1) e exigir correção antes do merge
- [x] C) Apenas postar um comentário informativo sem bloquear
- [ ] D) Desabilitar o workflow de IA para aquele PR específico

**Resposta: C) Apenas postar um comentário informativo sem bloquear**

**Justificativa:** Achado CRITICAL em quality gate bloqueia o PR (exit 1) até a correção; ignorar anularia o propósito do gate.

## Questão 4

Qual é a principal limitação de um AI code review em comparação com o review humano?

- [ ] A) IA não consegue ler código JavaScript
- [ ] B) IA é mais lenta que humanos para analisar código
- [x] C) IA vê apenas o diff do PR, sem entender o contexto completo do sistema e decisões de negócio
- [ ] D) IA não pode postar comentários no GitHub

**Resposta: C) IA vê apenas o diff do PR, sem entender o contexto completo do sistema e decisões de negócio**

**Justificativa:** A IA enxerga o diff, mas não o contexto completo do sistema nem as decisões de negócio, por isso complementa e não substitui o review humano.

## Questão 5

Qual é a principal vantagem de publicar a imagem Docker num registry (como o Amazon ECR) em vez de buildá-la novamente no servidor de produção?

- [ ] A) A imagem fica menor automaticamente ao ser publicada
- [x] B) Garante que a mesma imagem testada no CI é a executada em produção (build once, run anywhere)
- [ ] C) Elimina a necessidade de escrever um Dockerfile
- [ ] D) O registry executa os testes automaticamente antes do deploy

**Resposta: B) Garante que a mesma imagem testada no CI é a executada em produção (build once, run anywhere)**

**Justificativa:** Publicar no registry garante build once, run anywhere: a imagem testada no CI é exatamente a que roda em produção.
