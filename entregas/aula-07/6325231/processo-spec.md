# Processo Spec-Driven — Reserva de Salas | Andreyh Rodrigues de Souza (RA 6325231)

> **Transparência sobre a ferramenta.** O TF pede o modo Spec do **Kiro**. Nesta entrega
> o processo foi conduzido pelo **Claude Code** (Anthropic), a meu pedido, seguindo o
> mesmo método e o mesmo formato de arquivos do Kiro (`requirements.md`, `design.md`,
> `tasks.md` em [`.kiro/specs/reserva-salas/`](.kiro/specs/reserva-salas/)). O Kiro não
> foi usado porque o `kiro-cli` desta máquina não estava autenticado. Como os arquivos
> seguem o formato do Kiro, a Spec pode ser aberta e reexecutada nele. Todas as saídas
> de comando abaixo são reais, copiadas do terminal em 10/12/2026.

## 1. Como eu dividi o problema

O pedido ("cadastrar salas, ver disponíveis, reservar, cancelar, listar por funcionário,
sem conflito") foi quebrado em 8 partes, cada uma terminando em algo executável:

1. Esqueleto: Express, `GET /health`, erro JSON para corpo malformado e rota inexistente
2. Cadastrar e listar salas
3. Criar reserva **sem** checar conflito (só validações de entrada)
4. **Bloquear conflito de horário** — isolado numa tarefa só, por ser a parte mais difícil
5. Cancelar reserva
6. Listar reservas de um funcionário
7. Salas disponíveis num intervalo ("ver as salas disponíveis" do enunciado)
8. Testes automatizados e README

Separar a 3 da 4 foi proposital: primeiro garantir que uma reserva válida entra e
que entradas ruins são recusadas, e só depois acrescentar a regra de conflito. Se a
regra de conflito falhasse, eu saberia que o erro estava nela, e não no parse de datas.

## 2. Requisitos (o quê)

Sete requisitos no formato EARS (`WHEN/IF ... THEN o sistema SHALL ...`), um por
funcionalidade, mais um de comportamento geral (JSON, `400` para corpo inválido,
`/health`, `app` exportado separado do `listen`).

O que precisei **decidir ou corrigir** na revisão dos requisitos:

- **"Mesmo horário" virou "horários sobrepostos".** Lido ao pé da letra, o enunciado só
  proibiria duas reservas com início igual. Na prática, 10h–12h e 11h–13h na mesma sala
  também são um conflito. O glossário define intervalo semiaberto `[inicio, fim)` e
  sobreposição como `A.inicio < B.fim && B.inicio < A.fim`.
- **Reservas que só encostam são permitidas** (10h–11h e 11h–12h). Sem essa regra
  explícita, uma implementação com `<=` bloquearia reuniões consecutivas.
- **Data com hora e fuso obrigatórios.** Na primeira versão o critério dizia apenas
  "datas ISO 8601 válidas". Revisando, percebi que `2026-12-15` é ISO válido, mas vira
  meia-noite UTC, uma reserva sem hora. E `2026-12-15T10:00:00` sem fuso depende do fuso
  do servidor. Corrigi o critério 3.3 para exigir data, hora e fuso.
- **"Ver as salas disponíveis"** virou `GET /salas?inicio=&fim=`. Sem intervalo, não
  existe "disponível", só "cadastrada".

## 3. Design (como)

Arquivos pequenos e com papel único: `app.js` (Express e erros), `routes/salas.js`,
`routes/reservas.js`, `store.js` (arrays em memória e `reset()` para testes),
`validacao.js` e `conflito.js` (função pura `sobrepoe`).

**Simplificações:**

- **Sem camada de service e sem classes.** Para seis rotas e dois arrays, isso só
  acrescentaria arquivos. As rotas chamam diretamente `store`, `validacao` e `conflito`.
- **Cancelar = remover do array**, e não marcar como "cancelada". Assim o horário
  liberado após o cancelamento (critério 4.4) funciona sem nenhum código extra na regra
  de conflito.
- **Datas salvas em UTC e comparadas como instantes** (`Date`), nunca como texto.
  `10:00-03:00` e `13:00Z` são o mesmo instante. Comparar strings daria resultado errado.

O design já trazia a **tabela dos 6 casos de conflito** (igual, parcial, contida,
envolve, encosta, outra sala), que depois virou o roteiro de validação da tarefa 4.

## 4. Tarefas (os passos pequenos)

```
- [x] 1. Esqueleto do projeto e health check          (Req 7)
- [x] 2. Cadastrar e listar salas                     (Req 1, 2.1)
- [x] 3. Criar reserva (sem checar conflito ainda)    (Req 3)
- [x] 4. Bloquear conflito de horário (isolada)       (Req 4.1–4.3)
- [x] 5. Cancelar reserva                             (Req 5, 4.4)
- [x] 6. Listar reservas de um funcionário            (Req 6)
- [x] 7. Salas disponíveis num intervalo              (Req 2.2, 2.3)
- [x] 8. Testes automatizados e README
```

Detalhes e critérios de validação de cada tarefa: [`tasks.md`](.kiro/specs/reserva-salas/tasks.md).

## 5. Implementação e validação

Cada tarefa foi implementada e testada com `curl` (servidor na porta 3707) antes da
seguinte. Trechos reais:

### Tarefa 1 — Esqueleto

```text
--- GET /health
{"status":"ok"} [200]
--- JSON malformado
{"erro":"Corpo da requisição não é um JSON válido"} [400]
--- rota inexistente
{"erro":"Rota GET /nada não encontrada"} [404]
```

### Tarefa 2 — Salas

```text
--- criar sala
{"id":1,"nome":"Sala Atlas","capacidade":8} [201]
--- nome so com espacos
{"erro":"O campo \"nome\" é obrigatório"} [400]
--- nome repetido (caixa diferente)
{"erro":"Já existe uma sala chamada \"Sala Atlas\""} [409]
--- capacidade invalida
{"erro":"O campo \"capacidade\" deve ser um inteiro maior que zero"} [400]
```

### Tarefa 3 — Criar reserva (aqui apareceu o erro da seção 6)

```text
--- reserva valida
{"id":1,"salaId":1,"funcionario":"Ana","inicio":"2026-12-15T13:00:00.000Z","fim":"2026-12-15T14:00:00.000Z"} [201]
--- data sem fuso
{"erro":"inicio e fim devem ter data, hora e fuso (ex.: 2026-12-15T10:00:00-03:00)"} [400]
--- data impossivel
{"id":2,"salaId":1,"funcionario":"Ana","inicio":"2026-03-02T10:00:00.000Z","fim":"2026-03-02T11:00:00.000Z"} [201]   <- ERRO
--- sala inexistente
{"erro":"Sala 99 não encontrada"} [404]
--- mesmo horario (ainda SEM bloqueio — esperado 201 nesta tarefa)
{"id":3,...} [201]
```

Depois da correção, conferi a função isolada:

```text
2026-02-30T10:00:00Z             null
2028-02-29T10:00:00Z             2028-02-29T10:00:00.000Z     (bissexto: válido)
2026-02-29T10:00:00Z             null
2026-12-15T24:00:00Z             null
2026-12-15T10:00:00-03:00        2026-12-15T13:00:00.000Z
2026-12-15T10:00:00+25:00        null
```

### Tarefa 4 — Conflito de horário (os 6 casos do design, sala 1 reservada 10h–12h)

```text
--- base: sala1 10h-12h                   [201]
--- igual 10h-12h                         [409] {"erro":"A sala 1 já está reservada de 2026-12-15T13:00:00.000Z a ...","conflitoCom":{"id":1,...}}
--- parcial 11h-13h                       [409]
--- contida 10h30-11h                     [409]
--- envolve 09h-13h                       [409]
--- encosta depois 12h-13h                [201]
--- encosta antes 09h-10h                 [201]
--- outra sala 10h-12h                    [201]
--- mesmo instante escrito em outro fuso (13:30Z..13:45Z)
{"erro":"A sala 1 já está reservada de ..."} [409]
```

O último caso confirma a decisão do design de comparar instantes: `13:30Z` é `10:30-03:00`.

### Tarefa 5 — Cancelar

```text
--- mesmo horario (conflito)                 [409]
--- cancelar 1                               [204]
--- cancelar 1 de novo                       [404]
--- reservar o mesmo horario apos cancelar   [201]
```

### Tarefa 6 — Reservas do funcionário

```text
--- ?funcionario=ANA (2 reservas, ordem por inicio)
[{"id":3,...,"funcionario":"ana","inicio":"2026-12-15T12:00:00.000Z",...},{"id":1,...,"funcionario":"Ana","inicio":"2026-12-15T18:00:00.000Z",...}] [200]
--- sem parametro
{"erro":"Informe o funcionário: GET /reservas?funcionario=NOME"} [400]
```

### Tarefa 7 — Salas disponíveis (Atlas 10h–11h, Boreal 10h30–12h)

```text
--- livres 10h-11h (so Cosmos)           [{"id":3,"nome":"Sala Cosmos",...}] [200]
--- livres 11h-12h (Atlas e Cosmos)      [{"id":1,...},{"id":3,...}] [200]
--- so inicio                            [400]
```

### Tarefa 8 — Testes automatizados

Os casos validados com `curl` viraram 31 testes Jest + supertest (a tabela de conflitos
foi escrita como `test.each`):

```text
PASS __tests__/salas.test.js
PASS __tests__/reservas.test.js
All files      |   96.69 |    93.58 |   95.83 |   96.55 |
Tests:       31 passed, 31 total
```

## 6. A IA errou em algum momento?

**Sim, na tarefa 3.** A primeira versão de `parseDataHora` validava o formato com uma
expressão regular e depois fazia `new Date(valor)`, recusando só `NaN`. Parecia correto,
mas o `curl` com `2026-02-30T10:00:00Z` devolveu `201` com a data **2 de março**: o
JavaScript não falha com uma data impossível, ele "rola" para o mês seguinte sem avisar.
Uma reserva marcada para um dia que não existe seria gravada em outro dia.

- **Como foi percebido:** o roteiro de validação da tarefa incluía de propósito uma data
  impossível. Sem esse teste, o erro passaria, porque o código "parecia certo".
- **Como foi corrigido:** a expressão regular passou a capturar cada componente, e o
  código confere mês 1–12, dia até o último dia daquele mês (com ano bissexto), hora até
  23, minuto e segundo até 59 e fuso válido. O caso virou teste automatizado
  (`recusa 30 de fevereiro com 400`).

**Também houve uma lacuna nos requisitos**, pega na revisão antes de qualquer código:
"datas ISO 8601 válidas" aceitaria `2026-12-15` (sem hora). Foi corrigida na fase de
Requisitos, que é o lugar mais barato para corrigir.

**Ponto que deixei como está:** a mensagem de conflito mostra os horários em UTC
(`13:00:00.000Z`), não no fuso de quem reservou. Não é um erro de regra, mas um
usuário brasileiro leria "13h" para uma reserva das 10h. Melhoria futura: devolver o
horário no fuso original.

## 7. Reflexão

Se o pedido inteiro fosse feito de uma vez ("crie uma API de reservas completa"),
o erro do 30 de fevereiro quase certamente passaria: ele só apareceu porque a tarefa 3
era pequena o bastante para ter um roteiro de teste próprio, com casos de borda
escolhidos antes de implementar. Num código entregue de uma vez, o teste natural seria
"reservar e ver que funciona", e isso funciona.

O mesmo vale para a regra de conflito. Fazê-la sozinha na tarefa 4, com a tabela de
6 casos já escrita no design, transformou uma pergunta vaga ("está bloqueando
conflito?") em 8 verificações objetivas. Duas delas (encostar antes e depois) testam
justamente o que uma implementação apressada com `<=` erraria.

O que aprendi sobre usar IA como copiloto:

1. **A Spec é onde se pega o erro mais barato.** As decisões "sobreposição, e não
   igualdade" e "data com hora e fuso" foram tomadas antes de existir código.
2. **Código que parece certo não é evidência.** O parse de datas tinha cara de correto.
   Só a execução com uma entrada escolhida para quebrá-lo mostrou o problema.
3. **Tarefas pequenas tornam o erro localizável.** Quando o `201` estranho apareceu, só
   havia um arquivo novo para olhar.
4. **Transparência faz parte do processo.** Registrar qual IA foi usada, o que ela
   errou e o que eu decidi é o que permite a outra pessoa confiar no resultado.
