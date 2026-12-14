# Trabalho em Aula — Aula 03: Terraform e Segurança AWS

**Aluno:** Andreyh Rodrigues de Souza  
**RA:** 6325231  
**Data:** Aula 03 (entregue em 10/12/2026)

## Parte 1 — Análise de Riscos: Infraestrutura Manual

### Riscos e soluções com Terraform

| # | Risco (infraestrutura manual) | Como Terraform resolve |
|---|-------------------------------|------------------------|
| 1 | **Conhecimento só na cabeça de quem criou:** se o Carlos sair da empresa, ninguém sabe o que existe nem por que foi configurado assim | O código `.tf` versionado no Git **é** a documentação: qualquer pessoa lê o que existe, e o histórico de commits explica cada mudança |
| 2 | **Ambientes diferentes:** recriar staging/produção "igual" à mão gera divergências (outro SG, outra região, um campo esquecido) | Os mesmos módulos com variáveis diferentes (`terraform.tfvars` por ambiente) criam ambientes idênticos e reproduzíveis |
| 3 | **Exclusão/alteração acidental** (o estagiário apagando o bucket) sem como reconstruir | `terraform plan` mostra antes o que será destruído; o state detecta o *drift*, e um `apply` recria o recurso a partir do código. `prevent_destroy` protege recursos críticos |
| 4 | **Auditoria/compliance:** não há registro de quem criou o quê, quando e com qual configuração | Mudanças só por Pull Request: o revisor aprova o `plan`, e o Git guarda autor, data e diff de toda a infraestrutura |
| 5 | **Incidente às 3h da manhã:** não se sabe qual era a configuração "boa", e o conserto é feito por tentativa e erro | O último estado bom está no Git: basta reverter o commit e aplicar. A recuperação de desastre vira `terraform apply` |
| 6 | **Escala da equipe (4 → 20 pessoas):** cliques simultâneos no console sobrescrevem configurações e não escalam | State remoto com lock evita alterações concorrentes; módulos reutilizáveis padronizam o que cada time cria |

## Parte 2 — Auditoria de Segurança: Design de IAM

### Estrutura IAM proposta

```
AWS Account Root (NUNCA usar diretamente — MFA ativado, sem access keys, guardada em cofre)
│
├── Group: Executivos
│   ├── Users: carlos.mendes
│   └── Policy: TechNova-BillingReadOnly (ações: aws-portal:ViewBilling, aws-portal:ViewUsage,
│               ce:Get*, ce:Describe*, budgets:ViewBudget, cur:DescribeReportDefinitions)
│
├── Group: Desenvolvedores
│   ├── Users: juliana.santos
│   └── Policy: TechNova-DevS3RW-EC2Describe (ações: s3:ListBucket, s3:GetObject, s3:PutObject,
│               s3:DeleteObject nos buckets technova-*; ec2:Describe*)
│
├── Group: PlatformEngineers
│   ├── Users: rafael.oliveira
│   └── Policy: TechNova-PlatformAdmin (ações: ec2:*, s3:*, ec2:*Vpc*/Subnet*/RouteTable*/
│               InternetGateway*/SecurityGroup* (VPC é gerenciada pela API do EC2); iam:Get*, iam:List*)
│
├── Group: Estagiarios
│   ├── Users: lucas
│   └── Policy: TechNova-S3ReadOnly (ações: s3:ListAllMyBuckets, s3:ListBucket, s3:GetObject)
│
└── Role: TechNova-API-EC2-Role (associada à EC2 via Instance Profile)
    ├── Trust Policy: Serviço ec2.amazonaws.com pode assumir (sts:AssumeRole)
    └── Permissions: TechNova-AppDataRW (ações: s3:ListBucket em arn:aws:s3:::technova-app-data;
                     s3:GetObject, s3:PutObject, s3:DeleteObject em arn:aws:s3:::technova-app-data/*)
```

Decisões:
- **Permissões em groups, nunca direto no user:** quem entra no cargo recebe as permissões ao entrar no grupo, e quem sai perde ao ser removido.
- **MFA obrigatório** para todos os usuários humanos (condição `aws:MultiFactorAuthPresent` nas policies sensíveis).
- **A API não usa access keys:** usa a role, que entrega credenciais temporárias e rotacionadas automaticamente. Nada de chave no código ou no `.env`.
- **Rafael só lê IAM:** não pode dar mais permissões a si mesmo (evita escalada de privilégio).

### Violações de menor privilégio com Managed Policies

1. **`AmazonS3FullAccess` para o Lucas ou para a role da API:** concede `s3:*` em **todos** os buckets da conta, incluindo excluir buckets, mudar bucket policies e tornar dados públicos. O estagiário só precisava ler, e a API só precisava de um bucket. Se as credenciais da EC2 vazarem, o atacante apaga ou exfiltra todos os dados da empresa, e não só os de `technova-app-data`.
2. **`AmazonEC2FullAccess` para a Juliana:** ela só precisava de `ec2:Describe*`, mas poderia criar instâncias caras (mineração de criptomoedas com uma conta comprometida), terminar servidores de produção ou abrir Security Groups para `0.0.0.0/0`.
3. **`Billing` (managed) para o CTO:** a policy permite também **alterar** configurações de pagamento e de faturamento, quando ele só precisava visualizar.
4. **`IAMFullAccess` em vez de `IAMReadOnlyAccess` para o Platform Engineer:** permitiria criar usuários e anexar `AdministratorAccess` a si mesmo, anulando todo o modelo.

**Exemplo de ataque contido pelo menor privilégio:** uma falha de SSRF na API expõe as credenciais temporárias da role da EC2. Com a policy customizada, o atacante só consegue ler e escrever em `technova-app-data`. Ele não consegue listar outros buckets, criar instâncias nem mexer no IAM, e o impacto fica limitado a um único bucket.
