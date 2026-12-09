# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Sirlande Martins de Oliveira Junior
**RA:** 6325269
**Data de entrega:** 09/12/2026

## Fork do Desafio

- URL do fork: https://github.com/Sir-Jr/implement_Moodle
- Branch principal com a solução: `feature/terraform-aws` (sem merge na `main`; a [PR #1](https://github.com/Sir-Jr/implement_Moodle/pull/1) fica aberta para o comentário do plan)
- Commit final: https://github.com/Sir-Jr/implement_Moodle/commit/7945f7fb726516295aa0e4c114a16f36700157ba (tag [`prova-p2-entrega`](https://github.com/Sir-Jr/implement_Moodle/tree/prova-p2-entrega))
- Guia de avaliação, com o passo a passo para conferir a prova: [README, seção "Guia de avaliação (para o professor)"](https://github.com/Sir-Jr/implement_Moodle/tree/prova-p2-entrega#guia-de-avaliação-para-o-professor)

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.
> Os links apontam para a tag `prova-p2-entrega`, que congela o estado entregue.

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: [e11b-moodle-local-dashboard.png](https://github.com/Sir-Jr/implement_Moodle/blob/prova-p2-entrega/docs/img/evidencias/e11b-moodle-local-dashboard.png) e [`docker compose ps` com os contêineres healthy](https://github.com/Sir-Jr/implement_Moodle/blob/prova-p2-entrega/docs/img/evidencias/e11b-docker-compose-ps.png)

### Entregável 2 — Terraform
- [x] Módulo `networking`: [terraform/modules/networking](https://github.com/Sir-Jr/implement_Moodle/tree/prova-p2-entrega/terraform/modules/networking)
- [x] Módulo `compute` (com `user_data.sh`): [terraform/modules/compute](https://github.com/Sir-Jr/implement_Moodle/tree/prova-p2-entrega/terraform/modules/compute)
- [x] Módulo `database` (RDS privado): [terraform/modules/database](https://github.com/Sir-Jr/implement_Moodle/tree/prova-p2-entrega/terraform/modules/database)
- [x] Screenshot `terraform validate`: [e11-terraform-fmt-validate.png](https://github.com/Sir-Jr/implement_Moodle/blob/prova-p2-entrega/docs/img/evidencias/e11-terraform-fmt-validate.png)
- [x] Screenshot `terraform plan` sem erros: [e12-pr-comentario-plan-fim.png](https://github.com/Sir-Jr/implement_Moodle/blob/prova-p2-entrega/docs/img/evidencias/e12-pr-comentario-plan-fim.png) ("Plan: 18 to add, 0 to change, 0 to destroy")

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: [docs/architecture-design.md](https://github.com/Sir-Jr/implement_Moodle/blob/prova-p2-entrega/docs/architecture-design.md)

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: [.github/workflows/terraform-plan.yml](https://github.com/Sir-Jr/implement_Moodle/blob/prova-p2-entrega/.github/workflows/terraform-plan.yml)
- [x] Screenshot ou link da execução no GitHub Actions: [comentário do plan na PR #1](https://github.com/Sir-Jr/implement_Moodle/pull/1#issuecomment-7540937980), [execução do Terraform Plan](https://github.com/Sir-Jr/implement_Moodle/actions/runs/48232923144) e [screenshot do comentário](https://github.com/Sir-Jr/implement_Moodle/blob/prova-p2-entrega/docs/img/evidencias/e12-pr-comentario-plan-inicio.png)

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: [.kiro/specs/networking](https://github.com/Sir-Jr/implement_Moodle/tree/prova-p2-entrega/.kiro/specs/networking)
- [x] Screenshot do Kiro Workflow: [e9-kiro-workflow-investigate-concluido.png](https://github.com/Sir-Jr/implement_Moodle/blob/prova-p2-entrega/docs/img/evidencias/e9-kiro-workflow-investigate-concluido.png)
- [x] Descrição: Executei a recipe `investigate` do Kiro Workflows (passo único, agente `wf-planner`, somente leitura) para diagnosticar por que o Moodle local abria o instalador web em vez de conectar ao PostgreSQL. O workflow identificou corretamente a causa raiz: a imagem não tem entrypoint que gere o `config.php` a partir das variáveis `MOODLE_DATABASE_*`. Rejeitei duas conclusões: a de que o volume nomeado apagaria o código, desmentida pelo deploy na AWS, e o entrypoint sugerido, que quebraria a instalação na EC2. O diagnóstico confirmou a instalação via CLI que adotamos no `user_data.sh`.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando: [parte 1](https://github.com/Sir-Jr/implement_Moodle/blob/prova-p2-entrega/docs/img/evidencias/e10-pytest-v-parte1.png) e [parte 2 (65 passed)](https://github.com/Sir-Jr/implement_Moodle/blob/prova-p2-entrega/docs/img/evidencias/e10-pytest-v-parte2.png)
- [x] Commits semânticos presentes: [histórico de commits](https://github.com/Sir-Jr/implement_Moodle/commits/prova-p2-entrega)

## Observações

Quando eu comecei a olhar o enunciado, percebi que não dava pra sair codando direto. Tinha muita coisa que batia de frente com o template e com as limitações do Learner Lab. Então eu parei, montei uma SPEC bem seca (Requirements → Design → Tasks), quebrei tudo em blocos pequenos e fiz uma tabela de decisões (D01 a D24). Cada decisão eu registrei antes de pedir qualquer coisa pro agente ( Claude versão Opus 5.5).

A arquitetura ficou assim: VPC própria com 2 subnets públicas e 2 privadas em AZs diferentes. A EC2 t3.micro ficou na subnet pública rodando o Moodle em Docker. O RDS PostgreSQL 15 ficou nas privadas, sem acesso público e com TLS obrigatório. O security group do banco só aceita 5432 vindo do sg-app. SSH só entra se eu passar um IP /32. Senhas todas como sensitive e nunca vão pro Git. No documento de arquitetura eu liguei cada requisito do enunciado ao trecho de código e à forma de verificar.

Alguns pontos me deram dor de cabeça mesmo. O enunciado pedia saída irrestrita no sg-app, então deixei. Mas eu testei a versão restrita (só 443, 80 e 5432) no Lab em 08/12 e documentei como evolução. Onde a prova e o template divergiam (tipo da EC2, perfil IAM, número de subnets, gatilho do plan, outputs, quantidade de secrets), eu segui a prova. Também tive que consertar três defeitos que já vinham no template: o terraform-validate.yml quebrava em todo push, o Dockerfile era reprovado pelo próprio lint, e os volumes do compose local estavam com os nomes trocados, montei um plano e pedi para o agente fazer essa etapa depois da tomada de decisão. 

As dificuldades mais chatas foram as do Learner Lab, sem IAM próprio, sem ACM, credenciais que morrem em  4 horas e a EC2 mudando de DNS toda sessão (isso quebra o wwwroot do Moodle). A Spec que o Kiro gerou precisou de 12 ajustes que a revisão encontrou e eu acompanhei, e precisei prever swap para o build da imagem caber na t3.micro.

Verificação: fiz o deploy completo na AWS duas vezes (02/12 e 08/12), com health-check verde (no Actions, em 08/12). No dia 09/12 peguei um git clone limpo e executei o Guia de avaliação inteiro. A PR #1 tem o plan comentado e os 3 checks verdes. Tudo o que eu fiz (plano, relatórios com os prompts literais e os 5 pareceres de revisão) está em docs/processo/.

## Ferramentas de IA utilizadas

Usei o Kiro pra gerar a Spec do módulo de networking a partir do documento de arquitetura e pra executar a tarefa 2. O agente de Bug Fix dele consertou os volumes do compose local. O Workflow “investigate” me ajudou a diagnosticar o problema do instalador do Moodle local. Gastei 11,95 dos 50 créditos. Os erros que ele cometeu eu corrigi e registrei, os 12 ajustes da Spec e as 2 conclusões que rejeitei no investigate.

O Claude Code foi basicamente o braço que escreveu e orquestrou boa parte: documento de arquitetura, módulos Terraform, user_data.sh, workflows e README. Ele também rodou os testes. Eu mantive um agente revisor separado (só leitura) que emitiu os pareceres V01 a V05 em cada etapa.

Meu papel foi bem claro durante essa avaliação, eu aprovava cada etapa e cada commit, tomava as decisões da tabela (D01–D24), cuidava do Learner Lab, das credenciais e dos prints, e impunha as regras que eu mesmo criei, nenhuma PR antes da hora, PR só depois de teste limpo em clone zero, e seguir o enunciado acima de qualquer facilidade do template.
