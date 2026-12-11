# Processo Spec-Driven — Reserva de Salas | Gabriel Carneiro da Silva (6325300)

> **Transparência sobre o uso de IA:** este TF foi feito com o **Claude Code**
> (assistente de IA da Anthropic) como copiloto, e não com o Kiro. O método foi
> o mesmo do modo Spec do Kiro: **Requisitos → Design → Tarefas**, depois uma
> tarefa por vez, com validação em cada uma. Os três documentos estão em
> [`specs/`](specs/).

## 1. Como eu dividi o problema

O pedido ("API de reserva de salas") foi quebrado em partes que cabem em uma frase:

1. Subir um servidor Express vazio com `/health` (prova de que o esqueleto funciona)
2. Guardar dados em memória (salas, reservas, contador de IDs)
3. Cadastrar sala, com nome obrigatório
4. Impedir sala com nome repetido
5. Listar salas
6. Criar reserva, validando campos, datas e se a sala existe
7. **Regra de conflito de horário, isolada como uma função pura** (a parte mais difícil)
8. Ligar a regra de conflito na criação de reserva
9. Cancelar reserva e conferir que o horário volta a ficar livre
10. Listar reservas de um funcionário
11. Testes automatizados
12. README

A regra de conflito (7) ficou **separada** da rota (8) de propósito: primeiro a
lógica é provada sozinha, e só depois entra na API.

## 2. Requisitos (o quê)

Resumo de [`specs/requirements.md`](specs/requirements.md): RF1 cadastrar sala,
RF2 listar salas, RF3 criar reserva, **RF4 impedir conflito**, RF5 cancelar e
RF6 listar por funcionário, mais os RNFs (memória, JSON, porta configurável, testes).

O que precisou ser decidido ou acrescentado além do enunciado:
- **"Horário" virou `inicio` + `fim` (ISO 8601).** Com um campo só (`"14:00"`) não
  dá para detectar sobreposição parcial (14:00–15:00 contra 14:30–15:30), que é
  justamente o caso que o enunciado quer bloquear.
- **Reservas encostadas não conflitam (RF4.2).** O enunciado não fala disso. Se a
  comparação usasse `<=`, uma reunião das 15:00 seria bloqueada pela das 14:00–15:00.
- **Sala inexistente → 404 (RF3.4)** e **nome duplicado → 409 (RF1.4).** Sem o RF3.4
  seria possível reservar a "sala 99".

## 3. Design (como)

Resumo de [`specs/design.md`](specs/design.md):
- `src/app.js` monta o Express e `src/server.js` só faz `listen`. Isso permite
  testar o app numa porta aleatória.
- `src/routes/salas.js` e `src/routes/reservas.js` cuidam de HTTP e validação.
- `src/store.js` guarda os arrays em memória e as regras (`temConflito`).

O que foi simplificado:
- Uma estrutura em camadas (`controllers/services/repositories`) foi descartada.
  Para 6 rotas em memória seria cerimônia sem ganho.
- O cancelamento é um *hard delete* (remove do array), sem status nem histórico,
  porque o requisito é só cancelar. Um efeito colateral bom: a reserva cancelada
  some e não conta mais para conflito (RF4.4), sem nenhum código extra.
- Os testes usam `node:test` com o `fetch` nativo, em vez de Jest/Supertest:
  zero dependências de teste.

## 4. Tarefas (os passos pequenos)

```
[x] 1.  Estrutura do projeto + GET /health
[x] 2.  Store em memória (salas, reservas, IDs)
[x] 3.  POST /salas com validação de nome/capacidade
[x] 4.  Bloquear nome de sala duplicado (409)
[x] 5.  GET /salas
[x] 6.  POST /reservas com validações (campos, datas, fim > inicio, sala existe)
[x] 7.  Regra de conflito isolada (temConflito) + teste dos casos
[x] 8.  Ligar a regra no POST /reservas (409 com a reserva conflitante)
[x] 9.  DELETE /reservas/:id e conferir que o horário fica livre
[x] 10. GET /reservas?funcionario=NOME (case-insensitive, ordenado)
[x] 11. Testes automatizados (npm test)
[x] 12. README com comandos e exemplos
```

## 5. Implementação e validação

As saídas abaixo são reais, executadas com a API rodando localmente (`PORT=3077`).

**Tarefa 1: esqueleto no ar**
```
$ curl http://localhost:3077/health
{"status":"ok"}  [HTTP 200]
```

**Tarefas 3 e 5: cadastrar sala, validação e listagem**
```
$ curl -X POST -H Content-Type:application/json -d {"nome":"Sala Azul","capacidade":8} http://localhost:3077/salas
{"id":1,"nome":"Sala Azul","capacidade":8}  [HTTP 201]

$ curl -X POST -H Content-Type:application/json -d {"nome":""} http://localhost:3077/salas
{"erro":"O campo 'nome' é obrigatório"}  [HTTP 400]

$ curl http://localhost:3077/salas
[{"id":1,"nome":"Sala Azul","capacidade":8}]  [HTTP 200]
```

**Tarefas 6 a 8: reserva e conflito de horário (a parte crítica)**
```
$ curl -X POST ... -d {"salaId":1,"funcionario":"Ana","inicio":"2026-12-15T14:00:00Z","fim":"2026-12-15T15:00:00Z"} .../reservas
{"id":1,"salaId":1,"funcionario":"Ana","inicio":"2026-12-15T14:00:00.000Z","fim":"2026-12-15T15:00:00.000Z"}  [HTTP 201]

# sobreposição parcial (14:30–15:30) -> bloqueado
$ curl -X POST ... -d {"salaId":1,"funcionario":"Bruno","inicio":"2026-12-15T14:30:00Z","fim":"2026-12-15T15:30:00Z"} .../reservas
{"erro":"Conflito de horário: a sala 1 já está reservada entre 2026-12-15T14:00:00.000Z e 2026-12-15T15:00:00.000Z","reservaConflitante":{...}}  [HTTP 409]

# encostada (15:00–16:00) -> permitido
$ curl -X POST ... -d {"salaId":1,"funcionario":"Bruno","inicio":"2026-12-15T15:00:00Z","fim":"2026-12-15T16:00:00Z"} .../reservas
{"id":2,...}  [HTTP 201]
```

**Tarefas 9 e 10: listar por funcionário, cancelar e liberar o horário**
```
$ curl http://localhost:3077/reservas?funcionario=ana
[{"id":1,"salaId":1,"funcionario":"Ana",...}]  [HTTP 200]

$ curl -X DELETE http://localhost:3077/reservas/1
  [HTTP 204]

# o horário 14:30–15:00, antes bloqueado, agora é aceito
$ curl -X POST ... -d {"salaId":1,"funcionario":"Bruno","inicio":"2026-12-15T14:30:00Z","fim":"2026-12-15T15:00:00Z"} .../reservas
{"id":3,...}  [HTTP 201]
```

**Tarefa 11: testes automatizados (`npm test`)**
```
ok 8 - conflito: mesmo horário na mesma sala retorna 409
ok 9 - conflito: sobreposição parcial retorna 409
ok 10 - conflito: reserva dentro de outra retorna 409
ok 11 - sem conflito: reservas encostadas (fim == inicio) são permitidas
ok 12 - sem conflito: mesmo horário em salas diferentes
ok 13 - DELETE /reservas/:id cancela e libera o horário
...
# tests 16
# pass 16
# fail 0
```

## 6. A IA errou em algum momento?

Sim, uma vez, e a validação por etapa pegou o erro na hora:
- **O script de teste gerado estava errado para o Node 22.** O `package.json`
  veio com `"test": "node --test test/"`. No Node 22, passar o diretório faz o
  Node tentar carregar `test` como módulo, e o resultado foi
  `Error: Cannot find module '...\6325300\test'` e `# fail 1`. A correção foi
  usar só `node --test`, que descobre sozinho os arquivos `*.test.js`. Depois
  disso, 16/16 testes passaram.

Por que não houve erros maiores (alucinação de regra de negócio):
- A regra de conflito foi escrita **antes** como especificação
  (`inicio < fim && fim > inicio`, com operadores estritos) e só depois
  implementada. A IA não teve que "adivinhar" o que é conflito.
- Cada tarefa era pequena e verificável com um `curl`. Se algo saísse errado,
  ficaria evidente naquele passo, e não no fim de tudo.

## 7. Reflexão

Se o pedido fosse "faça uma API de reservas completa" de uma vez, o mais
provável seria receber muito código de uma vez: camadas desnecessárias,
banco de dados que não foi pedido e, principalmente, uma regra de conflito
"parecendo certa" mas sem tratar sobreposição parcial ou reservas encostadas.
O erro só apareceria no uso real, e seria difícil saber em que parte está.

Com Spec-Driven, as **decisões** (o que é conflito, o que acontece com a
reserva cancelada, qual o formato do horário) ficam escritas e revisáveis antes
do código. A IA vira executora de passos pequenos, e cada passo é conferido.
O aprendizado principal: **o trabalho de pensar (decompor e especificar) não
pode ser terceirizado para a IA**. É ele que permite perceber quando ela erra,
como no caso do script de teste acima.
