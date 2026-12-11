# TA — Trabalho Anterior | Aula 11: Blue/Green e Canary Deployments

**Aluno:** Renan Dias  
**RA:** 6325033  
**Data:** 11/12/2026

Respostas das questões de verificação do `TA.md` da aula, com justificativa de cada alternativa escolhida.

---

## Questão 1

No Blue/Green Deployment, o que acontece com o ambiente Blue APÓS o traffic switch para Green?

- [ ] A) Blue é imediatamente destruído para economizar custos
- [x] B) Blue continua rodando em standby, pronto para rollback se necessário
- [ ] C) Blue recebe 50% do tráfego enquanto Green recebe os outros 50%
- [ ] D) Blue é atualizado automaticamente para a mesma versão do Green

**Resposta: B) Blue continua rodando em standby, pronto para rollback se necessário**

**Justificativa:** Depois do switch, o Blue segue rodando em standby; é isso que permite voltar o tráfego na hora se o Green apresentar problema.

## Questão 2

Qual é a principal vantagem do Canary sobre o Blue/Green quando a mudança é de alto risco?

- [ ] A) Canary é mais barato porque usa menos instâncias
- [x] B) Canary permite validar a nova versão com tráfego real e limitar o impacto de bugs a uma fração dos usuários
- [ ] C) Canary é mais rápido de implementar
- [ ] D) Canary não precisa de Load Balancer

**Resposta: B) Canary permite validar a nova versão com tráfego real e limitar o impacto de bugs a uma fração dos usuários**

**Justificativa:** Canary expõe a versão nova a uma fração do tráfego real primeiro, limitando o impacto de um bug a poucos usuários.

## Questão 3

Durante um rollout canary, a taxa de erro da nova versão sobe para 12% na etapa de 25% do tráfego. O threshold configurado é 5%. O que deve acontecer?

- [ ] A) Continuar o rollout porque 12% é aceitável na etapa inicial
- [ ] B) Pausar o rollout e aguardar a taxa baixar
- [x] C) Rollback imediato: voltar 100% do tráfego para a versão estável
- [ ] D) Aumentar o tráfego para 50% para ter mais dados

**Resposta: C) Rollback imediato: voltar 100% do tráfego para a versão estável**

**Justificativa:** Erro de 12% acima do threshold de 5% é sinal de rollback imediato para a versão estável, não de avançar o rollout.

## Questão 4

Por que o ALB requer subnets em pelo menos 2 Availability Zones (AZs)?

- [ ] A) Porque o ALB precisa de exatamente 2 Target Groups
- [x] B) Para garantir alta disponibilidade — se uma AZ falhar, o ALB continua operando na outra
- [ ] C) Porque o Blue fica em uma AZ e o Green na outra
- [ ] D) Para reduzir custos de data transfer entre AZs

**Resposta: B) Para garantir alta disponibilidade — se uma AZ falhar, o ALB continua operando na outra**

**Justificativa:** ALB em pelo menos 2 AZs garante alta disponibilidade: se uma AZ cair, ele continua atendendo pela outra.
