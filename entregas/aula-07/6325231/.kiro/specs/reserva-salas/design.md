# Design Document — API de Reserva de Salas

## Overview

API Express pequena, com dados em memória. O design separa **regra de negócio**
(sem Express, fácil de testar) das **rotas HTTP** (só traduzem requisição/resposta).
A regra mais delicada — conflito de horário — fica isolada numa função pura.

## Architecture

```
server.js            -> só chama app.listen(PORT)
src/app.js           -> cria o Express, json parser, rotas e tratamento de erro
src/routes/salas.js     -> POST /salas, GET /salas
src/routes/reservas.js  -> POST /reservas, DELETE /reservas/:id, GET /reservas
src/store.js         -> arrays em memória + contadores de id + reset() para testes
src/validacao.js     -> parse de data ISO com fuso, validação de texto/inteiro
src/conflito.js      -> sobrepoe(a, b) e encontrarConflito(reservas, nova)
__tests__/           -> Jest + supertest
```

Decisão de simplificação: **sem camada de "service" e sem classes**. Para seis rotas
e dois arrays, uma camada a mais só aumentaria o código sem ganho. As rotas chamam
diretamente `store`, `validacao` e `conflito`.

## Data Models

```js
// Sala
{ id: 1, nome: "Sala Atlas", capacidade: 8 }          // capacidade opcional (null)

// Reserva
{ id: 1, salaId: 1, funcionario: "Ana",
  inicio: "2026-12-15T13:00:00.000Z",                  // sempre normalizado para UTC
  fim:    "2026-12-15T14:00:00.000Z" }
```

Cancelamento = **remover** a reserva do array (Requirement 5). Não há status
"cancelada", o que mantém a regra de conflito simples (Requirement 4.4 vem de graça).

## Conflict rule (Requirement 4)

```
sobrepoe(a, b) = a.inicio < b.fim && b.inicio < a.fim     // intervalos [inicio, fim)
encontrarConflito(reservas, nova) =
  reservas.find(r => r.salaId === nova.salaId && sobrepoe(r, nova))
```

As comparações são feitas em milissegundos (`Date.getTime()`), nunca em texto,
porque `"10:00-03:00"` e `"13:00Z"` são o mesmo instante escritos de formas diferentes.

Casos que o design precisa cobrir (viram testes):

| Existente | Nova | Resultado |
|---|---|---|
| 10h–11h | 10h–11h (igual) | conflito |
| 10h–11h | 10h30–11h30 (parcial) | conflito |
| 10h–12h | 10h30–11h (contida) | conflito |
| 10h30–11h | 10h–12h (envolve) | conflito |
| 10h–11h | 11h–12h (encosta) | **ok** |
| 10h–11h sala 1 | 10h–11h sala 2 | **ok** |

## Error Handling

| Situação | Status |
|---|---|
| Validação de entrada | 400 |
| Sala/reserva inexistente | 404 |
| Nome de sala duplicado, conflito de horário | 409 |
| JSON malformado | 400 (middleware de erro detecta `entity.parse.failed`) |

Todas as respostas de erro: `{ "erro": "mensagem" }`. A de conflito inclui
também `"conflitoCom": { ...reserva }`.

## Testing Strategy

- Teste manual com `curl` ao fim de cada tarefa (registrado no `processo-spec.md`).
- Jest + supertest cobrindo cada critério de aceitação; `store.reset()` em `beforeEach`.
