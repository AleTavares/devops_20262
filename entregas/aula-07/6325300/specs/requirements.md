# Requisitos — API de Reserva de Salas de Reunião

## Contexto
A TechNova precisa de uma API para que funcionários cadastrem salas, consultem
salas e façam/cancelem reservas, sem permitir duas reservas sobrepostas na
mesma sala. Dados em memória (sem banco). Node.js + Express.

## Requisitos funcionais

### RF1 — Cadastrar sala
**User story:** como funcionário, quero cadastrar uma sala para que ela possa ser reservada.
- RF1.1 `POST /salas` com `{ "nome": string, "capacidade"?: number }` cria a sala e retorna **201** com `{ id, nome, capacidade }`.
- RF1.2 Se `nome` estiver ausente, vazio ou só com espaços → **400** `{ erro: "O campo 'nome' é obrigatório" }`.
- RF1.3 Se `capacidade` for enviada e não for inteiro positivo → **400**.
- RF1.4 Não permitir duas salas com o mesmo nome (comparação sem diferenciar maiúsculas) → **409**.

### RF2 — Listar salas
- RF2.1 `GET /salas` retorna **200** com a lista de salas cadastradas (lista vazia se não houver).

### RF3 — Criar reserva
**User story:** como funcionário, quero reservar uma sala para um horário.
- RF3.1 `POST /reservas` com `{ salaId, funcionario, inicio, fim }` (datas ISO 8601) retorna **201** com a reserva criada (`id`, `salaId`, `funcionario`, `inicio`, `fim`).
- RF3.2 Campos ausentes ou datas inválidas → **400** com mensagem dizendo qual campo.
- RF3.3 `fim` deve ser depois de `inicio` → **400**.
- RF3.4 `salaId` inexistente → **404**.

### RF4 — Impedir conflito de horário (regra crítica)
- RF4.1 Duas reservas conflitam quando são da **mesma sala** e os intervalos se
  sobrepõem: `novoInicio < existenteFim && novoFim > existenteInicio`.
- RF4.2 Reservas "encostadas" (uma termina 10:00 e a outra começa 10:00) **não** conflitam.
- RF4.3 Em caso de conflito → **409** com mensagem clara e os dados da reserva que conflita.
- RF4.4 Reservas canceladas não contam para conflito.
- RF4.5 Salas diferentes no mesmo horário não conflitam.

### RF5 — Cancelar reserva
- RF5.1 `DELETE /reservas/:id` remove a reserva e retorna **204**.
- RF5.2 Reserva inexistente → **404**.

### RF6 — Listar reservas de um funcionário
- RF6.1 `GET /reservas?funcionario=NOME` retorna **200** com as reservas daquele funcionário, ordenadas por `inicio`.
- RF6.2 Comparação do nome sem diferenciar maiúsculas/minúsculas.
- RF6.3 Sem o parâmetro `funcionario` → retorna todas as reservas.

## Requisitos não funcionais
- RNF1 Dados em memória (reiniciar o servidor apaga tudo) — aceito pelo enunciado.
- RNF2 Respostas sempre em JSON; erros no formato `{ "erro": "mensagem" }`.
- RNF3 Porta configurável por `PORT` (padrão 3000).
- RNF4 Testes automatizados para as regras críticas (conflito, validações).

## Ambiguidades do enunciado e como foram resolvidas
- O enunciado fala em "um horário". Um campo único (`horario: "14:00"`) não
  permite saber a duração nem detectar sobreposição parcial
  (ex.: 14:00–15:00 vs 14:30–15:30). Por isso a reserva usa `inicio` + `fim` em ISO 8601.
- O enunciado não diz o que fazer com reservas "encostadas". A regra RF4.2 foi
  definida explicitamente para não bloquear reuniões consecutivas.
- O enunciado não exige, mas foram incluídos RF1.4 (nome duplicado) e RF3.4
  (sala inexistente): sem eles seria possível reservar uma sala que não existe.
