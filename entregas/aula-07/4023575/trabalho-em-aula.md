# Trabalho em Aula — Aula 07: Decomposição de Problemas (IA para IaC)

**Aluno:** Emilly Santos de Oliveira
**RA:** 4023575
**Data:** 10/10/2026

## Parte 1 — Sentindo o problema grande

1. **Primeira sensação ao ler o pedido:** não dá para imaginar a solução inteira de uma vez — o pedido mistura dados (tarefas, pessoas, comentários), comportamento (atribuição, conclusão, notificação) e interface (painel do gestor). A sensação é de um blob: sabemos que é viável, mas não por onde começar.
2. **Pedindo tudo de uma vez para uma IA:** o resultado seria genérico e incoerente — a IA inventaria um escopo próprio, entregaria algo intermediário entre CRUD simples e rede social, com telas e decisões de arquitetura que ninguém pediu, e qualquer mudança de rumo exigiria recomeçar o prompt inteiro. Prompt grande demais gera output grande demais e fora de controle.

## Parte 2 — Dividir para conquistar

### Atividade A — Lista de partes pequenas

1. Criar uma tarefa (com título)
2. Listar as tarefas existentes (com filtro por responsável e status)
3. Criar/cadastrar uma pessoa (usuário da equipe)
4. Autenticar um usuário (login simples)
5. Atribuir uma tarefa a uma pessoa
6. Definir prazo de uma tarefa
7. Definir prioridade de uma tarefa
8. Marcar uma tarefa como concluída
9. Comentar em uma tarefa
10. Notificar a pessoa quando uma tarefa for atribuída a ela
11. Listar as notificações de um usuário
12. Painel do gestor: andamento geral (tarefas por status, por pessoa, atrasadas)

### Atividade B — Ordem de execução

1. Modelo de dados base (usuário, tarefa, comentário) — tudo depende disso
2. Cadastro de usuário (3)
3. Autenticação (4)
4. Criar tarefa (1)
5. Listar tarefas (2)
6. Atribuir tarefa (5) — depende de usuário e tarefa existirem
7. Prazo e prioridade (6, 7) — são campos/validações sobre a tarefa já criada
8. Marcar como concluída (8)
9. Comentários (9)
10. Notificação ao atribuir (10) — depende da atribuição existir
11. Listar notificações (11)
12. Painel do gestor (12) — por último, porque agrega dados de todas as partes anteriores

### Atividade C — Parte mais difícil

A parte mais difícil é a **notificação quando algo é atribuído** (item 10): ela é assíncrona, atravessa o fluxo de outra funcionalidade (atribuição) e envolve escolha de canal (e-mail, push, fila).

Prompt pequeno e específico para essa parte:

> "Implemente em Node.js/Express uma rota `POST /tasks/:id/assign` que atribui a tarefa a um usuário e, ao finalizar, publica um evento `task.assigned` numa fila Redis. Não implemente UI, nem e-mail — apenas a publicação no canal. Inclua um teste unitário com supertest."

## Parte 3 — Discussão em Classe

1. Encontrei 12 partes (algumas equivalentes a uma rota de API cada). Grupos com mais ou menos partes apenas dividiram em granularidade diferente — o que importa é cada parte caber em uma frase.
2. A ordem escolhida segue dependência de dados: modelo → usuário → tarefa → atribuição → comentário/notificação → painel. O painel vem por último porque é leitura agregada de tudo que existe antes dele.
3. (Avaliação da turma sobre o prompt acima.)

**Conexão com o laboratório/Kiro:** no papel, a lista que fizemos corresponde às **Tarefas** que o modo Spec do Kiro gera; a ordenação corresponde ao **Design**; e o prompt pequeno da parte mais difícil é exatamente o tamanho de pedido com que se implementa **uma tarefa por vez**.
