# Trabalho em Aula — Aula 06: Módulos Terraform

**Aluno:** Emilly Santos de Oliveira
**RA:** 4023575
**Data:** 03/10/2026

## Parte 1 — Identificação de Duplicação

1. **Blocos duplicados entre dev e staging:** os dois ambientes repetem os mesmos tipos de recurso, mudando apenas nomes/valores: `aws_vpc`, duas `aws_subnet` públicas, `aws_internet_gateway`, `aws_security_group` da API, `aws_security_group` do RDS e `aws_instance`. São 7 tipos de recurso duplicados (cerca de 14 blocos de código, já que as subnets aparecem duas vezes por ambiente). O bloco de staging é uma cópia quase idêntica do de dev.

2. **O que muda entre dev e staging:** apenas valores escalares — `cidr_block` da VPC e das subnets (`10.0.x.x` vs `10.1.x.x`), os campos de `tags` (`Name` e `Environment`) e os nomes dos recursos (`technova-dev-*` vs `technova-staging-*`). A estrutura, as regras de security group, portas, AMI, `instance_type` e `key_name` são idênticos.

3. **Módulos que eu criaria (mín. 3):**
   - `modules/vpc` — VPC, subnets (públicas/privadas), Internet Gateway, Route Tables
   - `modules/security-group` — SG genérico com regras configuráveis
   - `modules/ec2` — instância EC2 reutilizável
   - `modules/rds` — banco PostgreSQL gerenciado
   - `environments/{dev,staging}` — camadas de composição que chamam os módulos com `tfvars` próprios

4. **Variáveis (inputs) de cada módulo:**
   - `vpc`: `cidr_block`, `project`, `environment`, `azs`, lista de CIDRs de subnets públicas e privadas
   - `security-group`: `name`, `vpc_id`, `ingress_rules` (lista de objetos: porta, protocolo, origem), `tags`
   - `ec2`: `ami`, `instance_type`, `subnet_id`, `security_group_ids`, `key_name`, `tags`
   - `rds`: `subnet_ids` (privadas), `security_group_id`, `db_name`, `db_user`, `db_password`, `instance_class`, `engine_version`, `allocated_storage`, `environment`

5. **Outputs de cada módulo:**
   - `vpc`: `vpc_id`, `public_subnet_ids`, `private_subnet_ids`
   - `security-group`: `sg_id`
   - `ec2`: `instance_id`, `public_ip`
   - `rds`: `db_endpoint`, `db_name`

6. **Linhas para um ambiente de produção:** com o código atual, seria copiar/ajustar mais ~90 linhas de HCL (terceira cópia do mesmo bloco, com alto risco de digitar um CIDR ou tag errado). Com módulos, basta criar `environments/prod/` (~30-40 linhas: `providers.tf`, backend, um bloco de `module` por módulo e um `terraform.tfvars`) — os ~90 blocos comuns já vivem em `modules/` e são reaproveitados.

## Parte 2 — Design de Módulos (Diagrama de Dependências)

```
┌────────────────────────────┐
│        modules/vpc         │
│  outputs: vpc_id,          │
│  public_subnet_ids,        │
│  private_subnet_ids        │
└──────┬───────────┬─────────┘
       │ vpc_id    │ subnet_ids (privadas) + vpc_id
       ▼           ▼
┌──────────────────┐   ┌──────────────────┐
│ modules/         │   │ modules/         │
│ security-group   │   │ security-group   │
│ (API) → sg_id    │   │ (RDS) → sg_id   │
└────┬─────────────┘   └────────┬─────────┘
     │ sg_id + public_subnet_ids │ sg_id + private_subnet_ids
     ▼                           ▼
┌──────────────┐           ┌──────────────┐
│ modules/ec2  │           │ modules/rds  │
│ instance_id, │           │ db_endpoint, │
│ public_ip    │           │ db_name      │
└──────────────┘           └──────────────┘

environments/{dev,staging,prod} → compõem todos os módulos acima via tfvars
```

- **Módulo criado primeiro e por quê:** `modules/vpc`, porque todos os demais consomem `vpc_id` ou `subnet_ids` dele; o Terraform também resolve a ordem de criação automaticamente a partir das referências de outputs.
- **Output da VPC que os Security Groups consomem:** o `vpc_id` (todo SG precisa estar associado a uma VPC).
- **Quantos módulos o EC2 depende:** dois — `modules/vpc` (fornece `public_subnet_ids`) e `modules/security-group` (fornece o `sg_id` anexado à instância).
- **O que acontece com os outros módulos ao destruir a VPC:** o destroy acontece em cascata e na ordem inversa das dependências — EC2, RDS e SGs são destruídos antes da VPC; como todos dependem dos outputs dela, nada pode ser recriado até a VPC voltar a existir. É a razão pela qual a VPC é o módulo mais crítico e muda com menos frequência.
- **Vantagem de um módulo genérico de Security Group:** um único `modules/security-group` que recebe `ingress_rules` como lista de objetos cria o SG da API (80/22 liberados) e o SG do RDS (5432 apenas para o SG da API) com a mesma implementação — sem duplicar código, com regras versionadas num único lugar e fáceis de auditar, em vez de manter um "api-sg" e um "rds-sg" que evoluem separadamente e divergem com o tempo.

## Discussão em Grupo

- Com módulos, 3 ambientes custam praticamente o mesmo que 2 (só mais uma pasta de ambiente); sem módulos, cada ambiente soma ~90 linhas novas e independentes.
- A maior dificuldade na refatoração é delimitar o corte certo de cada módulo (o que entra em inputs/outputs) sem quebrar o state existente — é preciso migrar recursos com `terraform state mv` ou reimportar.
- Sim: usar `for_each` sobre um mapa de ambientes (dev/staging) permite instanciar os módulos com um único bloco por ambiente, reduzindo ainda mais a repetição na camada de composição.
