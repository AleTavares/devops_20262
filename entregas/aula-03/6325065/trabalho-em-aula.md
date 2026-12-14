# Trabalho em Aula — Aula 03: Terraform e Segurança AWS

**Aluno:** Matheus Maciel de Paula  
**RA:** 6325065  
**Data:** 27/08/2026

## Parte 1 — Análise de Riscos: Infraestrutura Manual

### Riscos e soluções com Terraform

| # | Risco (infraestrutura manual) | Como Terraform resolve |
|---|-------------------------------|------------------------|
| 1 | **Conhecimento só na cabeça de uma pessoa:** o CTO criou tudo pelo Console sem documentar. Se ele sair da empresa, ninguém sabe o que existe nem por quê. | A infraestrutura fica descrita em arquivos `.tf` versionados no Git. O próprio código é a documentação e qualquer pessoa da equipe consegue ler. |
| 2 | **Impossível criar ambientes idênticos:** recriar staging ou produção "de memória" leva horas e sempre sai diferente (uma regra de SG ou uma tag esquecida). | O mesmo código gera o mesmo ambiente; muda só o arquivo de variáveis. `terraform apply` cria tudo de forma reproduzível em minutos. |
| 3 | **Sem rastreabilidade para auditoria/compliance:** não dá para provar quem mudou o quê, quando e por quê. | Toda mudança passa por commit e Pull Request com revisão. O histórico do Git mostra autor, data e motivo, e o `terraform plan` registra o que seria alterado. |
| 4 | **Erro humano e recuperação lenta:** o estagiário apagou um bucket por engano. Às 3h da manhã, ninguém sabe como estava configurado para recriar. | O `terraform plan` mostra o que vai ser criado, alterado ou **destruído** antes do `apply`. Se algo some, o código permite recriar exatamente igual, e `prevent_destroy` protege recursos críticos. |
| 5 | **Não escala com o time:** com 20 pessoas clicando no Console ao mesmo tempo, mudanças se sobrepõem e ninguém sabe o estado real. | O fluxo vira código revisável: mudanças por PR, state remoto com lock (uma pessoa aplica por vez) e `terraform plan` detectando *drift* do que foi mudado manualmente. |

## Parte 2 — Auditoria de Segurança: Design de IAM

### Estrutura IAM proposta

```
AWS Account Root (NUNCA usar diretamente — MFA ativado e credenciais guardadas)
│
├── Group: technova-billing
│   ├── Users: carlos.mendes (CTO)
│   └── Policy: technova-billing-readonly (ações: aws-portal:ViewBilling,
│               aws-portal:ViewUsage, ce:GetCostAndUsage, ce:GetCostForecast)
│
├── Group: technova-developers
│   ├── Users: juliana.santos (Dev Sênior)
│   └── Policy: technova-dev-s3-ec2 (ações: s3:ListBucket, s3:GetObject,
│               s3:PutObject nos buckets technova-*; ec2:Describe*)
│
├── Group: technova-platform
│   ├── Users: rafael.oliveira (Platform Eng)
│   └── Policy: technova-platform-admin (ações: ec2:* — inclui VPC, subnets,
│               route tables e IGW —, s3:*; iam:Get*, iam:List* — IAM só leitura)
│
├── Group: technova-readonly
│   ├── Users: lucas (Estagiário)
│   └── Policy: technova-s3-readonly (ações: s3:ListAllMyBuckets, s3:ListBucket,
│               s3:GetObject — sem Put/Delete)
│
└── Role: technova-api-role (+ Instance Profile anexado à EC2)
    ├── Trust Policy: Serviço ec2.amazonaws.com pode assumir (sts:AssumeRole)
    └── Permissions: technova-app-data-rw (ações: s3:ListBucket em
                     arn:aws:s3:::technova-app-data; s3:GetObject, s3:PutObject
                     em arn:aws:s3:::technova-app-data/*)
```

Decisões:
- As permissões ficam no **group**, nunca direto no usuário. Quando alguém muda de cargo, basta trocar de group.
- Todos os usuários humanos com **MFA** obrigatório.
- A API usa **role** com credenciais temporárias via Instance Profile, nunca uma access key fixa no código ou no `.env`.
- Só o group de plataforma pode apagar buckets (`s3:DeleteBucket`); nenhum outro group humano tem essa ação, e mesmo a plataforma deve fazer isso via Terraform, com revisão em PR.

### Violações de menor privilégio com Managed Policies

1. **`AmazonS3FullAccess` para o estagiário ou para a Juliana:** essa policy dá `s3:*` em **todos** os buckets da conta, inclusive `s3:DeleteBucket` e `s3:DeleteObject`. Foi exatamente o que permitiu ao estagiário apagar um bucket. Ele só precisava de leitura, e a Juliana só precisava ler e gravar nos buckets da aplicação, não nos de logs ou de state do Terraform.
2. **`AmazonS3FullAccess` na role da EC2:** a API só precisa de `GetObject`/`PutObject` no bucket `technova-app-data`. Com a managed policy, se a aplicação for comprometida (por exemplo, por uma falha de injeção), o atacante usa as credenciais da instância para ler, apagar ou exfiltrar **qualquer** bucket da conta, inclusive o do `terraform.tfstate`.
3. **(extra) `AmazonEC2FullAccess` para a Dev Sênior:** ela só precisa de `ec2:Describe*`, mas a managed policy permite criar e terminar instâncias, abrir Security Groups para `0.0.0.0/0` e gerar custo. Com uma custom policy restrita a `Describe*`, um erro ou uma credencial vazada não derruba nem cria nada.
