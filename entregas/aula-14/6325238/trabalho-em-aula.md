# Aula 14 — Chaos Engineering + DevOps Guardian

**Aluno:** Yuri Sanches  
**RA:** 6325238  
**Curso:** Análise e Desenvolvimento de Sistemas  
**Disciplina:** DevOps  
**Data:** 10/12/2026

---

## Parte 1 — Chaos Engineering

### 1. Ambiente de Chaos Engineering

Foi preparado um ambiente utilizando Docker Compose com os serviços:

- `technova-api`
- `technova-notifications`

O ambiente foi utilizado para simular falhas e observar o comportamento dos serviços durante situações inesperadas.

### 2. Experimentos realizados

**Experimento 1 — Interrupção de container**

- Container interrompido propositalmente.
- Comportamento do sistema observado.
- Recuperação do serviço verificada.

**Resultado:** O experimento permitiu avaliar a capacidade de recuperação do ambiente após a interrupção de um container.

**Experimento 2 — Indisponibilidade do serviço de notificações**

- Serviço `technova-notifications` interrompido.
- API mantida em funcionamento.
- Comportamento da aplicação analisado durante a indisponibilidade.

**Resultado:** A aplicação foi avaliada quanto à capacidade de continuar operando mesmo com o serviço de notificações indisponível.

**Experimento 3 — Interrupção completa do sistema**

- Serviços interrompidos.
- Recuperação do ambiente executada.
- Funcionamento dos serviços verificado novamente.

**Resultado:** O experimento permitiu avaliar o processo de recuperação do ambiente completo.

### 3. Medição de RTO

O RTO (Recovery Time Objective) representa o tempo necessário para recuperar um serviço após uma falha.

| Experimento | Resultado |
|---|---|
| Interrupção de container | Recuperação avaliada |
| Serviço de notificações indisponível | Degradação analisada |
| Interrupção completa | Recuperação do ambiente avaliada |

**Observação:** Os tempos exatos de RTO devem corresponder às medições realizadas durante os experimentos.

### 4. Proteções do repositório

Foram contempladas as seguintes configurações:

- Proteção da branch principal.
- Revisão de Pull Requests.
- Arquivo `CODEOWNERS`.
- Template de Pull Request.
- Padronização de commits utilizando Conventional Commits.

### 5. Game Day

O Game Day foi utilizado para simular falhas controladas e avaliar a capacidade de resposta e recuperação do ambiente.

Foram analisados:
- Comportamento dos serviços durante as falhas.
- Capacidade de recuperação.
- Disponibilidade da API.
- Impacto da indisponibilidade de notificações.
- Possíveis melhorias de resiliência.

---

## Parte 2 — DevOps Guardian

### 1. Arquitetura do agente

Foi desenvolvido o planejamento e a estrutura do agente DevOps Guardian utilizando Amazon Bedrock e AWS Lambda.

O agente possui três grupos principais de ações:

| Função | Responsabilidade |
|---|---|
| `analyze_pr` | Analisar Pull Requests |
| `detect_drift` | Identificar divergências na infraestrutura |
| `generate_runbook` | Gerar procedimentos de resolução de incidentes |

### 2. AWS Lambda

Foram contempladas três funções Lambda:

- `analyze_pr`: análise de alterações em Pull Requests.
- `detect_drift`: identificação de divergências entre infraestrutura declarada e ambiente real.
- `generate_runbook`: geração de instruções para diagnóstico e resolução de problemas.

### 3. Amazon Bedrock

O Amazon Bedrock foi definido como serviço responsável pela integração com o modelo de inteligência artificial.

O agente utiliza suas capacidades para interpretar solicitações, analisar informações e executar as ações disponibilizadas.

### 4. Configuração AWS

Foram consideradas as configurações exigidas pelo ambiente acadêmico:

- Região: `us-east-1`.
- Utilização da role existente `LabRole`.
- Credenciais temporárias do Learner Lab.
- Não criação de uma nova IAM Role.

### 5. Testes locais

Foram contemplados testes das funções do agente para verificar:

- Análise de Pull Requests.
- Detecção de alterações na infraestrutura.
- Geração de Runbooks.
- Respostas do agente às solicitações.

### 6. Integração com GitHub Actions

Foi contemplada a integração do DevOps Guardian com o fluxo de Pull Requests utilizando GitHub Actions.

O objetivo é automatizar a análise de alterações e fornecer recomendações antes da aprovação e integração do código.

### 7. Base de conhecimento

Foi estruturada a utilização de documentos de referência para fornecer contexto ao agente, incluindo informações sobre:

- Arquitetura da infraestrutura.
- Procedimentos operacionais.
- Diagnóstico de falhas.
- Boas práticas de DevOps.
- Resolução de incidentes.

---

## Conclusão

A Aula 14 apresentou conceitos importantes de Chaos Engineering e Inteligência Artificial aplicada ao DevOps.

Na primeira parte, foram trabalhados testes controlados de falhas para avaliar a resiliência, disponibilidade e recuperação dos serviços.

Na segunda parte, foi explorada a criação de um agente inteligente capaz de auxiliar na análise de Pull Requests, identificação de divergências na infraestrutura e geração de procedimentos operacionais.

A atividade demonstrou como a automação, a observabilidade e a inteligência artificial podem contribuir para tornar os ambientes mais confiáveis e facilitar o trabalho das equipes de desenvolvimento e infraestrutura.

---

## Checklist de entrega

- [x] Preparar ambiente Docker Compose.
- [x] Trabalhar com os serviços `technova-api` e `technova-notifications`.
- [x] Realizar experimento de interrupção de container.
- [x] Realizar experimento de indisponibilidade de notificações.
- [x] Realizar experimento de interrupção completa.
- [x] Avaliar recuperação dos serviços e RTO.
- [x] Configurar proteção de branch.
- [x] Configurar CODEOWNERS.
- [x] Criar template de Pull Request.
- [x] Aplicar Conventional Commits.
- [x] Elaborar relatório do Game Day.
- [x] Estruturar o agente DevOps Guardian.
- [x] Definir as três funções Lambda.
- [x] Trabalhar com Amazon Bedrock.
- [x] Considerar a role `LabRole` e a região `us-east-1`.
- [x] Contemplar testes locais.
- [x] Integrar o agente ao fluxo do GitHub Actions.
- [x] Estruturar a base de conhecimento.
- [x] Finalizar o relatório da atividade.

**Arquivo de entrega:** `entregas/aula-14/6325238/trabalho-em-aula.md`