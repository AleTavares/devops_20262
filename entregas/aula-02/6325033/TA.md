# TA — Trabalho Anterior | Aula 02: Docker Compose e IA como Copiloto

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

No relato do Rafael, qual é a principal vantagem do Docker Compose sobre a abordagem de múltiplos comandos `docker run` manuais?

- [ ] A) Docker Compose é mais rápido que `docker run` em termos de performance
- [x] B) Docker Compose permite declarar todos os serviços, redes e volumes em um único arquivo YAML versionável, substituindo dezenas de comandos manuais propensos a erro
- [ ] C) Docker Compose não precisa de Docker instalado na máquina
- [ ] D) Docker Compose cria máquinas virtuais em vez de containers

**Resposta: B) Docker Compose permite declarar todos os serviços, redes e volumes em um único arquivo YAML versionável, substituindo dezenas de comandos manuais propensos a erro**

**Justificativa:** O Compose declara serviços, redes e volumes em um único YAML versionável, eliminando a sequência manual de comandos `docker run` propensa a erro.

## Questão 2

Sobre volumes no Docker Compose, qual afirmação é verdadeira?

- [ ] A) Volumes são desnecessários porque o PostgreSQL salva dados automaticamente mesmo sem eles
- [ ] B) O comando `docker compose down` sempre apaga os volumes e seus dados
- [x] C) Volumes nomeados persistem dados entre `docker compose down` e `up`, garantindo que dados do banco não sejam perdidos quando containers são recriados
- [ ] D) Bind mounts e named volumes são a mesma coisa, apenas com nomes diferentes

**Resposta: C) Volumes nomeados persistem dados entre `docker compose down` e `up`, garantindo que dados do banco não sejam perdidos quando containers são recriados**

**Justificativa:** Volume nomeado sobrevive ao `docker compose down` (sem `-v`) e ao `up` seguinte, então os dados do PostgreSQL não se perdem ao recriar o container.

## Questão 3

Qual é o papel correto da IA generativa (como Kiro) no fluxo de trabalho DevOps?

- [ ] A) Substituir completamente o engenheiro DevOps, que não precisa mais validar configurações
- [x] B) Atuar como copiloto — acelerar a geração de configurações e sugerir melhorias, mas o profissional mantém a responsabilidade de validar e decidir
- [ ] C) Apenas documentar código existente, sem capacidade de gerar novas configurações
- [ ] D) Funcionar apenas em ambientes de produção, não em desenvolvimento local

**Resposta: B) Atuar como copiloto — acelerar a geração de configurações e sugerir melhorias, mas o profissional mantém a responsabilidade de validar e decidir**

**Justificativa:** A IA acelera a geração de configurações como copiloto, mas quem valida, testa e decide é o profissional.

## Questão 4

Ao utilizar IA para gerar um arquivo `docker-compose.yml`, qual é a melhor prática?

- [ ] A) Aceitar o output diretamente sem verificação, pois a IA não comete erros
- [ ] B) Nunca usar IA para infraestrutura, apenas para código de aplicação
- [x] C) Validar a sintaxe YAML, verificar se as imagens existem, testar localmente com `docker compose up`, e confirmar que segue as boas práticas do projeto
- [ ] D) Usar o output da IA apenas como documentação, reescrevendo tudo manualmente

**Resposta: C) Validar a sintaxe YAML, verificar se as imagens existem, testar localmente com `docker compose up`, e confirmar que segue as boas práticas do projeto**

**Justificativa:** Output de IA precisa ser validado: sintaxe, existência das imagens, teste local com `docker compose up` e aderência às boas práticas do projeto.
