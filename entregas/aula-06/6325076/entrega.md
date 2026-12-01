# Aula 06 - Biblioteca de Módulos Terraform

**Aluno:** Pablo Augusto  
**RA:** 6325076  
**Projeto:** TechNova

## 1. Objetivo

Criar módulos Terraform reutilizáveis para provisionar infraestrutura na AWS, utilizando a mesma biblioteca nos ambientes dev e staging.

## 2. Estrutura

- `modules/vpc`: VPC, sub-redes, Internet Gateway e tabelas de rotas.
- `modules/security-group`: grupos de segurança com regras dinâmicas.
- `modules/ec2`: instâncias EC2 configuráveis.
- `modules/rds`: banco PostgreSQL e DB Subnet Group.
- `environments/dev`: configuração de desenvolvimento.
- `environments/staging`: configuração de homologação.

## 3. Módulo VPC

Caminho: `modules/vpc`

**Função:** criar a VPC, sub-redes públicas e privadas usando `for_each`, Internet Gateway e tabelas de rotas.

**Entradas:** `project_name`, `environment`, `vpc_cidr` e `subnets`.

**Saídas:** `vpc_id`, `subnet_ids`, `public_route_table_id` e `private_route_table_id`.

## 4. Módulo Security Group

Caminho: `modules/security-group`

**Função:** criar grupos de segurança com regras de entrada e saída configuradas por listas de objetos e blocos dinâmicos.

**Entradas:** `name`, `description`, `vpc_id`, `environment`, `project_name`, `ingress_rules` e `egress_rules`.

**Saídas:** `security_group_id` e `security_group_name`.

## 5. Módulo EC2

Caminho: `modules/ec2`

**Função:** criar instâncias EC2 com configurações personalizadas.

**Entradas:** `ami_id`, `instance_type`, `subnet_id`, `security_group_ids`, `key_name`, `associate_public_ip` e `user_data`.

**Saídas:** `instance_id`, `public_ip` e `private_ip`.

## 6. Módulo RDS

Caminho: `modules/rds`

**Função:** criar um banco PostgreSQL e seu DB Subnet Group.

**Entradas:** `db_name`, `db_username`, `db_password`, `subnet_ids`, `security_group_ids`, `instance_class`, `allocated_storage`, `storage_type`, `multi_az`, `deletion_protection` e `skip_final_snapshot`.

**Saídas:** `db_instance_id`, `db_endpoint`, `db_address`, `db_port` e `db_name`.

A senha do banco é definida como variável sensível.
## 7. Ambientes

Os ambientes dev e staging reutilizam os mesmos módulos, com configurações diferentes.

| Configuração | Dev | Staging |
|---|---|---|
| CIDR da VPC | 10.10.0.0/16 | 10.20.0.0/16 |
| EC2 | t3.micro | t3.small |
| RDS | db.t3.micro | db.t3.micro |
| Multi-AZ | Não | Sim |
| Proteção contra exclusão | Não | Sim |
| Snapshot final | Dispensado | Habilitado |

## 8. Composição dos módulos

- A VPC fornece os IDs das sub-redes e da rede.
- Os Security Groups recebem o ID da VPC.
- A EC2 recebe seu grupo de segurança e uma sub-rede pública.
- O RDS recebe os grupos de segurança e as sub-redes privadas.

## 9. Boas práticas

- Variáveis tipadas e documentadas.
- Outputs com descrições.
- Tags de identificação dos recursos.
- Senha do banco marcada como sensível.
- Separação dos ambientes.
- Arquivos de estado e variáveis locais ignorados pelo Git.
- Banco de dados em sub-redes privadas.

## 10. Validação

A atividade deve ser validada nos dois ambientes com Terraform init, validate e plan. Não é necessário executar apply.

Consulte o arquivo terraform.tfvars.example de cada ambiente e forneça as variáveis necessárias antes de executar o plan.
