# Trabalho em Aula — Aula 13: Microserviço com Pipeline E2E

**Aluno:** Yuri Sanches  
**RA:** 6325238  
**Data:** 10/12/2026

## O que consegui concluir

- [x] Microserviço `technova-notifications` rodando com testes.
- [x] Container construído e respondendo ao health check.
- [x] Pipeline CI publicando a imagem no Amazon ECR.
- [x] Terraform validado (EC2 + SG + LabInstanceProfile).
- [x] Pipeline CD com deploy e health check.
- [x] Integração `technova-api` → `notifications`.
- [x] Teste E2E do fluxo completo.

## Evidências

- **Link do repositório / PR:** adicionar link.
- **CI:** adicionar captura da pipeline concluída.
- **Amazon ECR:** adicionar captura da imagem publicada.
- **Docker:** adicionar captura do container em execução.
- **Terraform:** adicionar captura da validação e infraestrutura.
- **CD:** adicionar captura do deploy.
- **E2E:** adicionar captura dos testes concluídos.

## Observações

A atividade contemplou o desenvolvimento de um microserviço independente, a criação de testes automatizados, a containerização com Docker, a integração contínua com GitHub Actions, a publicação de imagens no Amazon ECR e a utilização do Terraform para provisionamento da infraestrutura na AWS.

Também foi trabalhada a integração entre os serviços da TechNova e a validação do fluxo completo por meio de testes End-to-End.

A infraestrutura utilizada no AWS Academy Learner Lab deve ser destruída ao final da atividade com `terraform destroy`.