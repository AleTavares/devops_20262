# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** [FERNANDA NOVAIS]

**RA:** [4025109]

**Data de entrega:** 07/12/2026

## Fork do Desafio

- URL do fork: https://github.com/fehhnovais/implement_Moodle/tree/main
- Branch principal com a solução: `main`
- Commit final: https://github.com/fehhnovais/implement_Moodle/commit/e972c5a14622226892adffcd2d556d43b7737860

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.
> O índice completo, com a descrição de cada arquivo, está em [`docs/evidencias/README.md`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/README.md).

### Entregável 1 — Docker Local

- [x] Screenshot do Moodle em localhost:8080: [`health-check.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/health-check.png) (health check em `http://localhost:8080`, Moodle respondendo) e [`docker-compose-up.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/docker-compose-up.png) (contêineres `db` e `moodle` iniciados)
  - A captura da página do Moodle no navegador (`moodle-local.png`) ficou fora do repositório por mostrar um nome pessoal. O painel do Moodle aparece em [`15-moodle-admin-dashboard.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/15-moodle-admin-dashboard.png).
  - Registros textuais: [`docker-local.txt`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/docker-local.txt) e [`06-rebuild-health.txt`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/06-rebuild-health.txt).

### Entregável 2 — Terraform

- [x] Módulo `networking`: [https://github.com/fehhnovais/implement_Moodle/tree/main/terraform/modules/networking](https://github.com/fehhnovais/implement_Moodle/tree/main/terraform/modules/networking)
- [x] Módulo `compute` (com `user_data.sh`): [https://github.com/fehhnovais/implement_Moodle/tree/main/terraform/modules/compute](https://github.com/fehhnovais/implement_Moodle/tree/main/terraform/modules/compute)
- [x] Módulo `database` (RDS privado): [https://github.com/fehhnovais/implement_Moodle/tree/main/terraform/modules/database](https://github.com/fehhnovais/implement_Moodle/tree/main/terraform/modules/database)
- [x] Screenshot `terraform validate`: [`terraform-validate.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/terraform-validate.png) (local) e [`terraform-validate-git.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/terraform-validate-git.png) (GitHub Actions)
- [x] Screenshot `terraform plan` sem erros: [`terraform-plan-git.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/terraform-plan-git.png) (GitHub Actions) e [`terraform-plan-sem-mudancas.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/terraform-plan-sem-mudancas.png) (local, depois do `apply`)
  - Implantação real: [`terraform-apply.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/terraform-apply.png) (21 recursos criados) e [`terraform-destroy.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/terraform-destroy.png) (21 destruídos). Resumo em [`reimplantacao-aws-2026-12-07.txt`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/reimplantacao-aws-2026-12-07.txt).

### Entregável 3 — Documento de Arquitetura

- [x] `docs/architecture-design.md`: [https://github.com/fehhnovais/implement_Moodle/blob/main/docs/architecture-design.md](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/architecture-design.md)
  - Diagrama: [`docs/img/arquitetura-moodle-aws.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/img/arquitetura-moodle-aws.png)
  - Guia didático complementar: [`GUIA-DO-PROJETO.md`](https://github.com/fehhnovais/implement_Moodle/blob/main/GUIA-DO-PROJETO.md)

### Entregável 4 — CI/CD

- [x] `terraform-plan.yml`: [https://github.com/fehhnovais/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml](https://github.com/fehhnovais/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml)
- [x] Screenshot ou link da execução no GitHub Actions:
  - Terraform Plan #2 (sucesso): https://github.com/fehhnovais/implement_Moodle/actions/runs/47741853216
  - Terraform Validate #4 (push na `main`): https://github.com/fehhnovais/implement_Moodle/actions/runs/47741419576
  - Docker Lint #7 (push na `main`): https://github.com/fehhnovais/implement_Moodle/actions/runs/47881547762
  - Moodle Health Check #2 (EC2 na AWS): https://github.com/fehhnovais/implement_Moodle/actions/runs/47891427124
  - Capturas: [`terraform-plan-git.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/terraform-plan-git.png), [`terraform-validate-git.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/terraform-validate-git.png), [`Docker-Lint-git.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/Docker-Lint-git.png). Registro: [`ci-github-actions-2026-12-07.txt`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/ci-github-actions-2026-12-07.txt)

### Entregável 5 — Kiro e Kiro Workflows

- [x] Spec do Kiro em `.kiro/specs/`: [https://github.com/fehhnovais/implement_Moodle/tree/main/.kiro/specs](https://github.com/fehhnovais/implement_Moodle/tree/main/.kiro/specs) (spec do módulo [`networking`](https://github.com/fehhnovais/implement_Moodle/tree/main/.kiro/specs/networking) e do projeto completo [`moodle-aws`](https://github.com/fehhnovais/implement_Moodle/tree/main/.kiro/specs/moodle-aws))
- [x] Screenshot do Kiro Workflow: [`kiro-workflow.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/kiro-workflow.png) (relatório em [`kiro-workflow.md`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/kiro-workflow.md))
- [x] Descrição: O workflow `moodle-validation` rodou seis etapas em sequência pelo recurso Workflows do Kiro: validação do Docker Compose, validação estática do Terraform (`fmt`, `init -backend=false`, `validate`), busca de recursos proibidos no Learner Lab, busca de segredos, revisão do módulo `networking` e relatório final. Todas terminaram como concluídas e o veredito foi "Aprovado". Ele serviu como checagem automática antes do `terraform apply`, confirmando que o código não usava recursos bloqueados no Lab nem continha credenciais.

### Entregável 6 — Organização

- [x] Screenshot `pytest -v` passando: [`pytest-resumo.png`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/evidencias/pytest-resumo.png) (64 passed)
- [x] Commits semânticos presentes: https://github.com/fehhnovais/implement_Moodle/commits/main (por exemplo `feat:`, `fix(docker):`, `fix(ci):`, `ci:`, `docs:`)

## Observações

- **EC2 `t3.micro`:** usei `t3.micro`, conforme a orientação do professor, em vez da `t3.medium` citada no template. Para compensar o 1 GiB de RAM, o `user_data.sh` cria 2 GB de swap antes do build do Moodle.
- **Rede:** RDS em subnet privada, sem IP público, acessível só a partir do Security Group da EC2 (porta 5432). Não usei NAT Gateway, porque o banco não precisa de internet e o NAT tem custo por hora. SSH restrito a um IP `/32`.
- **Duas implantações:** a primeira (início de dezembro) foi feita em uma sessão do Learner Lab cuja conta mudou depois. Os recursos dela não foram encontrados na conta atual, e não consegui confirmar a situação na conta original. Em 07/12/2026 fiz uma nova implantação completa (`plan`, `apply`, health check e `destroy`), que comprova o código atual.
- **Incidente de segurança:** uma chave privada SSH foi exposta durante o desenvolvimento. O caso está documentado em [`docs/SECURITY-INCIDENT.md`](https://github.com/fehhnovais/implement_Moodle/blob/main/docs/SECURITY-INCIDENT.md). A reimplantação usou uma chave nova (`moodle-new`); a revogação da chave antiga (`vockey`) ficou pendente.
- **CI/CD:** corrigi três problemas nos workflows: `hashFiles()` inválido no `if` do job, filtros `paths` que impediam a execução e a tag `latest` do `hadolint`, que mudou de versão e passou a acusar uma regra nova. Fixei o `hadolint` em `v2.16.1`.
- **Limitações aceitas do Lab:** HTTP sem TLS, estado do Terraform local e credenciais AWS temporárias.

## Ferramentas de IA utilizadas

- **Kiro (IDE com agente de IA):** criação das Specs (`requirements.md`, `design.md`, `tasks.md`), execução do Kiro Workflow `moodle-validation`, apoio na escrita e revisão do código Terraform, do `user_data.sh` e dos workflows, auditoria de segurança e revisão da documentação e das evidências.