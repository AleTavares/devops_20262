# Trabalho em Aula — Aula 06: Módulos Terraform

**Aluno:** Matheus Maciel de Paula  
**RA:** 6325065  
**Data:** 17/09/2026

## Parte 1 — Identificação de Duplicação

1. **Blocos de recursos duplicados entre dev e staging:** são **7 blocos por ambiente** (14 no total), praticamente idênticos:
   - `aws_vpc` (dev / staging)
   - `aws_subnet` public_1
   - `aws_subnet` public_2
   - `aws_internet_gateway`
   - `aws_security_group` da API
   - `aws_security_group` do RDS
   - `aws_instance` da API

2. **O que muda entre dev e staging:** só alguns valores:
   - nome do ambiente nos nomes e tags (`dev` / `staging`);
   - CIDR da VPC (`10.0.0.0/16` / `10.1.0.0/16`);
   - CIDR das subnets (`10.0.1.0/24`, `10.0.2.0/24` / `10.1.1.0/24`, `10.1.2.0/24`).

   AMI, tipo de instância, AZs, portas e key pair são iguais.

   Também notei dois problemas que hoje estão **duplicados** nos dois ambientes: não existe `aws_route_table` com `0.0.0.0/0 → IGW` (então as subnets "públicas" não têm internet de verdade), e a porta 22 está aberta para `0.0.0.0/0`. Com módulos, corrigir isso uma vez corrige em todos os ambientes.

3. **Módulos que eu criaria:**
   - `modules/vpc`: VPC, subnets públicas e privadas, Internet Gateway, route tables e associações.
   - `modules/security-group`: Security Group genérico com regras de entrada configuráveis (usado para API e RDS).
   - `modules/ec2`: instância da API.
   - `modules/rds`: DB Subnet Group + instância RDS PostgreSQL.

4. **Variáveis (inputs) de cada módulo:**
   - **vpc:** `environment`, `project`, `vpc_cidr`, `public_subnet_cidrs` (lista), `private_subnet_cidrs` (lista), `availability_zones` (lista), `tags`.
   - **security-group:** `name`, `description`, `vpc_id`, `ingress_rules` (lista de objetos com `from_port`, `to_port`, `protocol`, `cidr_blocks` e/ou `source_security_group_id`), `tags`.
   - **ec2:** `name`, `ami`, `instance_type` (default `t2.micro`), `subnet_id`, `security_group_ids`, `key_name`, `user_data`, `tags`.
   - **rds:** `identifier`, `engine_version`, `instance_class`, `allocated_storage`, `db_name`, `username`, `password` (sensitive), `private_subnet_ids`, `security_group_ids`, `tags`.

5. **Outputs de cada módulo:**
   - **vpc:** `vpc_id`, `public_subnet_ids`, `private_subnet_ids`, `vpc_cidr`.
   - **security-group:** `sg_id`.
   - **ec2:** `instance_id`, `public_ip`, `private_ip`.
   - **rds:** `db_endpoint`, `db_port`, `db_instance_id`.

6. **Linhas para ambiente de produção (código atual vs com módulos):** com o código atual, seria preciso copiar e colar o bloco inteiro de um ambiente (~90 linhas) e trocar os nomes e CIDRs à mão, com risco de esquecer algum `dev` no meio. Com módulos, são só as chamadas, algo como **~25–30 linhas** (um bloco `module` curto para vpc, dois para security-group e um para ec2), ou um único arquivo `prod.tfvars` com **~5 linhas** se o root module já for parametrizado por ambiente. Usando `for_each` sobre um mapa de ambientes, produção vira **uma entrada a mais no mapa** (~4 linhas).

   Exemplo:

   ```hcl
   module "vpc_prod" {
     source              = "./modules/vpc"
     environment         = "prod"
     vpc_cidr            = "10.2.0.0/16"
     public_subnet_cidrs = ["10.2.1.0/24", "10.2.2.0/24"]
     availability_zones  = ["us-east-1a", "us-east-1b"]
   }
   ```

## Parte 2 — Design de Módulos (Diagrama de Dependências)

```
                    ┌──────────────────────┐
                    │      VPC Module      │   (1º a ser criado)
                    │ Outputs: vpc_id,     │
                    │ public_subnet_ids,   │
                    │ private_subnet_ids   │
                    └───┬──────────┬───────┘
              vpc_id    │          │   vpc_id
          ┌─────────────┘          └──────────────┐
          ▼                                       ▼
┌──────────────────┐   sg_id (source)   ┌──────────────────┐
│  SG Module (API) │───────────────────▶│  SG Module (RDS) │
│  Output: sg_id   │  5432 só da API    │  Output: sg_id   │
└────────┬─────────┘                    └────────┬─────────┘
         │ sg_id                                 │ sg_id
         ▼                                       ▼
┌──────────────────┐                    ┌──────────────────┐
│    EC2 Module    │                    │    RDS Module    │
│ in: subnet_id    │◀─ public_subnet_ids│ in: private_     │◀─ private_subnet_ids
│     (VPC)        │   (VPC)            │   subnet_ids     │   (VPC)
│ out: public_ip   │                    │ out: db_endpoint │──▶ (env var da API)
└──────────────────┘                    └──────────────────┘
```

Ordem de criação: **VPC → SG API → SG RDS → (EC2 e RDS em paralelo)**.

- **Módulo criado primeiro e por quê:** o **VPC**, porque todos os outros precisam de algo dele: os SGs precisam do `vpc_id`, a EC2 precisa de uma subnet pública e o RDS precisa das subnets privadas. Sem a rede não há onde colocar nada.
- **Output da VPC que os Security Groups consomem:** o `vpc_id`, porque todo Security Group pertence a uma VPC.
- **Quantos módulos o EC2 depende:** **2**: o módulo **VPC** (`subnet_id`) e o módulo **Security Group da API** (`sg_id`). Indiretamente o SG também depende da VPC.
- **O que acontece com os outros módulos ao destruir a VPC:** todos caem junto. O Terraform segue o grafo de dependências ao contrário: destrói primeiro EC2 e RDS, depois os SGs e por último a VPC. A AWS não deixa apagar uma VPC que ainda tenha ENIs, SGs ou subnets em uso. Por isso o RDS precisa de proteção (`deletion_protection`, `prevent_destroy`, snapshot final).
- **Vantagem de um módulo genérico de Security Group:** um único código testado serve para qualquer SG (API, RDS, Redis, Load Balancer), mudando só a lista de regras. Evita duplicação, padroniza tags e nomes, e uma melhoria (por exemplo, proibir SSH de `0.0.0.0/0`) vale para todos de uma vez. Criar o SG do Redis no futuro não exige módulo novo.

### Discussão em grupo

- Uma alternativa seria um módulo `network` (VPC + SGs) e um módulo `app` (EC2 + RDS). Fica mais simples de chamar, mas menos reutilizável.
- 3 ambientes sem módulos: ~270 linhas repetidas. Com módulos: ~90 linhas nos módulos + ~25 por ambiente (~165), e a diferença cresce a cada ambiente novo.
- Maior dificuldade ao refatorar código existente: os recursos mudam de endereço no state (`aws_vpc.dev` → `module.vpc["dev"].aws_vpc.this`). Sem blocos `moved {}` ou `terraform state mv`, o Terraform destruiria e recriaria tudo.
- `for_each` com um mapa `{ dev = {...}, staging = {...}, prod = {...} }` cria os três ambientes com um único bloco `module`.
