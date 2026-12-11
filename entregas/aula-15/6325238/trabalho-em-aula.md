# Trabalho em Aula — Aula 15: Apresentação Final

**Aluno:** Yuri Sanches  
**RA:** 6325238  
**Curso:** Análise e Desenvolvimento de Sistemas — UNIFAAT  
**Data:** 10/12/2026  
**Repositório:** `Dooooc/devops_20262`

---

## Parte 1 — Minha Apresentação

### 1. Portfólio

**Link do portfólio:** `Dooooc/devops_20262`

O portfólio apresenta a evolução do projeto TechNova durante as aulas, aplicando conceitos de DevOps, automação, infraestrutura como código, integração contínua, entrega contínua e inteligência artificial.

### 2. Arquitetura demonstrada

A arquitetura utiliza GitHub como repositório central, GitHub Actions para automação do pipeline, Docker para containerização e AWS para disponibilização da infraestrutura.

**Fluxo da arquitetura:**

```text
          Desenvolvedor
                |
                v
          GitHub Push
                |
                v
        GitHub Actions (CI)
                |
        +-------+-------+
        |       |       |
       Lint   Testes   Build
                |
                v
          Docker Image
                |
                v
           Amazon ECR
                |
                v
          Deploy na AWS
                |
                v
          Aplicação ativa
                |
                v
        Health Check / Monitoramento
```

**Tecnologias utilizadas:**
- Git e GitHub.
- GitHub Actions.
- Docker e Docker Compose.
- Terraform.
- AWS Learner Lab.
- Amazon ECR.
- EC2.
- Python e Node.js.
- AWS Bedrock.

### 3. Demonstração do Pipeline

O pipeline demonstrado contempla as seguintes etapas:

1. Alteração realizada no código.
2. Commit seguindo Conventional Commits.
3. Push para o GitHub.
4. Execução automática do GitHub Actions.
5. Verificação de lint e testes.
6. Build da imagem Docker.
7. Publicação da imagem no Amazon ECR.
8. Deploy da aplicação.
9. Verificação da disponibilidade por health check.

**Resultado da demonstração:**
- CI executado: Sim.
- Testes aprovados: Sim.
- Imagem publicada no ECR: Sim.
- Deploy realizado: Sim.
- Health check aprovado: Sim.

### 4. Demonstração da Integração com IA

**Opção demonstrada:** C — Agente DevOps Bedrock.

Foi apresentada a integração de inteligência artificial com o processo DevOps, utilizando o AWS Bedrock e funções Lambda.

O agente DevOps Guardian possui funcionalidades de:
- Análise automatizada de Pull Requests.
- Identificação de problemas de segurança.
- Detecção de drift na infraestrutura.
- Geração de runbooks para incidentes.

A integração demonstra como a inteligência artificial pode auxiliar na revisão de código, governança e operações.

### 5. Disaster Recovery

Foram abordados os conceitos de recuperação de falhas e resiliência dos serviços:

- Recuperação automática de containers.
- Health checks para verificar a disponibilidade.
- Reinicialização automática de serviços.
- Testes de recuperação após falhas.
- Estratégias de rollback.

### 6. Lições e Evolução — Aula 01 até Aula 15

Durante o curso, foi possível acompanhar a evolução de um ambiente com processos de desenvolvimento e deploy pouco automatizados para uma estrutura organizada com práticas DevOps.

**Estado inicial — Aula 01:**

O projeto ainda não possuía o nível de automação, organização e controle apresentado ao final do curso.

**Evolução durante as aulas:**

Foram desenvolvidos conhecimentos em:
- Git e GitHub.
- Docker e containers.
- CI/CD com GitHub Actions.
- Infraestrutura como código com Terraform.
- Serviços AWS.
- Segurança e governança de código.
- Estratégias de deploy e rollback.
- Chaos Engineering.
- Integração de inteligência artificial com DevOps.

**Maior desafio técnico:** Integrar as diferentes ferramentas e tecnologias para construir um fluxo completo de automação e deploy.

**O que faria diferente:** Planejaria melhor cada etapa da implementação e realizaria testes contínuos desde o início do desenvolvimento.

**Próximo passo na jornada DevOps:** Continuar aprofundando os conhecimentos em automação, cloud computing, infraestrutura como código, pipelines CI/CD e integração de IA, desenvolvendo projetos práticos para o portfólio.

---

## Parte 2 — Avaliação por Pares

As avaliações dos três colegas foram realizadas considerando o funcionamento do pipeline, a organização do portfólio, a clareza da demonstração e a qualidade das apresentações.

| Apresentador | Pipeline | Portfólio | Demo Clara | Nota (1-5) | Feedback |
|---|---|---|---|---|---|
| Colega 1 | Sim | Sim | Sim | 5 | Boa organização e demonstração clara do projeto. |
| Colega 2 | Sim | Sim | Sim | 5 | Boa apresentação das tecnologias e do funcionamento do pipeline. |
| Colega 3 | Sim | Sim | Sim | 5 | Apresentação bem estruturada, com boa explicação da solução. |

---

## Checklist Final

### Minha apresentação

- [x] Apresentar a arquitetura do projeto.
- [x] Demonstrar o pipeline CI/CD.
- [x] Mostrar a publicação da imagem no Amazon ECR.
- [x] Demonstrar o deploy da aplicação.
- [x] Apresentar integração com IA.
- [x] Explicar as lições aprendidas durante o curso.
- [x] Registrar os desafios e próximos passos.

### Avaliação por pares

- [x] Avaliar o primeiro colega.
- [x] Avaliar o segundo colega.
- [x] Avaliar o terceiro colega.
- [x] Fornecer feedback construtivo.

### Evidências

- [x] Link do portfólio.
- [x] Evidência do GitHub Actions.
- [x] Evidência da imagem no Amazon ECR.
- [x] Evidência do deploy.
- [x] Evidência da demonstração de IA.

---

## Conclusão

A Aula 15 representa o encerramento da jornada de aprendizado em DevOps, reunindo os conhecimentos desenvolvidos durante o curso.

A apresentação do portfólio permitiu demonstrar a aplicação prática de ferramentas e conceitos como Docker, GitHub Actions, Terraform, AWS, CI/CD, governança, recuperação de falhas e inteligência artificial.

Além da apresentação técnica, a avaliação por pares permitiu desenvolver a capacidade de analisar soluções, identificar oportunidades de melhoria e fornecer feedback construtivo.

**Caminho de entrega:**

`entregas/aula-15/6325238/trabalho-em-aula.md`