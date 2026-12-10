# Implementation Plan — API de Reserva de Salas

Cada tarefa é pequena, termina com algo executável e só começa depois que a
anterior foi validada (curl e/ou teste).

- [x] 1. Esqueleto do projeto e health check
  - `package.json`, `.gitignore`, `server.js` e `src/app.js` com `GET /health`
  - Middleware de erro para JSON malformado (400) e 404 genérico em JSON
  - Validar: `curl /health` → 200; corpo inválido → 400
  - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [x] 2. Cadastrar e listar salas
  - `src/store.js` (arrays, ids, `reset()`), `src/validacao.js` (texto não vazio, inteiro positivo)
  - `POST /salas` com validação de nome, duplicidade e capacidade; `GET /salas`
  - Validar: criar sala → 201; sem nome → 400; nome repetido → 409; listar → 200
  - _Requirements: 1.1–1.4, 2.1_

- [x] 3. Criar reserva (sem checar conflito ainda)
  - Parse de data/hora ISO com fuso obrigatório em `validacao.js`
  - `POST /reservas`: campos obrigatórios, datas válidas, `inicio < fim`, sala existente
  - Validar: reserva válida → 201; data sem fuso → 400; `inicio >= fim` → 400; sala inexistente → 404
  - _Requirements: 3.1–3.4_

- [x] 4. Bloquear conflito de horário (tarefa isolada)
  - `src/conflito.js` com `sobrepoe` e `encontrarConflito`
  - Usar em `POST /reservas` → 409 com `conflitoCom`
  - Validar os 6 casos da tabela do design (igual, parcial, contida, envolve, encosta, outra sala)
  - _Requirements: 4.1–4.3_

- [x] 5. Cancelar reserva
  - `DELETE /reservas/:id` → 204; inexistente → 404
  - Validar: cancelar e reservar de novo o mesmo horário → 201
  - _Requirements: 5.1, 5.2, 4.4_

- [x] 6. Listar reservas de um funcionário
  - `GET /reservas?funcionario=NOME` ordenado por `inicio`, nome sem diferenciar maiúsculas
  - Sem parâmetro → 400
  - _Requirements: 6.1–6.3_

- [x] 7. Salas disponíveis num intervalo
  - `GET /salas?inicio=&fim=` reaproveitando `sobrepoe`
  - Só um dos parâmetros → 400
  - _Requirements: 2.2, 2.3_

- [x] 8. Testes automatizados e README
  - Jest + supertest cobrindo os critérios de aceitação (incluindo a tabela de conflitos)
  - README com instalação, execução e exemplos de `curl`
