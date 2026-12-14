# TA — Trabalho Anterior | Aula 05: RDS e Remote State

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

**Qual é a principal vantagem do Amazon RDS sobre instalar PostgreSQL manualmente em um EC2?**

- [ ] A) RDS é mais barato que EC2
- [ ] B) RDS permite acesso SSH ao servidor do banco
- [x] C) RDS gerencia patches, backups e failover automaticamente
- [ ] D) RDS suporta mais tipos de banco de dados que PostgreSQL instalado manualmente

**Resposta: C) RDS gerencia patches, backups e failover automaticamente**

**Justificativa:** O RDS é gerenciado: patches, backups automáticos e failover ficam por conta da AWS, diferente de manter o PostgreSQL na mão em um EC2.

## Questão 2

**Por que o DB Subnet Group do RDS exige subnets em pelo menos 2 Availability Zones diferentes?**

- [ ] A) Porque o RDS sempre roda em 2 AZs simultaneamente
- [ ] B) Para distribuir o custo entre diferentes data centers
- [x] C) Para garantir resiliência e possibilitar Multi-AZ no futuro
- [ ] D) Porque subnets em 1 AZ não suportam PostgreSQL

**Resposta: C) Para garantir resiliência e possibilitar Multi-AZ no futuro**

**Justificativa:** Exigir subnets em 2 AZs garante resiliência e deixa o caminho aberto para Multi-AZ, mesmo que no início rode em uma AZ só.

## Questão 3

**Por que o state remoto (S3) é crítico para equipes que trabalham com Terraform?**

- [ ] A) Porque o state local é mais lento para operações de plan
- [x] B) Porque permite que todos os membros da equipe compartilhem o mesmo state e colaborem
- [ ] C) Porque a AWS exige state remoto para provisionar recursos
- [ ] D) Porque o state local não funciona com recursos RDS

**Resposta: B) Porque permite que todos os membros da equipe compartilhem o mesmo state e colaborem**

**Justificativa:** State remoto no S3 é compartilhado pela equipe inteira, evitando que cada um trabalhe com um state local divergente.

## Questão 4

**Qual é o propósito da tabela DynamoDB configurada no backend S3 do Terraform?**

- [ ] A) Armazenar os outputs do Terraform para consulta
- [ ] B) Fazer backup do state em caso de falha do S3
- [x] C) Impedir que duas execuções simultâneas de Terraform modifiquem o state ao mesmo tempo
- [ ] D) Armazenar as variáveis sensíveis (senhas) separadas do state

**Resposta: C) Impedir que duas execuções simultâneas de Terraform modifiquem o state ao mesmo tempo**

**Justificativa:** A tabela DynamoDB faz o locking do state, impedindo que dois `terraform apply` simultâneos corrompam o arquivo.
