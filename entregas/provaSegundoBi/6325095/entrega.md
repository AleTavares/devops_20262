# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Caique Pereira de Souza  
**RA:** 6325095  
**Data de entrega:** 10/12/2026  

## Fork do Desafio

- URL do fork: https://github.com/CaiqueSouzaa/implement_Moodle
- Branch principal com a solução: https://github.com/CaiqueSouzaa/implement_Moodle/tree/feature/terraform-aws
- Commit final: https://github.com/CaiqueSouzaa/implement_Moodle/commit/c695fdef499f724262748ef6560effa861bca5ed

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.
> Coloque aqui os links diretos para cada uma.

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: https://github.com/CaiqueSouzaa/implement_Moodle/blob/feature/terraform-aws/docs/img/docker-site.png (Moodle) e https://github.com/CaiqueSouzaa/implement_Moodle/blob/feature/terraform-aws/docs/img/docker-local.png (status dos containers)

### Entregável 2 — Terraform
- [x] Módulo `networking`: https://github.com/CaiqueSouzaa/implement_Moodle/tree/feature/terraform-aws/terraform/modules/networking
- [x] Módulo `compute` (com `user_data.sh`): https://github.com/CaiqueSouzaa/implement_Moodle/tree/feature/terraform-aws/terraform/modules/compute
- [x] Módulo `database` (RDS privado): https://github.com/CaiqueSouzaa/implement_Moodle/tree/feature/terraform-aws/terraform/modules/database
- [x] Screenshot `terraform validate`: https://github.com/CaiqueSouzaa/implement_Moodle/blob/feature/terraform-aws/docs/img/terraform-validate.png
- [x] Screenshot `terraform plan` sem erros: https://github.com/CaiqueSouzaa/implement_Moodle/blob/feature/terraform-aws/docs/img/terraform-plan.png (início) e https://github.com/CaiqueSouzaa/implement_Moodle/blob/feature/terraform-aws/docs/img/terraform-plan-fim.png (fim, com o resumo do plan)

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: https://github.com/CaiqueSouzaa/implement_Moodle/blob/feature/terraform-aws/docs/architecture-design.md

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: https://github.com/CaiqueSouzaa/implement_Moodle/blob/feature/terraform-aws/.github/workflows/terraform-plan.yml
- [x] Screenshot ou link da execução no GitHub Actions: https://github.com/CaiqueSouzaa/implement_Moodle/actions/runs/48161885212 (Pull Request com o plan comentado: https://github.com/CaiqueSouzaa/implement_Moodle/pull/1)

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: https://github.com/CaiqueSouzaa/implement_Moodle/tree/feature/terraform-aws/.kiro/specs/terraform-compute-module
- [x] Screenshot do Kiro Workflow: https://github.com/CaiqueSouzaa/implement_Moodle/blob/feature/terraform-aws/docs/img/kiro-workflow.png
- [x] Descrição: Rodei o workflow investigate do Kiro para revisar o módulo compute contra o CHALLENGE.md e o terraform-guide.md, sem alterar código. Ele confirmou a estrutura, os outputs e as restrições do Learner Lab, e apontou dois problemas "altos": a falta de MOODLE_DATABASE_TYPE e o config.php não persistido. Conferi no código e eram falsos positivos: o moodle-entrypoint.sh fixa dbtype = 'pgsql', recria o config.php a cada start e só instala o banco se ele estiver vazio. O deploy na AWS com health check confirmou. Não apliquei mudanças.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando: https://github.com/CaiqueSouzaa/implement_Moodle/blob/feature/terraform-aws/docs/img/pytest.png
- [x] Commits semânticos presentes: https://github.com/CaiqueSouzaa/implement_Moodle/commits/feature/terraform-aws

## Observações

- **Divergências entre a prova e o template:** o enunciado da prova pede 2 subnets públicas, EC2 `t3.micro`, os outputs `public_ip`/`public_dns` no `compute` e host, porta, nome, usuário e senha no `database`, e o `terraform-plan` rodando em Pull Request. Os documentos do template (`CHALLENGE.md`, `docs/terraform-guide.md` e `docs/evaluation-rubric.md`) pedem 1 subnet pública e 2 privadas, EC2 `t3.medium`, os outputs `ec2_public_dns`/`ec2_instance_id` e `rds_endpoint`/`rds_port`, e o `terraform-plan` acionado por `workflow_dispatch`. No Terraform segui o template. No workflow atendi os dois: ele roda por `workflow_dispatch` e também a cada Pull Request, comentando o plan na PR.
- **Kiro com Autopilot:** ao executar as tarefas da Spec com o Autopilot ligado, o Kiro reescreveu arquivos do módulo `compute`. Ele removeu o comentário `# TODO:` do `outputs.tf` (2 testes do template passaram a falhar), tirou as aspas do heredoc do `.env` no `user_data.sh` (o bash passaria a interpretar `$` nas senhas) e rodou `terraform init` dentro do módulo, com o provider AWS 6.x. Reverti essas mudanças para a versão já testada na AWS, e a Spec ficou como documentação do código existente.
- **Ajuste manual na Spec:** depois que a Spec foi gerada, `MOODLE_USERNAME` e `MOODLE_SITE_NAME` passaram a vir das variáveis `moodle_username` e `moodle_site_name` (padrões `admin` e `Moodle Challenge`). Atualizei a Spec à mão para acompanhar o código: itens 12 e 13 do Requirement 6, tabela de variáveis e placeholders do `templatefile()` no design, e tarefas 3 e 5.2.
- **pytest:** a política de Controle de Aplicativo do Windows bloqueou o `pytest.exe`, então rodei os testes com `python -m pytest -v`, que é equivalente.

## Ferramentas de IA utilizadas

Utilizei o Kiro, Kiro Specs, Kiro Workflows e Claude Code
