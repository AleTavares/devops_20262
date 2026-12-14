# Trabalho em Aula — Aula 10: GitOps e Estratégias de Deploy

**Aluno:** FERNANDA TAVARES
**RA:** 4025109
**Data:** 12/11/2026

## Parte 1 — Proteções GitOps

| # | Proteção | Como implementar |
|:-:|----------|-----------------|
| 1 | Branch protection na `main` | Settings → Branches → exigir PR, no mínimo 1 aprovação, bloquear push direto e force push, valer também para admins |
| 2 | `terraform plan` automático no PR | Workflow no GitHub Actions que roda `terraform fmt -check`, `validate` e `plan` e comenta o resultado no PR para o revisor ver o que será criado, alterado e destruído |
| 3 | Status checks obrigatórios | Em "Require status checks to pass", marcar os jobs de fmt/validate/plan/lint (tflint, tfsec ou checkov); sem check verde não há merge |
| 4 | CODEOWNERS | Arquivo `.github/CODEOWNERS` exigindo review do time de infra/DevOps em `*.tf`; ativar "Require review from Code Owners" |
| 5 | Environment com aprovação manual para o `apply` | Settings → Environments → `production` com required reviewers; o job de apply só roda depois da aprovação |
| 6 | Review automatizado por IA e scan de segredos | Script de avaliação do PR (como o `avaliar_pr.py`) e gitleaks/secret scanning para barrar credenciais e mudanças arriscadas |

### Se o apply falhar depois do merge

- **State inconsistente?** Normalmente não. O Terraform grava no state cada recurso que conseguiu aplicar. Um apply com falha parcial deixa a infra em estado intermediário: parte dos recursos foi alterada e parte não. O state reflete isso, mas o código na `main` já não bate com a infra real. Os riscos maiores são state corrompido ou lock preso (S3 + DynamoDB), tratados com `terraform force-unlock` e versionamento do bucket de state.
- **Rollback de infraestrutura:** não existe "desfazer" nativo. Corrige-se com um novo commit (fix forward) ou restaurando o código para a versão anterior e rodando `plan`/`apply` de novo. Para o state, restaura-se uma versão anterior do objeto no S3, que por isso deve ter versionamento ativo.
- **`git revert` resolve?** Só em parte. O revert volta o código ao estado anterior, e o pipeline aplica a diferença. Mas ele não recupera dados nem recursos destruídos (um RDS apagado não volta), e algumas mudanças não são reversíveis (recursos que forçam recriação, IDs que mudam). Também depende de o pipeline conseguir rodar de novo. Por isso o revert é um bom caminho, mas não substitui as proteções antes do merge.

### Como prevenir destroy acidental do RDS (2 soluções)

1. **`lifecycle { prevent_destroy = true }`** no recurso `aws_db_instance`. O Terraform aborta o plano se ele incluir a destruição do banco. Ainda é preciso `deletion_protection = true` para proteger também fora do Terraform.
2. **`deletion_protection = true` e `skip_final_snapshot = false`** (com `final_snapshot_identifier`) no RDS. A AWS recusa a exclusão e, se ela ocorrer, fica um snapshot final para restaurar. Somam-se backups automáticos (`backup_retention_period`).

Complementos: gate no pipeline que falha se o `plan` contiver `destroy` de recursos críticos (analisando o `terraform show -json`) e aprovação manual obrigatória nesses casos.

## Parte 2 — Estratégia de Deploy por Aplicação

| Aplicação | Estratégia escolhida | Justificativa |
|-----------|:--------------------:|---------------|
| Admin Dashboard | Recreate | Só 5 usuários internos em horário comercial. Basta fazer o deploy fora do expediente ou aceitar alguns segundos de indisponibilidade. É a opção mais simples e barata, sem infra duplicada. |
| API de Pedidos | Canary (ou Rolling como passo intermediário) | API pública com 500 req/min e SLA de 99.9%, então não pode ter downtime. O Canary envia uma pequena parte do tráfego para a nova versão, permite observar erros e latência e faz rollback rápido. Exige load balancer e mais de uma instância. |
| Job de Relatórios | Recreate | Roda 1x por dia às 3h. Entre as execuções ele fica parado, então basta substituir a versão fora da janela de execução. Blue-Green ou Canary seriam custo sem benefício. |

### Perguntas adicionais

- **Custo de cada estratégia:** Recreate não tem custo extra. Rolling precisa de várias instâncias e de um load balancer, com pouco custo a mais. Canary precisa de load balancer com roteamento por peso e de monitoramento, com custo moderado. Blue-Green mantém dois ambientes completos, o que pode chegar a quase o dobro de infraestrutura durante o deploy.
- **A TechNova hoje (1 servidor) pode usar Blue-Green?** Não como está. Seria preciso um segundo ambiente (outra instância ou Auto Scaling Group), um load balancer (ALB) para trocar o tráfego, banco compatível com as duas versões e automação em Terraform para subir e destruir o ambiente "green".
- **Quando Recreate é melhor que Blue-Green?** Em apps internos ou batch, com janela de manutenção, quando o custo importa mais que a disponibilidade, ou quando a migração de dados não permite duas versões ao mesmo tempo (mudança de schema incompatível).

### Discussão

- **Downtime aceitável (para quem?):** 5 segundos é aceitável para o dashboard interno ou para um job noturno. Para a API pública com SLA de 99.9% (cerca de 43 min de indisponibilidade por mês) pode consumir o orçamento de erro e afetar clientes. Depende de quem usa e do que o SLA promete.
- **Custo de zero downtime:** exige redundância: load balancer, mais instâncias e, no Blue-Green, ambiente duplicado. Soma-se a complexidade operacional e de pipeline. O custo só compensa onde o downtime custa mais caro que a infraestrutura extra.
- **O que a TechNova deve fazer agora vs planejar para 6 meses:**
  - **Agora:** ativar GitOps com branch protection, `plan` no PR, CODEOWNERS e aprovação manual no apply; proteger o RDS; usar Recreate nos apps internos e no job; versionar o state.
  - **Em 6 meses:** adicionar load balancer e múltiplas instâncias, adotar Rolling e depois Canary para a API de Pedidos, e avaliar Blue-Green se o SLA e o orçamento justificarem.
