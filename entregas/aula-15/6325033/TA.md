# TA — Trabalho Anterior | Aula 15: Apresentação Final

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

Na demo do pipeline, qual é a ordem correta das etapas que você vai mostrar end-to-end?

- [ ] A) Deploy → build → testes → push para o registry
- [x] B) Push de código → CI (lint/test/build) → push da imagem no **Amazon ECR** → deploy
- [ ] C) Build local → cópia manual para o servidor → restart
- [ ] D) Apenas `docker compose up` na máquina local

**Resposta: B) Push de código → CI (lint/test/build) → push da imagem no **Amazon ECR** → deploy**

**Justificativa:** A demo mostra a esteira na ordem real: push do código, CI com lint/test/build, push da imagem no ECR e deploy.

## Questão 2

Durante a apresentação, qual registry de imagens o seu pipeline usa e em qual ambiente ele roda?

- [ ] A) Docker Hub público, em conta pessoal AWS
- [x] B) **Amazon ECR**, no **AWS Academy Learner Lab** (`us-east-1`, credenciais temporárias)
- [ ] C) ghcr.io (registry alternativa fora do padrão do curso), sem relação com a AWS
- [ ] D) Nenhum — a imagem fica só no runner do CI

**Resposta: B) **Amazon ECR**, no **AWS Academy Learner Lab** (`us-east-1`, credenciais temporárias)**

**Justificativa:** O pipeline do curso publica no Amazon ECR rodando no AWS Academy Learner Lab, em `us-east-1` com credenciais temporárias.

## Questão 3

Se a sessão do Learner Lab expirar bem no meio da sua demo, qual é a atitude mais adequada (DevOps na prática)?

- [ ] A) Encerrar a apresentação, pois nada mais funciona
- [ ] B) Recriar toda a infraestrutura do zero na hora
- [x] C) Explicar o que deveria acontecer e recorrer ao **plano B** (vídeo/screenshots)
- [ ] D) Pedir para outro aluno apresentar no seu lugar

**Resposta: C) Explicar o que deveria acontecer e recorrer ao **plano B** (vídeo/screenshots)**

**Justificativa:** Sessão expirada na demo se resolve com transparência e plano B — vídeo ou screenshots do pipeline funcionando.

## Questão 4

Qual integração de IA você consegue demonstrar no seu fluxo, entre as que o curso cobriu?

- [ ] A) Nenhuma — IA não faz parte do curso
- [ ] B) Apenas autocompletar de código no editor
- [x] C) Review automático de PR, geração/validação de IaC ou um agente DevOps com **AWS Bedrock**
- [ ] D) Treinar um modelo de ML do zero durante a demo

**Resposta: C) Review automático de PR, geração/validação de IaC ou um agente DevOps com **AWS Bedrock****

**Justificativa:** As integrações de IA do curso são review automático de PR, geração/validação de IaC e agente DevOps com Bedrock.

## Questão 5

Para a narrativa de evolução (Aula 01 → 15), o que demonstra melhor seu aprendizado?

- [ ] A) Afirmar que tudo sempre funcionou perfeitamente
- [x] B) Contar o estado inicial, o que mudou e o maior desafio real que você superou
- [ ] C) Listar apenas as ferramentas, sem contexto
- [ ] D) Omitir os problemas enfrentados durante o curso

**Resposta: B) Contar o estado inicial, o que mudou e o maior desafio real que você superou**

**Justificativa:** A narrativa convincente mostra a evolução: estado inicial, o que mudou ao longo das aulas e o maior desafio real superado.
