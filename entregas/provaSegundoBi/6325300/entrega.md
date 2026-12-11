# Entrega — Prova do Segundo Bimestre (Parte Prática)

**Aluno:** Gabriel Carneiro da Silva
**RA:** 6325300
**Data de entrega:** 11/12/2026

## Fork do Desafio

- URL do fork: https://github.com/gcdsofc/implement_Moodle
- Branch principal com a solução: `main` (desenvolvida em `feature/terraform-aws` e integrada pela [PR #1](https://github.com/gcdsofc/implement_Moodle/pull/1))
- Commit final: https://github.com/gcdsofc/implement_Moodle/commit/def56fba56f407d43efff2e29eccf08d913ee745

## Evidências

> Todas as evidências (screenshots, código, documentos) estão no fork acima.

### Entregável 1 — Docker Local
- [x] Screenshot do Moodle em localhost:8080: [02-moodle-localhost.png](https://github.com/gcdsofc/implement_Moodle/blob/main/screenshots/02-moodle-localhost.png)
- [x] `docker compose up -d --build` com o `db` healthy e o `moodle` no ar: [01-docker-compose-up.png](https://github.com/gcdsofc/implement_Moodle/blob/main/screenshots/01-docker-compose-up.png)
- Arquivos: [`docker/Dockerfile`](https://github.com/gcdsofc/implement_Moodle/blob/main/docker/Dockerfile) (PHP 8.1 + Apache com a extensão `pgsql`) e [`docker/docker-compose.yml`](https://github.com/gcdsofc/implement_Moodle/blob/main/docker/docker-compose.yml) (credenciais via `.env`, que não é commitado)

### Entregável 2 — Terraform
- [x] Módulo `networking`: [terraform/modules/networking](https://github.com/gcdsofc/implement_Moodle/tree/main/terraform/modules/networking)
- [x] Módulo `compute` (com `user_data.sh`): [terraform/modules/compute](https://github.com/gcdsofc/implement_Moodle/tree/main/terraform/modules/compute)
- [x] Módulo `database` (RDS privado): [terraform/modules/database](https://github.com/gcdsofc/implement_Moodle/tree/main/terraform/modules/database)
- [x] Screenshot `terraform fmt -check` e `terraform validate`: [03-terraform-fmt-validate.png](https://github.com/gcdsofc/implement_Moodle/blob/main/screenshots/03-terraform-fmt-validate.png)
- [x] Screenshot `terraform plan` sem erros (`Plan: 15 to add`): [04-terraform-plan.png](https://github.com/gcdsofc/implement_Moodle/blob/main/screenshots/04-terraform-plan.png)

### Entregável 3 — Documento de Arquitetura
- [x] `docs/architecture-design.md`: https://github.com/gcdsofc/implement_Moodle/blob/main/docs/architecture-design.md

### Entregável 4 — CI/CD
- [x] `terraform-plan.yml`: https://github.com/gcdsofc/implement_Moodle/blob/main/.github/workflows/terraform-plan.yml
- [x] Execuções no GitHub Actions: https://github.com/gcdsofc/implement_Moodle/actions/workflows/terraform-plan.yml — screenshot: [05-github-actions.png](https://github.com/gcdsofc/implement_Moodle/blob/main/screenshots/05-github-actions.png)
- [x] Comentário do plano publicado na PR: [PR #1](https://github.com/gcdsofc/implement_Moodle/pull/1) — screenshot: [06-pr-plan-comment.png](https://github.com/gcdsofc/implement_Moodle/blob/main/screenshots/06-pr-plan-comment.png)
- Autenticação com `aws-actions/configure-aws-credentials@v4` usando `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` e `AWS_SESSION_TOKEN` (secrets); senha do banco e CIDR do SSH também vêm de secrets (`TF_VAR_*`). O job falha quando o `plan` falha, depois de publicar o erro na PR.

### Entregável 5 — Kiro e Kiro Workflows
- [x] Spec do Kiro em `.kiro/specs/`: [.kiro/specs/networking](https://github.com/gcdsofc/implement_Moodle/tree/main/.kiro/specs/networking) (`requirements.md` em EARS, `design.md`, `tasks.md`) — screenshot: [08-kiro-spec.png](https://github.com/gcdsofc/implement_Moodle/blob/main/screenshots/08-kiro-spec.png)
- [x] Screenshot do Kiro Workflow: [09-kiro-workflow.png](https://github.com/gcdsofc/implement_Moodle/blob/main/screenshots/09-kiro-workflow.png) — relatório gerado: [docs/kiro-investigate-report.md](https://github.com/gcdsofc/implement_Moodle/blob/main/docs/kiro-investigate-report.md)
- [x] Descrição: Rodei o workflow `investigate` para diagnosticar a falha do primeiro `terraform plan` na PR #1 (`"..." is not a valid CIDR block` no Security Group da EC2). O Kiro concluiu que o `ssh_allowed_cidr` chegava vazio ao módulo por causa do uso de `-var`, mas conferi o log do GitHub Actions e a causa real era o secret `SSH_ALLOWED_CIDR` cadastrado sem o sufixo `/32` (um IP, e não um bloco CIDR). Corrigi recadastrando o secret. O que aproveitei do relatório foi a sugestão de validar a variável para ter uma mensagem de erro mais clara.

**O que o Kiro gerou e o que eu ajustei na Spec:** a Spec foi escrita depois do módulo implementado, documentando o código existente — por isso todas as tarefas estão concluídas. Revisei cada fase contra o código e pedi 5 correções ao Kiro:
1. O requisito 7 (outputs para o compute) não tinha o output `public_subnet_b_id`.
2. O `design.md` tinha CIDRs inventados (`10.0.10.0/24`, `10.0.11.0/24`); corrigi para os reais (10.0.1/2/3/4.0/24).
3. O `design.md` sugeria liberar SSH para um `/24`; restringi para apenas `/32` (menor privilégio).
4. O `tasks.md` foi criado fora de `.kiro/specs/networking/` e cobrindo o projeto inteiro; pedi para mover e limitar ao módulo.
5. O `tasks.md` não tinha a subnet pública B, a associação de rota dela e o output correspondente; a numeração das tasks também pulava a 11.

O Kiro chegou a afirmar que a prova estava "100% completa" quando ainda faltavam esses pontos — por isso conferi tudo no código antes de aceitar.

### Entregável 6 — Organização
- [x] Screenshot `pytest -v` passando (64 passed): [07-pytest.png](https://github.com/gcdsofc/implement_Moodle/blob/main/screenshots/07-pytest.png)
- [x] Commits semânticos presentes: https://github.com/gcdsofc/implement_Moodle/commits/main
- [x] `.gitignore` cobrindo `.env`, `.terraform/`, `*.tfstate`, `*.tfstate.*`, `*.tfvars`, `tfplan`: [.gitignore](https://github.com/gcdsofc/implement_Moodle/blob/main/.gitignore)

## Observações

- **Segredo vazado e corrigido:** um arquivo `terraform/tfplan` foi commitado por engano e continha a senha do banco. Ele foi removido do repositório, o `.gitignore` passou a ignorar arquivos de plano e a senha foi trocada (a antiga nunca foi usada em recurso real). O arquivo continua no histórico do Git, mas a credencial está invalidada.
- **IP do administrador:** o `ssh_allowed_cidr` foi marcado como `sensitive` depois que percebi que o IP aparecia no comentário do plan na PR; os comentários antigos foram apagados.
- **Imagem Docker:** as imagens `bitnami/moodle` não estão mais disponíveis no Docker Hub, então o `user_data.sh` clona este repositório e faz o build do mesmo `docker/Dockerfile` testado localmente, apontando o Moodle para o RDS. Na EC2 sobe só o contêiner do Moodle; o banco é o RDS.
- **Learner Lab:** `t3.micro` + swap de 2 GB no `user_data.sh` (pouca RAM para o build); `LabInstanceProfile` lido por data source (não é possível criar IAM); duas subnets privadas em AZs diferentes por exigência do DB Subnet Group.
- **CI e credenciais temporárias:** os secrets da AWS expiram junto com a sessão do Learner Lab, então o `terraform plan` no Actions falha com token expirado até os secrets serem atualizados. Também corrigi o `terraform-validate.yml` do template, que usava `hashFiles()` no `if` do job (não permitido pelo GitHub Actions) e falhava em todo push.
- Não executei `terraform apply` na entrega; a infraestrutura foi validada com `fmt`, `validate` e `plan` contra a conta real do Learner Lab.

## Ferramentas de IA utilizadas

- **Kiro:** Spec do módulo `networking` (requirements, design e tasks) e workflow `investigate`, com as correções descritas no Entregável 5. Os commits de ajuste da Spec foram feitos pelo Kiro.
- **Claude Code:** usado como copiloto de estudo e revisão. Revisou o projeto, explicou os conceitos e, a meu pedido, aplicou correções que estão marcadas com `Co-Authored-By: Claude` nos commits: remoção do `tfplan` com senha, reescrita do `user_data.sh` para buildar o Dockerfile do repositório, segunda subnet pública, ajustes no `terraform-plan.yml` (secrets, comentário na PR e falha do job), `.gitattributes`, `ssh_allowed_cidr` sensitive, correção do `terraform-validate.yml` e alinhamento da documentação. Também ajudou a montar este `entrega.md`, que revisei.
