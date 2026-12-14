# Aula 07 — Trabalho em Aula

**Aluno:** Yuri Sanches  
**RA:** 6325238

## Parte 1 — Sentindo o problema grande

**1. Qual foi a primeira sensação ao ler o pedido?**

No primeiro momento, pareceu um projeto grande e complicado, porque envolve várias funcionalidades diferentes. Não foi possível imaginar toda a solução de uma vez, mas ficou mais fácil entender quando pensamos em cada funcionalidade separadamente.

**2. Se pedíssemos tudo de uma vez para uma IA, o que provavelmente aconteceria?**

A IA poderia gerar um projeto muito grande, com erros, funcionalidades incompletas e dificuldade de manutenção. Por isso, é melhor dividir o desenvolvimento em partes menores e implementar uma funcionalidade por vez.

## Parte 2 — Dividir para conquistar

### Atividade A — Listar as partes

Identificamos 14 partes para desenvolver o aplicativo:

1. Criar o cadastro de usuários.
2. Fazer o login dos usuários.
3. Criar uma tarefa com título e descrição.
4. Listar as tarefas existentes.
5. Visualizar os detalhes de uma tarefa.
6. Editar as informações de uma tarefa.
7. Definir prazo para as tarefas.
8. Definir prioridade para as tarefas.
9. Atribuir tarefas a outros usuários.
10. Marcar tarefas como concluídas.
11. Adicionar comentários nas tarefas.
12. Enviar notificações quando uma tarefa for atribuída.
13. Criar um painel para o gestor acompanhar as tarefas.
14. Permitir filtrar tarefas por responsável, prazo, prioridade e status.

### Atividade B — Ordenar as partes

A ordem escolhida para desenvolver o aplicativo seria:

| Ordem | Funcionalidade | Motivo |
|---:|---|---|
| 1 | Cadastro de usuários | Necessário para identificar as pessoas. |
| 2 | Login | Permite acessar o sistema com segurança. |
| 3 | Criar tarefas | É a funcionalidade principal do aplicativo. |
| 4 | Listar tarefas | Permite visualizar as tarefas cadastradas. |
| 5 | Visualizar detalhes | Permite consultar todas as informações. |
| 6 | Editar tarefas | Permite corrigir ou atualizar informações. |
| 7 | Definir prazo | Organiza as datas de entrega. |
| 8 | Definir prioridade | Ajuda a organizar a importância das tarefas. |
| 9 | Atribuir tarefas | Permite distribuir atividades entre os usuários. |
| 10 | Concluir tarefas | Permite acompanhar o progresso. |
| 11 | Adicionar comentários | Facilita a comunicação da equipe. |
| 12 | Enviar notificações | Avisa os usuários sobre novas atribuições. |
| 13 | Criar painel do gestor | Permite acompanhar o andamento geral. |
| 14 | Criar filtros | Facilita a busca e organização das tarefas. |

### Atividade C — Escolher a parte mais difícil

**Parte escolhida:** Criar o painel do gestor.

Escolhi essa parte porque precisa reunir informações de várias funcionalidades, como tarefas, responsáveis, prazos, prioridades e status.

**Prompt para a IA:**

Crie um painel administrativo para o gestor visualizar todas as tarefas da equipe. Mostre a quantidade de tarefas pendentes, em andamento e concluídas, permitindo filtrar por responsável e prazo. Utilize as informações já cadastradas no sistema e apresente os dados de forma organizada.

## Parte 3 — Discussão em Classe

**1. Quantas partes encontramos?**

Encontramos 14 partes.

**2. Qual foi a ordem escolhida e por quê?**

Começamos pelo cadastro e login dos usuários, depois desenvolvemos as funcionalidades principais das tarefas e, por último, criamos as notificações e o painel do gestor. Essa ordem foi escolhida porque algumas funcionalidades dependem de outras para funcionar corretamente.

**3. Leitura do prompt da parte mais difícil.**

O prompt escolhido foi o do painel do gestor. Ele especifica o que precisa ser desenvolvido, quais informações devem aparecer e quais filtros devem estar disponíveis, sem pedir que a IA construa o aplicativo inteiro de uma vez.

## Conclusão

A atividade mostrou que um projeto grande pode ser dividido em várias partes menores, facilitando o desenvolvimento e diminuindo a possibilidade de erros.

Também aprendemos que a ordem de implementação é importante, pois algumas funcionalidades dependem de outras. Essa mesma lógica pode ser utilizada no Kiro com o modo Spec, criando tarefas menores e desenvolvendo uma funcionalidade por vez.