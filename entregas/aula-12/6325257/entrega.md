# Entrega — Aula 12 (TF)

**Aluno:** Luiza Carneiro Rolfsen
**RA:** 6325257
**Data:** 03/12/2026

## Fork do projeto

- URL: https://github.com/luizarolfsen/implement_Moodle
- Commit desta semana: https://github.com/luizarolfsen/implement_Moodle/commit/f2a5431bb6d1ceff7adfe9dbd2a47dccdd76e6a9

## O que foi feito nesta aula

Nesta aula avancei na implementação da infraestrutura AWS com Terraform. Criei toda a estrutura de pastas e arquivos do zero dentro de terraform/, incluindo os arquivos raiz (versions.tf, variables.tf, outputs.tf, main.tf e terraform.tfvars.example) e os três módulos: networking, compute e database. O módulo networking provisiona a VPC, subnets pública e privadas em duas AZs, Internet Gateway, route table e security groups. O módulo database cria o RDS PostgreSQL 15 em subnets privadas com acesso restrito. O módulo compute provisiona a EC2 com Amazon Linux 2023, usando o LabInstanceProfile via data source e um script user_data.sh que instala Docker e sobe o Moodle automaticamente no boot. Rodei terraform init, terraform validate e terraform plan, todos com sucesso — o plan mostrou 13 recursos a criar. Também configurei as credenciais do AWS Learn Lab e rodei o terraform fmt para garantir formatação correta antes do commit. O próximo passo é preencher o documento de arquitetura (
architecture-design.md
) e implementar o workflow terraform-plan.yml no GitHub Actions.

## Dificuldades encontradas

Ao tentar fazer o push para o GitHub, o envio foi rejeitado porque o diretório .terraform/ havia sido commitado acidentalmente junto com o provider AWS (terraform-provider-aws_v5.100.0_x5, 674 MB), ultrapassando o limite de 100 MB do GitHub. A solução foi usar git filter-branch para reescrever o histórico removendo o diretório .terraform/ de todos os commits, seguido de git push --force. Além disso, o .gitignore foi atualizado para incluir .terraform/ e evitar que isso se repita.