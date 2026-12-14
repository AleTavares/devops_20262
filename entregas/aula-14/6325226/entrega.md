# Entrega — Aula 14 (TF)

**Aluno:** Weslley Lucas Souza Alves
**RA:** 6325226
**Data:** 2026-12-03

## Fork do projeto

- URL: https://github.com/lucaskenway/implement_Moodle
- Commit desta semana: https://github.com/lucaskenway/implement_Moodle/commit/5218733

> ## ✅ O que o TF pede × onde está no fork
>
> | # | Requisito do TF (`aula-14/relatorio-tf.md`) | Status | Onde conferir |
> |---|---|:---:|---|
> | 1 | Módulos `networking`, `compute` e `database` finalizados | ✅ | [`terraform/modules/`](https://github.com/lucaskenway/implement_Moodle/tree/5218733/terraform/modules). Nesta semana entraram a segunda subnet pública, a `t3.micro`, o SSH restrito a `/32` e os outputs (`786afea`), o disco raiz de 20 GB gp3 (`1851015`) e os outputs do banco (`d83d37d`). |
> | 2 | `terraform validate` e `terraform plan` sem erros | ✅ | [`003_terraform-plan-6.5-pytest-64-passed.png`](https://github.com/lucaskenway/implement_Moodle/blob/5218733/evidencias/2026-11-18_correcoes-p2/003_terraform-plan-6.5-pytest-64-passed.png) · `terraform apply` com 14 recursos criados na `main`: [`001_terraform-apply-main-14-added.jpg`](https://github.com/lucaskenway/implement_Moodle/blob/5218733/evidencias/2026-11-20_teste-final/001_terraform-apply-main-14-added.jpg) |
> | 3 | Workflow `terraform-plan.yml` rodando a cada PR, com os secrets `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` e `AWS_SESSION_TOKEN` | ✅ | [`.github/workflows/terraform-plan.yml`](https://github.com/lucaskenway/implement_Moodle/blob/5218733/.github/workflows/terraform-plan.yml) (comenta o plan no PR, commit `20ea37d`) · run no PR #1 do fork: [`003_actions-terraform-plan-pr-sucesso.png`](https://github.com/lucaskenway/implement_Moodle/blob/5218733/evidencias/2026-11-20_teste-final/003_actions-terraform-plan-pr-sucesso.png) |
> | 4 | `docs/architecture-design.md` com diagrama, componentes, segurança e custo | ✅ | [`docs/architecture-design.md`](https://github.com/lucaskenway/implement_Moodle/blob/5218733/docs/architecture-design.md) (diagrama Mermaid, componentes, segurança, escalabilidade e custo de cerca de US$ 28/mês com link do AWS Pricing Calculator, commit `ae0ce3d`) |
> | 5 | `.gitignore` sem `.env`, `*.tfstate` e arquivos sensíveis | ✅ | [`.gitignore`](https://github.com/lucaskenway/implement_Moodle/blob/5218733/.gitignore) ignora `.env`, `.env.*` (exceto `.env.example`), `*.tfvars`, `*.tfstate*`, `*.pem` e `*.key` |
> | 6 | Commit do progresso no fork | ✅ | [`5218733`](https://github.com/lucaskenway/implement_Moodle/commit/5218733) em `main` (depois do PR #1 do fork, `fix/p2-correcoes`) |

## O que foi feito nesta aula

Em resumo: coloquei o Moodle para rodar na AWS com Terraform, criando e destruindo tudo com um comando. Tudo foi feito com o Kiro.

1. **Moodle no meu PC (Docker):** o Moodle roda em `localhost:8080`. Corrigi o Dockerfile, que não tinha o driver do PostgreSQL, e o compose, que lia o `.env` errado. Os dados continuam lá depois de reiniciar o Docker.
2. **Spec no Kiro:** escrevi os requisitos, o design e as tarefas em `.kiro/specs/moodle-aws-p2`, e o código foi feito a partir dela.
3. **Terraform em 3 módulos:**
   - `networking`: VPC, subnets e Security Groups;
   - `database`: RDS PostgreSQL numa rede privada, que só a EC2 acessa;
   - `compute`: EC2 que, ao ligar, instala o Docker sozinha e sobe o Moodle.
4. **Segurança:** as senhas não ficam no código. Elas vêm do `terraform.tfvars`, que o git ignora. O SSH só aceita o meu IP (`/32`).
5. **GitHub Actions:**
   - `docker-lint` confere o Dockerfile;
   - `terraform-validate` confere o Terraform;
   - `terraform-plan` mostra num comentário do PR o que vai ser criado na AWS;
   - `health-check` testa se o Moodle responde.
6. **Documento de arquitetura:** tem o desenho da arquitetura, a explicação de cada peça, a segurança e o custo (cerca de US$ 28/mês, calculado no AWS Pricing Calculator).
7. **Teste final de verdade:**
   - `terraform apply` criou 14 recursos;
   - o Moodle abriu pelo endereço da EC2;
   - o health check passou;
   - `terraform destroy` apagou tudo.

**Ainda não está pronto:** a parte nova da aula 14. Não fiz o Chaos/Game Day, as regras de revisão (CODEOWNERS, PR template, branch protection) nem o agente Bedrock.

**Próximo passo:** entregar a P2 com o fork nesse estado. Depois, se der tempo, adicionar CODEOWNERS e PR template.

## Dificuldades encontradas

- **Disco cheio no primeiro deploy:** o build da imagem Docker na EC2 falhou com `no space left on device`. O disco padrão da AMI era pequeno demais para o build. Achei o erro pelo `/var/log/user-data.log` via SSH ([print](https://github.com/lucaskenway/implement_Moodle/blob/5218733/evidencias/2026-11-18_correcoes-p2/005_user-data-log-no-space-left.jpg)). Corrigi com `root_block_device` de 20 GB gp3 (`1851015`).
- **SSH bloqueado depois de trocar de sessão:** meu IP público mudou entre as sessões do Learner Lab, e o Security Group recusou o SSH. É o comportamento esperado da regra `/32`. Corrigi atualizando o `ssh_allowed_cidr` no `terraform.tfvars` e rodando `terraform apply`, que muda só a regra do SG.
- **Secrets no `terraform-plan` em PR:** o GitHub não passa secrets para PRs vindos de outro fork. Por isso o plan com credenciais reais roda em PR interno do fork ou por `workflow_dispatch`. As credenciais do Learner Lab expiram a cada sessão, então preciso atualizar os três secrets AWS antes de cada run.
- **Instance profile no Learner Lab:** o Lab não deixa criar permissões IAM. Usei o `LabInstanceProfile`, que já existe no Lab (`7c953e2`).
- **Variáveis do shell no `user_data`:** o `templatefile()` do Terraform confundia as variáveis do shell com as dele. Resolvi escrevendo as do shell com `$$` (`79a4976`).

> Uso de IA: o projeto foi feito com o **Kiro** (Spec `.kiro/specs/moodle-aws-p2` e workflow `investigate`, com prints em `evidencias/2026-11-18_correcoes-p2`). Este relatório foi redigido com apoio de IA e revisado por mim.
