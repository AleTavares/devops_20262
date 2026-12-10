# Trabalho em Aula — Aula 07: Decompondo um Problema Complexo

**Aluno:** Carina Gonçalves dos Santos Dalpino
**RA:** 6325109

---

## Parte 1 — Sentindo o problema grande

1. **Primeira sensação ao ler o pedido:**
   O pedido junta muitas funcionalidades de uma vez (tarefas, atribuição, prazo, prioridade, comentários, notificação e painel do gestor). Não dá para imaginar a solução inteira de uma vez, e é difícil saber por onde começar.
2. **O que aconteceria se pedíssemos tudo de uma vez para uma IA?**
   A IA tentaria entregar tudo num bloco só. O mais provável é sair um código grande, com partes incompletas ou inventadas e regras esquecidas (por exemplo, a notificação ao atribuir), difícil de testar e de corrigir.

---

## Parte 2 — Dividir para conquistar

### Atividade A — Listar as partes

1. Criar uma tarefa (com título)
2. Listar as tarefas existentes
3. Cadastrar pessoas/usuários da equipe
4. Atribuir uma tarefa a uma pessoa
5. Definir prazo da tarefa
6. Definir prioridade da tarefa
7. Marcar a tarefa como concluída
8. Comentar numa tarefa
9. Notificar a pessoa quando uma tarefa for atribuída a ela
10. Painel do gestor com o andamento de todas as tarefas

### Atividade B — Ordenar as partes

A ordem é a da lista acima. Motivos:

- **1 e 2 primeiro:** tudo depende de existir uma tarefa e de conseguir vê-la.
- **3 antes de 4:** só dá para atribuir a uma pessoa que já existe.
- **5, 6 e 7** só acrescentam campos e estado à tarefa, então vêm depois da base e antes das partes que dependem deles.
- **8 (comentários)** depende de tarefa e de pessoa (quem comentou).
- **9 (notificação)** depende da atribuição (4), porque é ela que dispara o aviso.
- **10 (painel)** por último, porque lê os dados de todas as outras partes (status, prazo, prioridade, responsável).

### Atividade C — Parte mais difícil

**Parte escolhida:** 9, notificar a pessoa quando uma tarefa for atribuída a ela. Ela depende da atribuição, exige decidir como o aviso chega (e-mail, tela) e tem o risco de duplicar ou de falhar sem avisar ninguém.

**Prompt pequeno e específico para a IA:**

> "Já existe uma função `atribuirTarefa(tarefaId, pessoaId)`. Faça com que, depois de atribuir, seja registrada uma notificação para essa pessoa com o título da tarefa e a data, sem notificar de novo se a tarefa for atribuída à mesma pessoa. Se registrar a notificação falhar, a atribuição continua valendo e o erro vai para o log."

---

## Parte 3 — Discussão em classe e o que fiz no laboratório

A atividade da Parte 2 acima foi respondida por mim por escrito. Não tenho registro da discussão em grupo e do fechamento feito em sala (quantas partes cada grupo achou e a avaliação dos prompts), então não vou descrevê-los.

Usei a mesma habilidade no laboratório: no problema da **API de reserva de salas**, dividi o pedido em 6 partes pequenas, da mais simples para a mais difícil, e implementei uma por vez com o modo Spec do Kiro (requisitos, design e tarefas). A regra de conflito de horário (mesma sala e mesmo horário = 409) foi tratada como uma tarefa isolada, por ser a mais difícil. O registro completo está em `processo-spec.md`, e o código em `server.js`, nesta mesma pasta.

O aprendizado principal: cada parte pequena pode ser pedida, testada e corrigida sozinha, e a ordem importa, porque algumas partes dependem de outras.
