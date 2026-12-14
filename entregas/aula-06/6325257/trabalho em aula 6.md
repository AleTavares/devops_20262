# **Trabalho em Aula — Aula 06: Módulos Terraform**

**Aluno:** Luiza Carneiro Rolfsen  
**RA:** 6325257  
**Data:** 10/12/2026

## **Parte 1 — Identificação de Duplicação**

### **1\. Blocos de recursos duplicados entre dev e staging**

Existem **7 blocos de recursos duplicados** entre os ambientes:

1. `aws_vpc` — criação da VPC.  
2. `aws_subnet` — primeira subnet pública.  
3. `aws_subnet` — segunda subnet pública.  
4. `aws_internet_gateway` — Internet Gateway.  
5. `aws_security_group` — Security Group da API.  
6. `aws_security_group` — Security Group do RDS.  
7. `aws_instance` — instância EC2 da API.

Os recursos possuem praticamente a mesma estrutura, sendo alterados principalmente os nomes, identificações e configurações específicas de cada ambiente.

### **2\. O que muda entre os blocos dev e staging?**

As principais diferenças são:

* **CIDR da VPC:** dev utiliza `10.0.0.0/16`, enquanto staging utiliza `10.1.0.0/16`.  
* **CIDR das subnets:** dev utiliza `10.0.1.0/24` e `10.0.2.0/24`; staging utiliza `10.1.1.0/24` e `10.1.2.0/24`.  
* **Nomes dos recursos:** os nomes contêm a identificação do ambiente (`dev` ou `staging`).  
* **Tags:** a tag `Environment` muda de acordo com o ambiente.  
* **Referências entre recursos:** cada ambiente utiliza os IDs de sua própria VPC, subnets e Security Groups.

As configurações de portas, protocolos, AMI, tipo da instância e chave SSH permanecem iguais no código apresentado.

### **3\. Módulos que eu criaria**

Criaria quatro módulos principais:

1. **VPC (`modules/vpc`):** responsável pela criação da VPC, subnets públicas e privadas, Internet Gateway e tabelas de rotas.  
2. **Security Group (`modules/security-group`):** responsável pela criação de grupos de segurança com regras de entrada e saída configuráveis.  
3. **EC2 (`modules/ec2`):** responsável pela criação das instâncias EC2 da aplicação.  
4. **RDS (`modules/rds`):** responsável pela criação do banco de dados RDS, utilizando subnets privadas e um Security Group específico.

Essa divisão permite reutilizar os mesmos módulos em diferentes ambientes, alterando apenas os parâmetros necessários.

### **4\. Variáveis (inputs) de cada módulo**

**Módulo VPC:**

* `vpc_cidr`: faixa de endereços IP da VPC.  
* `environment`: identificação do ambiente.  
* `project`: nome do projeto.  
* `availability_zones`: zonas de disponibilidade utilizadas.  
* `public_subnet_cidrs`: faixas de IP das subnets públicas.  
* `private_subnet_cidrs`: faixas de IP das subnets privadas.

**Módulo Security Group:**

* `vpc_id`: ID da VPC onde o Security Group será criado.  
* `name`: nome do Security Group.  
* `ingress_rules`: regras de entrada.  
* `egress_rules`: regras de saída.  
* `environment`: identificação do ambiente.

**Módulo EC2:**

* `ami`: identificador da imagem da instância.  
* `instance_type`: tipo da instância, como `t2.micro`.  
* `subnet_id`: ID da subnet onde a instância será criada.  
* `sg_id`: ID do Security Group associado.  
* `key_name`: nome do par de chaves SSH.  
* `environment`: identificação do ambiente.

**Módulo RDS:**

* `subnet_ids`: IDs das subnets privadas.  
* `sg_id`: ID do Security Group do banco de dados.  
* `engine`: mecanismo do banco de dados, como PostgreSQL.  
* `instance_class`: classe da instância do banco.  
* `db_name`: nome do banco de dados.  
* `username`: usuário do banco de dados.

### **5\. Outputs de cada módulo**

**Módulo VPC:**

* `vpc_id`: ID da VPC criada.  
* `public_subnet_ids`: IDs das subnets públicas.  
* `private_subnet_ids`: IDs das subnets privadas.

**Módulo Security Group:**

* `sg_id`: ID do Security Group criado.

**Módulo EC2:**

* `instance_id`: ID da instância EC2.  
* `public_ip`: endereço IP público da instância.  
* `private_ip`: endereço IP privado da instância.

**Módulo RDS:**

* `db_endpoint`: endereço de conexão do banco de dados.  
* `db_port`: porta de conexão.  
* `db_identifier`: identificador da instância RDS.

### **6\. Linhas para ambiente de produção: código atual vs. com módulos**

**Com o código atual:** seria necessário adicionar aproximadamente mais 90 linhas, copiando e adaptando os recursos do ambiente existente. O tamanho exato dependeria das configurações de produção.

**Com módulos:** seria necessário apenas adicionar as chamadas dos módulos com os parâmetros específicos de produção, como CIDR, nomes, tipo das instâncias e regras de segurança. Isso exigiria muito menos código, aproximadamente 4 chamadas principais de módulos, além das configurações específicas.

Portanto, a utilização de módulos reduz a duplicação, facilita a manutenção e torna a criação de novos ambientes mais rápida.

## **Parte 2 — Design de Módulos (Diagrama de Dependências)**

### **Diagrama de dependências**

```
flowchart TD
    VPC["Módulo VPC<br/>Outputs: vpc_id,<br/>public_subnet_ids,<br/>private_subnet_ids"]

    SG_API["Módulo Security Group API<br/>Output: sg_id"]
    SG_RDS["Módulo Security Group RDS<br/>Output: sg_id"]

    EC2["Módulo EC2<br/>Inputs: subnet_id, sg_id<br/>Output: instance_id, public_ip"]
    RDS["Módulo RDS<br/>Inputs: subnet_ids, sg_id<br/>Output: db_endpoint"]

    VPC -->|"vpc_id"| SG_API
    VPC -->|"vpc_id"| SG_RDS

    VPC -->|"public_subnet_ids"| EC2
    SG_API -->|"sg_id"| EC2

    VPC -->|"private_subnet_ids"| RDS
    SG_RDS -->|"sg_id"| RDS
```

### **Perguntas para o diagrama**

**1\. Qual módulo deve ser criado primeiro? Por quê?**

O módulo VPC deve ser criado primeiro, pois os demais módulos dependem da infraestrutura de rede. Ele fornece o `vpc_id` e os IDs das subnets que serão utilizados pelos Security Groups, EC2 e RDS.

**2\. Os módulos de Security Group dependem de qual output da VPC?**

Dependem do output `vpc_id`, pois precisam saber em qual VPC os grupos de segurança serão criados.

**3\. O módulo EC2 depende de quantos outros módulos?**

O módulo EC2 depende diretamente de dois módulos:

* VPC, para obter o ID da subnet pública onde a instância será criada.  
* Security Group da API, para obter o ID do grupo de segurança que será associado à instância.

**4\. Se você destruir a VPC, o que acontece com os outros módulos?**

Os recursos que dependem da VPC também precisam ser destruídos, pois não podem continuar funcionando sem a infraestrutura de rede à qual estão associados.

O Terraform identifica essas dependências e organiza a ordem de destruição, removendo primeiro os recursos dependentes e, por último, a VPC.

**5\. Qual a vantagem de ter um módulo genérico de Security Group ao invés de um "api-sg" e um "rds-sg" separados?**

Um módulo genérico permite reutilizar a mesma estrutura para diferentes grupos de segurança, alterando apenas as variáveis e regras de cada utilização.

Isso evita duplicação de código, facilita a manutenção e permite criar Security Groups com diferentes configurações sem precisar desenvolver um módulo separado para cada finalidade.

