# Trabalho em Aula — Aula 13: Microserviço e Pipeline End-to-End

**Aluno:** Nicolas de Jesus Silva  
**RA:** 6325171

## Implementação

Foi preparado no portfólio `unifaat-devops-portfolio`, em `aula-13/`, o
microserviço Express `technova-notifications` e uma API de pedidos de exemplo.
O serviço inclui rotas de notificações, validação, testes automatizados,
Dockerfile e integração HTTP entre os serviços.

Também foram preparados:

- Docker Compose e um fluxo E2E de criação de pedido e notificação;
- workflow de CI para lint, testes, validação do Compose/Terraform e publicação
  opcional da imagem no Amazon ECR;
- infraestrutura Terraform para EC2 e Security Group, reutilizando o perfil
  preexistente do Learner Lab;
- workflow manual de CD com verificação de saúde e tentativa de rollback para
  uma tag informada.

## Validação realizada

- Os quatro testes do serviço passaram.
- ESLint passou e `npm audit` reportou zero vulnerabilidades.
- O fluxo E2E foi executado com os dois serviços Node iniciados localmente.
- A configuração do Docker Compose foi validada.

## Limitações da validação

O daemon Docker não estava disponível, portanto não foram construídas nem
executadas imagens e o fluxo E2E não foi executado via Compose. Terraform CLI
não estava instalado, então a configuração Terraform não foi validada por
`terraform validate`. Não foram executados workflows do GitHub Actions, push
para ECR, provisionamento ou deploy na AWS.

O código de infraestrutura e os workflows estão preparados, mas a execução no
Learner Lab depende de credenciais temporárias, secrets e state remoto. Nenhuma
execução AWS é afirmada nesta entrega.
