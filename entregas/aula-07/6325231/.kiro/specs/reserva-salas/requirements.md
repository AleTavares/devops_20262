# Requirements Document — API de Reserva de Salas (TechNova)

## Introduction

API REST em Node.js + Express para os funcionários da TechNova cadastrarem salas de
reunião, reservá-las por um intervalo de horário, cancelar reservas e consultar as
reservas de um funcionário. Os dados ficam em memória (sem banco). A regra central é
que uma sala nunca pode ter duas reservas ativas com horários sobrepostos.

## Glossary

- **Sala**: espaço reservável, com `id`, `nome` e `capacidade` opcional.
- **Reserva**: vínculo entre uma sala, um funcionário e um intervalo `[inicio, fim)`.
- **Intervalo semiaberto `[inicio, fim)`**: o instante `fim` não pertence à reserva.
  Por isso, uma reserva das 10h às 11h e outra das 11h às 12h **não** conflitam.
- **Sobreposição**: duas reservas A e B conflitam quando `A.inicio < B.fim` e
  `B.inicio < A.fim`.

## Requirements

### Requirement 1 — Cadastrar sala

**User Story:** Como funcionário, quero cadastrar uma sala, para que ela possa ser reservada.

#### Acceptance Criteria

1. WHEN o cliente envia `POST /salas` com `nome` não vazio THEN o sistema SHALL criar a sala com `id` numérico sequencial e responder `201` com a sala criada.
2. IF `nome` estiver ausente, não for texto ou tiver só espaços THEN o sistema SHALL responder `400` com `{ "erro": "..." }` e não criar a sala.
3. IF já existir uma sala com o mesmo `nome` (ignorando maiúsculas/minúsculas e espaços nas pontas) THEN o sistema SHALL responder `409`.
4. WHERE `capacidade` for informada, o sistema SHALL aceitá-la apenas se for inteiro maior que zero; caso contrário SHALL responder `400`.

### Requirement 2 — Listar salas

**User Story:** Como funcionário, quero ver as salas cadastradas, para escolher onde reservar.

#### Acceptance Criteria

1. WHEN o cliente envia `GET /salas` THEN o sistema SHALL responder `200` com a lista de salas (lista vazia se não houver nenhuma).
2. WHEN o cliente envia `GET /salas?inicio=X&fim=Y` com intervalo válido THEN o sistema SHALL retornar apenas as salas **sem** reserva sobreposta a `[X, Y)` ("ver as salas disponíveis").
3. IF apenas um dos parâmetros `inicio`/`fim` for enviado, ou o intervalo for inválido THEN o sistema SHALL responder `400`.

### Requirement 3 — Criar reserva

**User Story:** Como funcionário, quero reservar uma sala para um horário, para garantir o espaço da reunião.

#### Acceptance Criteria

1. WHEN o cliente envia `POST /reservas` com `salaId`, `funcionario`, `inicio` e `fim` válidos e sem conflito THEN o sistema SHALL criar a reserva e responder `201`.
2. IF algum campo obrigatório estiver ausente ou `funcionario` estiver vazio THEN o sistema SHALL responder `400`.
3. IF `inicio` ou `fim` não forem data **e hora** ISO 8601 com fuso explícito (ex.: `2026-12-15T10:00:00-03:00` ou `...Z`), ou `inicio >= fim` THEN o sistema SHALL responder `400`. Datas sem hora (`2026-12-15`) ou sem fuso são recusadas, porque seriam interpretadas de forma ambígua (meia-noite UTC ou fuso do servidor).
4. IF `salaId` não corresponder a uma sala existente THEN o sistema SHALL responder `404`.

### Requirement 4 — Impedir conflito de horário

**User Story:** Como funcionário, quero que o sistema impeça reservas duplicadas, para que duas reuniões nunca disputem a mesma sala.

#### Acceptance Criteria

1. IF a nova reserva se sobrepõe a uma reserva existente **da mesma sala** THEN o sistema SHALL responder `409` com mensagem clara e com os dados da reserva conflitante, sem criar a nova.
2. WHEN a nova reserva apenas encosta em outra (o `fim` de uma é igual ao `inicio` da outra) THEN o sistema SHALL aceitá-la.
3. WHEN a sobreposição ocorre em salas **diferentes** THEN o sistema SHALL aceitar a reserva.
4. WHEN uma reserva foi cancelada THEN o horário dela SHALL voltar a ficar livre.

### Requirement 5 — Cancelar reserva

**User Story:** Como funcionário, quero cancelar uma reserva, para liberar a sala.

#### Acceptance Criteria

1. WHEN o cliente envia `DELETE /reservas/:id` de uma reserva existente THEN o sistema SHALL removê-la e responder `204`.
2. IF a reserva não existir (ou já tiver sido cancelada) THEN o sistema SHALL responder `404`.

### Requirement 6 — Listar reservas de um funcionário

**User Story:** Como funcionário, quero ver minhas reservas, para acompanhar minha agenda.

#### Acceptance Criteria

1. WHEN o cliente envia `GET /reservas?funcionario=NOME` THEN o sistema SHALL responder `200` com as reservas daquele funcionário, ordenadas por `inicio`.
2. A comparação do nome SHALL ignorar maiúsculas/minúsculas e espaços nas pontas.
3. IF o parâmetro `funcionario` estiver ausente ou vazio THEN o sistema SHALL responder `400`.

### Requirement 7 — Comportamento geral

1. O sistema SHALL responder sempre JSON; erros no formato `{ "erro": "mensagem" }`.
2. IF o corpo da requisição não for JSON válido THEN o sistema SHALL responder `400`.
3. O sistema SHALL expor `GET /health` respondendo `200`.
4. O app Express SHALL ser exportado separado do `listen`, para permitir testes automatizados.
