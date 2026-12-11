# Trabalho em Aula — Aula 07: Dividir para Conquistar

**Aluno:** Andreyh Rodrigues de Souza  
**RA:** 6325231  
**Data:** Aula 07 (entregue em 10/12/2026)

> O enunciado desta aula diz que não há entrega formal. Registro as respostas aqui para completar o conjunto de trabalhos em aula.

## Parte 1 — Sentindo o problema grande

1. **Primeira sensação:** é muita coisa de uma vez: tarefas, pessoas, prazos, prioridades, comentários, notificações e painel. Não dá para imaginar a solução inteira de cara; parecem vários sistemas juntos e não fica claro por onde começar.
2. **Se pedíssemos tudo de uma vez para uma IA:** ela geraria um código grande e genérico, com decisões tomadas por conta própria (banco, autenticação, formato de notificação). Provavelmente teria partes incompletas ou que não se encaixam, e seria difícil revisar, testar e descobrir onde está o erro. Ela também "inventaria" requisitos que ninguém pediu e esqueceria outros.

## Parte 2 — Dividir para conquistar

### Atividade A e B — Partes, já na ordem em que eu faria

| Ordem | Parte (uma frase) | Depende de |
|:-:|---|---|
| 1 | Cadastrar uma pessoa (nome e e-mail) | — |
| 2 | Criar uma tarefa com título | — |
| 3 | Listar as tarefas existentes | 2 |
| 4 | Editar e excluir uma tarefa | 2 |
| 5 | Definir prazo (data) de uma tarefa | 2 |
| 6 | Definir prioridade (baixa/média/alta) de uma tarefa | 2 |
| 7 | Atribuir uma tarefa a uma pessoa | 1, 2 |
| 8 | Listar "minhas tarefas" (atribuídas a mim) | 7 |
| 9 | Marcar uma tarefa como concluída (e reabrir) | 2 |
| 10 | Filtrar/ordenar tarefas por status, prazo e prioridade | 3, 5, 6, 9 |
| 11 | Destacar tarefas atrasadas (prazo vencido e não concluídas) | 5, 9 |
| 12 | Comentar em uma tarefa | 1, 2 |
| 13 | Listar os comentários de uma tarefa | 12 |
| 14 | Gerar uma notificação quando uma tarefa é atribuída a alguém | 7 |
| 15 | Mostrar e marcar como lidas as notificações de uma pessoa | 14 |
| 16 | Perfil de gestor (quem pode ver o painel) | 1 |
| 17 | Painel do gestor: totais por status, por pessoa e atrasadas | 7, 9, 11, 16 |

**Por que essa ordem:** primeiro o que tudo usa (pessoa e tarefa), depois o CRUD básico, depois os atributos (prazo, prioridade, atribuição, status) e só então o que **lê** esses dados: filtros, atrasadas, notificações e painel. O painel fica por último porque depende de quase todas as outras partes estarem prontas e confiáveis.

### Atividade C — A parte mais difícil

**A mais difícil:** a parte 14, notificação ao atribuir uma tarefa. Ela é disparada por um evento, envolve duas pessoas e precisa não duplicar nem notificar quem atribuiu para si mesmo.

**Prompt pequeno e específico para a IA:**
> "Na API de tarefas que já tem as entidades `Pessoa` e `Tarefa` (com campo `responsavelId`), implemente só isto: quando o `responsavelId` de uma tarefa mudar para outra pessoa, crie um registro `Notificacao { id, pessoaId, tarefaId, mensagem, lida=false, criadaEm }` para o novo responsável. Não notifique se a pessoa atribuiu a tarefa a si mesma. Não envie e-mail. Inclua testes unitários para: atribuição nova, reatribuição e autoatribuição."

## Parte 3 — Discussão em Classe

1. **Quantas partes:** 17. Outros números também são válidos: o importante é que cada parte caiba em uma frase e possa ser testada sozinha.
2. **Ordem escolhida:** da base (dados que todos usam) para as funcionalidades que dependem delas, deixando as partes "de leitura agregada" (painel) para o final.
3. **Avaliação do prompt:** ele é pequeno porque trata de **uma** parte. Ele dá o contexto existente (entidades), diz exatamente o que fazer e o que **não** fazer (e-mail), cobre o caso de borda (autoatribuição) e define como validar (testes). Assim a IA não precisa adivinhar.

**Conexão com o Kiro:** a lista de partes corresponde às **Tasks** da Spec, a ordenação ao **Design**, e o prompt pequeno é o jeito de implementar **uma tarefa por vez**. Apliquei isso no TF desta aula (API de reserva de salas, construída tarefa a tarefa).
