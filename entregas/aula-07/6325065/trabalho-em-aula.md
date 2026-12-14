# Trabalho em Aula — Aula 07: Dividir para Conquistar

**Aluno:** Matheus Maciel de Paula
**RA:** 6325065
**Data:** 24/09/2026

## Parte 1 — Sentindo o problema grande

1. **Primeira sensação ao ler o pedido:** parece simples na primeira leitura ("um app de tarefas"), mas quando se tenta imaginar a solução inteira aparecem muitas perguntas ao mesmo tempo: quem são os usuários, como funciona a atribuição, como chega a notificação, o que o painel mostra. Não deu para enxergar tudo de uma vez.
2. **O que aconteceria se pedíssemos tudo de uma vez para a IA:** ela geraria muito código de uma vez, genérico e difícil de revisar. Provavelmente inventaria decisões que ninguém pediu (banco, telas, regras), esqueceria partes (comentários ou notificações) e misturaria tudo em poucos arquivos. Quando algo desse errado, seria difícil saber onde estava o erro, e cada correção quebraria outra parte.

## Parte 2 — Dividir para conquistar

### Atividade A e B — Partes pequenas, já na ordem em que faríamos

1. Cadastrar usuários (nome, e-mail e papel: membro ou gestor)
2. Criar uma tarefa (com título e descrição)
3. Listar as tarefas existentes
4. Editar e excluir uma tarefa
5. Atribuir uma tarefa a uma pessoa
6. Definir prazo da tarefa
7. Definir prioridade da tarefa (baixa, média, alta)
8. Marcar a tarefa como concluída (e reabrir)
9. Filtrar a lista por responsável, status e prioridade ("minhas tarefas")
10. Comentar em uma tarefa
11. Listar os comentários de uma tarefa
12. Notificar a pessoa quando uma tarefa for atribuída a ela
13. Painel do gestor: quantidade de tarefas por status e por pessoa
14. Painel do gestor: tarefas atrasadas (prazo vencido e não concluídas)

**Por que essa ordem:** comecei pelo que as outras partes usam. Sem usuários não há a quem atribuir, e sem tarefa não há o que atribuir, comentar ou concluir. Depois vêm os atributos da tarefa (responsável, prazo, prioridade, status), porque o painel e as notificações dependem desses dados. Notificação e painel ficam por último, porque só fazem sentido quando o resto já funciona e já existem dados para mostrar.

### Atividade C — Parte mais difícil

- **Parte escolhida:** 12, notificar a pessoa quando uma tarefa for atribuída a ela. Envolve reagir a um evento (a atribuição), decidir o canal (no app ou por e-mail), guardar se a notificação foi lida e não pode travar a operação principal se o envio falhar.
- **Prompt pequeno e específico para a IA:** "Na API de tarefas em Node.js/Express que já tem as entidades `User` e `Task`, quando o campo `assigneeId` de uma tarefa for definido ou alterado, crie um registro em uma nova tabela `notifications` (`id`, `userId`, `taskId`, `message`, `read`, `createdAt`) com a mensagem 'Você recebeu a tarefa: <título>'. Crie também `GET /users/:id/notifications`, que lista as não lidas. Não envie e-mail ainda e inclua testes para os dois casos."

## Parte 3 — Discussão em classe

- **Quantas partes encontramos:** 14 partes. Outros grupos chegaram a números diferentes (entre 8 e 15), dependendo de quanto quebraram cada funcionalidade, e isso não é um problema. O importante é cada parte caber em uma frase.
- **O que aprendi comparando com os outros grupos:** a ordem foi quase igual em todos (usuário e tarefa primeiro, painel por último), o que mostra que as dependências guiam a ordem naturalmente. Alguns grupos esqueceram de cadastrar usuários e travaram na atribuição. Os prompts que a turma achou melhores eram os que diziam o contexto (o que já existe), o que fazer e o que *não* fazer. É exatamente o que o modo Spec do Kiro faz: requisitos → design → tarefas, uma de cada vez.
