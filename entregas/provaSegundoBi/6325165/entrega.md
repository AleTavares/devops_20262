# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Grazielli Monteiro de Lima
**RA:** 6325165
**Data de entrega:** 10/12/2026

## Fork do Desafio

- URL do fork: https://github.com/grazykkj/implement_Moodle
- Branch principal com a solução: feature/terraform-aws
- Commit final: https://github.com/grazykkj/implement_Moodle/commit/7f6d35f

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: https://github.com/grazykkj/implement_Moodle/blob/feature/terraform-aws/docs/img/screenshots/moodle-localhost.png
- [x] Screenshot `docker compose ps`: https://github.com/grazykkj/implement_Moodle/blob/feature/terraform-aws/docs/img/screenshots/docker-compose-ps.png
- [x] Screenshot `health-check.sh`: https://github.com/grazykkj/implement_Moodle/blob/feature/terraform-aws/docs/img/screenshots/health-check.png

### Entregável 2 — Terraform
- [x] Módulo `networking`: https://github.com/grazykkj/implement_Moodle/tree/feature/terraform-aws/terraform/modules/networking
- [x] Módulo `compute` (com `user_data.sh`): https://github.com/grazykkj/implement_Moodle/tree/feature/terraform-aws/terraform/modules/compute
- [x] Módulo `database` (RDS privado): https://github.com/grazykkj/implement_Moodle/tree/feature/terraform-aws/terraform/modules/database
- [x] Screenshot `terraform fmt -check -recursive`: https://github.com/grazykkj/implement_Moodle/blob/feature/terraform-aws/docs/img/screenshots/terraform-fmt.png
- [x] Screenshot `terraform validate`: https://github.com/grazykkj/implement_Moodle/blob/feature/terraform-aws/docs/img/screenshots/terraform-validate.png
- [x] Screenshot `terraform plan` sem erros: https://github.com/grazykkj/implement_Moodle/blob/feature/terraform-aws/docs/img/screenshots/terraform-plan.png

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: https://github.com/grazykkj/implement_Moodle/blob/feature/terraform-aws/docs/architecture-design.md

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: https://github.com/grazykkj/implement_Moodle/blob/feature/terraform-aws/.github/workflows/terraform-plan.yml
- [x] Screenshot da execução no GitHub Actions (sucesso): https://github.com/grazykkj/implement_Moodle/blob/feature/terraform-aws/docs/img/screenshots/github-actions.png

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: https://github.com/grazykkj/implement_Moodle/tree/feature/terraform-aws/.kiro/specs/networking
- [x] Screenshot do Kiro Workflow: https://github.com/grazykkj/implement_Moodle/blob/feature/terraform-aws/docs/img/screenshots/kiro-workflow.png
- [x] Screenshot da Spec no Kiro: https://github.com/grazykkj/implement_Moodle/blob/feature/terraform-aws/docs/img/screenshots/kiro-specs.png
- [x] Descrição: Usei o Kiro para criar os módulos Terraform (networking, compute e database) e a Spec do módulo networking, além de executar a revisão semântica do código. O workflow de revisão (semantic_reviewer) apontou pontos de melhoria como regra HTTPS e associação de route table nas subnets privadas, que avaliei junto com a documentação do Learn Lab. Ajustei manualmente o tipo de instância para t3.micro, o workflow de CI e o tratamento das credenciais via secrets.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando (64 passed): https://github.com/grazykkj/implement_Moodle/blob/feature/terraform-aws/docs/img/screenshots/pytest.png
- [x] Commits semânticos presentes: https://github.com/grazykkj/implement_Moodle/commits/feature/terraform-aws

## Observações

O RDS foi provisionado em subnets privadas, com acesso apenas a partir do security group da aplicação. O `.env` e o `terraform.tfvars` não foram versionados; as credenciais no CI são passadas via GitHub Secrets. Houve dificuldade com a expiração das credenciais temporárias do Learn Lab e com a configuração da chave SSH no Windows, resolvidas ao longo do processo.

## Ferramentas de IA utilizadas

Kiro (Spec, geração de módulos e revisão semântica) e NEXTORE (Claude Code) para apoio na revisão, organização dos passos e documentação. As decisões finais e as validações (terraform, pytest, docker) foram conferidas por mim.