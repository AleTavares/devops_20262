# **Aula 07 — Trabalho em Aula**

## **Decomposição de um Aplicativo de Controle de Tarefas**

**Aluno:** Luiza Carneiro Rolfsen  
**RA:** 6325257  
**Data:** 10/12/2026

> **Observação:** a atividade informa que não há entrega formal. Este arquivo reúne as respostas e a decomposição para levar ao laboratório e apoiar a discussão em classe.

## **Parte 1 — Sentindo o problema grande**

### **1\. Qual foi a primeira sensação ao ler o pedido? Deu para imaginar a solução inteira?**

A primeira impressão é que o aplicativo possui muitas funcionalidades e que seria difícil visualizar e desenvolver tudo de uma só vez. Foi possível entender o objetivo geral, mas seria necessário separar o pedido em partes menores para identificar os requisitos e a relação entre as funcionalidades.

### **2\. Se pedíssemos tudo de uma vez para uma IA, o que provavelmente aconteceria?**

A IA poderia gerar uma solução muito extensa e difícil de revisar, deixar funcionalidades incompletas ou interpretar requisitos de maneira diferente do esperado. Também seria mais difícil identificar erros e validar se cada parte funciona corretamente. Por isso, é melhor dividir o projeto em tarefas menores e solicitar a implementação uma de cada vez.

## **Parte 2 — Dividir para conquistar**

### **Atividade A — Listar as partes**

1. Cadastrar os usuários da equipe.  
2. Permitir que o usuário acesse o aplicativo.  
3. Criar uma tarefa com título e descrição.  
4. Listar as tarefas existentes.  
5. Visualizar os detalhes de uma tarefa.  
6. Editar as informações de uma tarefa.  
7. Definir o prazo de uma tarefa.  
8. Definir a prioridade de uma tarefa.  
9. Atribuir uma tarefa a um colega da equipe.  
10. Alterar o status da tarefa para concluída.  
11. Exibir as tarefas atribuídas a cada usuário.  
12. Permitir adicionar comentários em uma tarefa.  
13. Registrar e exibir o histórico de comentários.  
14. Notificar o usuário quando uma tarefa for atribuída a ele.  
15. Criar um painel para o gestor acompanhar o andamento das tarefas.  
16. Exibir no painel indicadores, como tarefas pendentes, concluídas e atrasadas.

### **Atividade B — Ordenar as partes**

A ordem proposta considera primeiro as funcionalidades necessárias para identificar os usuários e criar tarefas. Depois, são adicionadas as funcionalidades de organização, colaboração, notificações e acompanhamento.

1. Cadastrar os usuários da equipe.  
2. Permitir que o usuário acesse o aplicativo.  
3. Criar uma tarefa com título e descrição.  
4. Listar as tarefas existentes.  
5. Visualizar os detalhes de uma tarefa.  
6. Editar as informações de uma tarefa.  
7. Definir o prazo de uma tarefa.  
8. Definir a prioridade de uma tarefa.  
9. Atribuir uma tarefa a um colega da equipe.  
10. Exibir as tarefas atribuídas a cada usuário.  
11. Alterar o status da tarefa para concluída.  
12. Permitir adicionar comentários em uma tarefa.  
13. Registrar e exibir o histórico de comentários.  
14. Notificar o usuário quando uma tarefa for atribuída a ele.  
15. Criar um painel para o gestor acompanhar o andamento das tarefas.  
16. Exibir no painel indicadores, como tarefas pendentes, concluídas e atrasadas.

**Justificativa da ordem:** primeiro é necessário ter usuários cadastrados e acesso ao sistema. Em seguida, é possível criar e consultar tarefas. Depois, podem ser adicionadas as opções de edição, prazo, prioridade e atribuição. As funcionalidades de colaboração, notificações e painel dependem das tarefas e de suas informações já estarem disponíveis.

### **Atividade C — Escolher a parte mais difícil**

**Parte escolhida:** painel do gestor para acompanhar o andamento de todas as tarefas.

Essa parte pode ser mais complexa porque precisa reunir informações de várias tarefas e usuários, organizar os dados e apresentar indicadores de acompanhamento.

**Prompt para a IA:**

> Implemente um painel para o gestor acompanhar as tarefas da equipe. Exiba a quantidade de tarefas pendentes, concluídas e atrasadas, além de permitir visualizar as tarefas por responsável. Utilize os dados de tarefas já existentes no sistema e mantenha o painel atualizado quando houver alterações no status.

## **Parte 3 — Discussão em Classe**

### **1\. Quantas partes foram encontradas?**

Foram identificadas **16 partes**, separadas por funcionalidade. Essa quantidade pode variar conforme o nível de detalhamento utilizado na decomposição.

### **2\. Qual foi a ordem escolhida e por quê?**

A ordem começa pelo cadastro e acesso dos usuários, passa pela criação e organização das tarefas e termina com funcionalidades de colaboração e acompanhamento. Essa sequência foi escolhida porque as funcionalidades posteriores dependem de dados e recursos criados anteriormente.

### **3\. O prompt da parte mais difícil está pequeno e específico o suficiente? A IA entenderia bem?**

O prompt delimita uma funcionalidade específica — o painel do gestor — e informa quais indicadores e informações devem aparecer. Também explica que os dados devem vir das tarefas existentes e que o painel deve refletir as alterações. Assim, a IA tem um escopo mais claro do que teria ao receber o pedido do aplicativo inteiro.

## **Conexão com o laboratório no Kiro**

* **Listar as partes:** corresponde à geração das tarefas.  
* **Ordenar as partes:** corresponde à organização da sequência no Design.  
* **Escrever um prompt pequeno:** corresponde a implementar uma tarefa por vez.

A principal aprendizagem é que um problema grande pode ser dividido em partes menores, organizadas por dependência e implementadas gradualmente. A decomposição ajuda a orientar a IA e facilita a revisão e a validação de cada funcionalidade.

