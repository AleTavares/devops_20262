# Trabalho em Aula — Aula 06: Módulos Terraform

**Aluno:** Andreyh Rodrigues de Souza  
**RA:** 6325231  
**Data:** Aula 06 (entregue em 10/12/2026)

## Parte 1 — Identificação de Duplicação

1. **Blocos de recursos duplicados entre dev e staging:** **7 blocos**, cada um repetido nos 2 ambientes (14 no total):
   - `aws_vpc`;
   - `aws_subnet` public_1;
   - `aws_subnet` public_2;
   - `aws_internet_gateway`;
   - `aws_security_group` da API;
   - `aws_security_group` do RDS;
   - `aws_instance` da API.
2. **O que muda entre dev e staging:** apenas
   - o **nome do ambiente** (`dev`/`staging`) nos nomes e tags;
   - o **CIDR da VPC** (`10.0.0.0/16` × `10.1.0.0/16`);
   - os **CIDRs das subnets**, derivados da VPC (`10.0.1.0/24` × `10.1.1.0/24`, etc.).

   A AMI, o `instance_type`, as AZs, as portas e o `key_name` são idênticos.

   Problemas copiados nos dois ambientes:
   - SSH aberto para `0.0.0.0/0`;
   - AMI fixa;
   - o código não cria route table com rota para o IGW, então as subnets "públicas" nem chegam à internet.
3. **Módulos que eu criaria (mín. 3):**
   - `modules/vpc`: VPC, subnets públicas e privadas, IGW, route tables e associações.
   - `modules/security-group`: SG genérico com regras de ingress/egress configuráveis.
   - `modules/ec2`: instância da API.
   - `modules/rds`: DB subnet group e instância PostgreSQL.
   - Um `environments/{dev,staging,prod}/main.tf` (ou um `for_each`) que só instancia os módulos com valores diferentes.
4. **Variáveis (inputs) de cada módulo:**
   - **vpc:** `environment`, `project`, `vpc_cidr`, `public_subnet_cidrs` (list), `private_subnet_cidrs` (list), `availability_zones` (list), `tags` (map).
   - **security-group:** `name`, `description`, `vpc_id`, `ingress_rules` (list de objetos: portas, protocolo, `cidr_blocks` ou `source_security_group_id`), `egress_rules`, `tags`.
   - **ec2:** `name`, `ami_id` (ou filtro de AMI), `instance_type` (default `t2.micro`), `subnet_id`, `security_group_ids` (list), `key_name`, `user_data`, `tags`.
   - **rds:** `identifier`, `engine_version`, `instance_class`, `allocated_storage`, `db_name`, `username`, `password` (`sensitive`), `subnet_ids` (privadas), `security_group_ids`, `multi_az`, `tags`.
5. **Outputs de cada módulo:**
   - **vpc:** `vpc_id`, `vpc_cidr`, `public_subnet_ids`, `private_subnet_ids`, `igw_id`.
   - **security-group:** `sg_id`, `sg_name`.
   - **ec2:** `instance_id`, `public_ip`, `public_dns`, `private_ip`.
   - **rds:** `endpoint`, `address`, `port`, `db_name`.
6. **Linhas para um ambiente de produção (código atual vs com módulos):**
   - **Código atual:** copiar e colar mais ~90 linhas (metade do arquivo de 180) e trocar os valores à mão, com risco de esquecer algum (por exemplo, manter `10.1.0.0/16` e gerar conflito de CIDR).
   - **Com módulos:** ~20–30 linhas, chamando 4 módulos com outros valores. Com `for_each` sobre um mapa de ambientes, basta **1 entrada nova** no mapa (~5 linhas).
   - Para 3 ambientes: ~270 linhas sem módulos, contra ~150 linhas dos módulos (escritas uma vez) mais ~25 por ambiente.

## Parte 2 — Design de Módulos (Diagrama de Dependências)

```
                    ┌─────────────────────────────┐
                    │ modules/vpc                 │  (1º — base de tudo)
                    │ out: vpc_id                 │
                    │      public_subnet_ids      │
                    │      private_subnet_ids     │
                    └──┬──────────┬────────────┬──┘
              vpc_id   │          │ vpc_id     │
                       ▼          ▼            │
     ┌──────────────────────┐  ┌──────────────────────────────┐
     │ security-group (api) │  │ security-group (rds)         │
     │ in: vpc_id           │  │ in: vpc_id,                  │
     │ out: sg_id ──────────┼─►│     source_sg_id = sg api    │ (2º e 3º)
     └─────────┬────────────┘  │ out: sg_id                   │
               │ sg_id         └──────────────┬───────────────┘
               │   public_subnet_ids[0]       │ sg_id   private_subnet_ids
               ▼          ◄───────────────────│─────────────┘ (da vpc)
     ┌──────────────────────┐        ┌────────▼─────────────┐
     │ modules/ec2          │        │ modules/rds          │  (4º, em paralelo)
     │ in: subnet_id, sg_ids│        │ in: subnet_ids,      │
     │ out: public_ip/dns   │        │     sg_ids           │
     └──────────────────────┘        │ out: endpoint        │
                                     └──────────┬───────────┘
                                                │ endpoint (opcional, via user_data
                                                ▼  para a EC2 conectar no banco)
```

Ordem de criação: **VPC → SG da API → SG do RDS → (EC2 e RDS em paralelo)**. Se a EC2 receber o endpoint do RDS no `user_data`, o RDS vem antes da EC2. O Terraform calcula essa ordem sozinho a partir das referências entre outputs e inputs.

- **Módulo criado primeiro e por quê:** o **VPC**. Todos os outros recursos vivem dentro dela e precisam do `vpc_id` ou dos IDs de subnet, que só existem depois que ela é criada. Ele é a raiz do grafo de dependências.
- **Output da VPC que os Security Groups consomem:** `vpc_id` (todo SG pertence a uma VPC).
- **Quantos módulos o EC2 depende:** **2 diretamente:** `vpc` (`public_subnet_ids`) e `security-group` da API (`sg_id`). São 3 se consumir o endpoint do `rds`.
- **O que acontece com os outros módulos ao destruir a VPC:** como todos dependem dela, o Terraform destrói **primeiro** os dependentes (EC2, RDS e SGs) e por último a VPC, na ordem inversa do grafo. O `plan` mostra tudo que será destruído. Fora do Terraform, a AWS nem deixa apagar uma VPC com recursos dentro (`DependencyViolation`).
- **Vantagem de um módulo genérico de Security Group:**
  - um único código, testado, serve para API, RDS, Redis, ALB e bastion: só mudam as regras passadas como variável;
  - uma correção ou boa prática (descrição obrigatória, tags, bloqueio de `0.0.0.0/0` na porta 22 via `validation`) vale para todos;
  - menos código para manter, sem módulos quase iguais (`api-sg`, `rds-sg`, `redis-sg`...).

### Discussão em grupo
- **Linhas para 3 ambientes:** ~270 sem módulos × ~150 dos módulos (escritas uma vez) + ~75 de chamadas.
- **Maior dificuldade ao refatorar:** o endereço dos recursos muda (`aws_vpc.dev` → `module.vpc["dev"].aws_vpc.this`), e sem blocos `moved {}` ou `terraform state mv` o Terraform tentaria destruir e recriar a infraestrutura em produção.
- **`for_each`:** sim. `module "env" { for_each = var.environments ... }` com um mapa `{ dev = { cidr = "10.0.0.0/16" }, staging = { cidr = "10.1.0.0/16" } }` cria os dois ambientes com um único bloco. Mesmo assim, em produção, o ideal é separar o state por ambiente (diretórios ou workspaces), para um erro em dev não afetar prod.
