# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Gabriel de Souza Oliveira
**RA:** 6325262
**Data de entrega:** 14/12/2026

## Fork do Desafio

- URL do fork: https://github.com/biel334/implement_Moodle
- Branch principal com a solução: main
- Commit final: https://github.com/biel334/implement_Moodle/commit/5383fb2f7e4155cb825347f79d34ed5d83290766

## Evidências

> Todas as evidências (código, documentos e saídas dos comandos) estão no fork acima, na pasta `docs/evidencias/`. O índice com o status de cada uma está em [`docs/evidencias/CHECKLIST.md`](https://github.com/biel334/implement_Moodle/blob/main/docs/evidencias/CHECKLIST.md).

### Entregável 1 — Docker Local
- [x] `docker compose ps` com os dois contêineres no ar (`db` healthy e `moodle` em 8080): https://github.com/biel334/implement_Moodle/blob/main/docs/evidencias/01-docker-compose-ps.txt
- [x] Health check local (HTTP 200 em `localhost:8080`, título "moodle", instalação CLI concluída): https://github.com/biel334/implement_Moodle/blob/main/docs/evidencias/04-health-check-local.txt
- [ ] Screenshot do navegador em localhost:8080: **não tenho**. Tenho só as saídas de texto acima.

### Entregável 2 — Terraform
- [x] Módulo `networking`: https://github.com/biel334/implement_Moodle/tree/main/terraform/modules/networking
- [x] Módulo `compute` (com `user_data.sh`): https://github.com/biel334/implement_Moodle/tree/main/terraform/modules/compute
- [x] Módulo `database` (RDS privado): https://github.com/biel334/implement_Moodle/tree/main/terraform/modules/database
- [x] `terraform validate` (saída de texto): https://github.com/biel334/implement_Moodle/blob/main/docs/evidencias/03-terraform-validate.txt
- [x] `terraform plan` sem erros, 13 recursos a criar (saída de texto): https://github.com/biel334/implement_Moodle/blob/main/docs/evidencias/07-terraform-plan.txt
- [x] `terraform apply` na AWS com os 13 recursos criados e Moodle respondendo na EC2: https://github.com/biel334/implement_Moodle/blob/main/docs/evidencias/10-terraform-apply.txt e https://github.com/biel334/implement_Moodle/blob/main/docs/evidencias/11-health-check-ec2.txt
- [x] Página do Moodle rodando na EC2 (captura da página, sem a barra de endereço): https://github.com/biel334/implement_Moodle/blob/main/docs/evidencias/12-moodle-ec2.png

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: https://github.com/biel334/implement_Moodle/blob/main/docs/architecture-design.md
- Observação: a estimativa de custo usa valores conhecidos do Learner Lab. **Não incluí o link da AWS Pricing Calculator.**

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml` (implementado): https://github.com/biel334/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml
- [x] Execução verde do `terraform-validate.yml` na aba Actions: https://github.com/biel334/implement_Moodle/blob/main/docs/evidencias/08-github-actions-validate.png
- [x] Execução verde do Health Check: https://github.com/biel334/implement_Moodle/actions/runs/47965090013
- [ ] Execução do `terraform-plan.yml` no GitHub Actions: **não executei**. Os secrets da AWS não foram configurados no repositório. O mesmo `terraform plan` foi executado por linha de comando (evidência 07 acima).

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro (Requirements, Design e Tasks) em `.kiro/specs/`: https://github.com/biel334/implement_Moodle/tree/main/.kiro/specs
  - A Spec cobre o **projeto inteiro**, e não um único módulo. Não a separei em uma pasta por módulo. O `tasks.md` tem 69 itens marcados como concluídos.
- [ ] Screenshot do Kiro Workflow: **não tenho**. Não guardei captura da interface do Kiro.
- Descrição: o Kiro gerou, a partir da Spec, os módulos Terraform, o `user_data.sh` inicial, o `terraform-plan.yml` e o `docs/architecture-design.md` (commit `50daead`). Meus créditos do Kiro acabaram duas vezes (17/11 e 07/12), então a parte final foi corrigida e executada com outra ferramenta (ver "Ferramentas de IA utilizadas").

### Entregável 6 — Organização
- [x] Testes do template passando (64 testes, `pytest tests/ -v`). Registrado no checklist, **sem screenshot**: https://github.com/biel334/implement_Moodle/blob/main/docs/evidencias/CHECKLIST.md
- [x] Histórico de commits no fork: https://github.com/biel334/implement_Moodle/commits/main
- [x] `.gitignore` cobrindo `.env`, estado do Terraform e `terraform.tfvars`. Nenhuma senha ou credencial foi commitada. Os segredos ficaram só no meu ambiente local e no Codespace.

## Observações

- **Deploy real:** em 07/12 rodei `terraform apply` no AWS Learner Lab (13 recursos). O Moodle instalou pela CLI na EC2 e o health check passou. Em 08/12 rodei `terraform destroy` e os 13 recursos foram destruídos, para não gastar crédito. Por isso o endereço da EC2 do print não responde mais.
- **Correções do deploy:** o `user_data.sh` tinha um erro de sintaxe (`$$(` no lugar de `$(`). O filtro de AMI pegava uma variante com disco menor que o exigido, e a descrição do DB Subnet Group usava um caractere que o RDS recusa. Os workflows de validate e de lint também falhavam. Tudo foi corrigido nos commits `446cc4e` e `8a17c7e`.
- **O que falta:** screenshots do navegador em localhost, do Kiro Workflow e do pytest, o link da Pricing Calculator e a execução do `terraform-plan.yml` no GitHub Actions.
- **PR enviado no lugar errado:** em 08/12 abri por engano um Pull Request no repositório do template (`AleTavares/implement_Moodle`, PR #4). Esta é a entrega no repositório da disciplina.

## Ferramentas de IA utilizadas

- **Kiro:** gerou a Spec, os módulos Terraform, o `terraform-plan.yml` e a documentação de arquitetura (commit `50daead`).
- **Claude (Anthropic, Claude Code):** depois que os créditos do Kiro acabaram, corrigiu `user_data.sh`, workflows e documentação, rodou `plan`, `apply` e `destroy` no Codespace e redigiu este `entrega.md`. Eu forneci as credenciais da AWS direto no ambiente, digitei as senhas do banco e do Moodle e autorizei o `apply` e o `destroy`.
