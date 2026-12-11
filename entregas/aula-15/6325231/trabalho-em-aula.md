# Trabalho em Aula — Aula 15: Apresentação Final

**Aluno:** Andreyh Rodrigues de Souza
**RA:** 6325231
**Data:** Aula 15 (registro entregue em 10/12/2026)

## Minha Apresentação

- **Link do portfólio (público):** https://github.com/Andreyh117/unifaat-devops-portfolio
- **Resumo da arquitetura demonstrada:** a TechNova API (Node.js/Express) evoluiu de um container local (aula 01) para dois microserviços (`technova-api` e `technova-notifications`) empacotados em Docker multi-stage, publicados no **Amazon ECR** e implantados em EC2 no **AWS Academy Learner Lab**. A infraestrutura é provisionada com **Terraform** (VPC, subnets, Security Groups, EC2 com `LabInstanceProfile`, RDS), com state remoto no S3 e lock. Tudo é orquestrado por **GitHub Actions**.

  ```
  [Dev Push] → [GitHub Actions CI] → [Docker Build] → [Push no Amazon ECR] → [Deploy staging → production] → [App Running]
                      ↓                                                                  ↓
          [Lint + Testes + E2E]                                               [Health check + rollback por tag]
                      ↓
             [IA Review no PR]
  ```
- **Pipeline demonstrado (CI → Amazon ECR → deploy):** um push na `main` dispara lint, testes (cobertura acima de 80%) e o E2E com os dois serviços. Em seguida, o build publica a imagem no ECR com tag imutável `sha-<commit>`. O CD aplica o Terraform em **staging**, valida o `/health` e só então promove para **production**. Também mostrei o **rollback** por `image_tag` e o **destroy** controlado ao fim da sessão do Lab.
- **Integração de IA demonstrada (A/B/C):** **Opção A — review de PR com IA.**
  - O quality gate (aula 09) bloqueia o merge quando há achados CRITICAL.
  - O **DevOps Guardian** (aula 14) comenta cada PR com findings no formato `arquivo:linha`.
  - A arquitetura do agente Bedrock (opção C) está pronta e validada no Terraform. Como o Learner Lab bloqueia o Bedrock, o review roda no modo de fallback local.
- **Maior lição da jornada Aula 01 → 15:** **automatizar é o que torna as boas práticas reais.**
  - Na aula 01, eu subia um container à mão.
  - Hoje, cada mudança passa por revisão, testes, varredura de segurança e deploy reproduzível, com rollback testado.
  - O que mais me marcou foi aprender a **desconfiar e medir**: os experimentos de chaos mostraram que "o Docker reinicia sozinho" não vale para todo tipo de falha, e o próprio agente de IA precisou ser corrigido depois de gerar falsos positivos. Ferramentas ajudam muito, mas a responsabilidade pelo que vai para produção continua sendo de quem faz o merge.

## Avaliação por Pares

Fiz a troca de avaliações com os três colegas que sentam perto de mim. O retorno foi **positivo** de forma unânime, com notas **entre 4 e 5**. Registro abaixo com base no que foi conversado em sala; as notas exatas de cada um não foram anotadas.

| Apresentador | Pipeline | Portfólio | Demo Clara | Nota (1-5) | Feedback |
|--------------|----------|-----------|------------|------------|----------|
| Lucas | — | — | — | 4 a 5 | Avaliação positiva |
| Grazi | — | — | — | 4 a 5 | Avaliação positiva |
| Fábio | — | — | — | 4 a 5 | Avaliação positiva |
