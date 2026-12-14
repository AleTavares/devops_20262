function textoPreenchido(valor) {
  return typeof valor === 'string' && valor.trim() !== '';
}

function inteiroPositivo(valor) {
  return Number.isInteger(valor) && valor > 0;
}

function normalizarNome(nome) {
  return nome.trim().toLowerCase();
}

module.exports = { textoPreenchido, inteiroPositivo, normalizarNome };

// Data e hora ISO 8601 com fuso obrigatório: 2026-12-15T10:00, :00 e .000 opcionais,
// terminando em Z ou ±HH:MM. Retorna Date ou null.
const ISO_COM_FUSO = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-](\d{2}):(\d{2}))$/;

function diasNoMes(ano, mes) {
  // Dia 0 do mês seguinte = último dia do mês pedido (UTC, sem efeito de fuso).
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}

function parseDataHora(valor) {
  const m = typeof valor === 'string' ? ISO_COM_FUSO.exec(valor) : null;
  if (!m) {
    return null;
  }
  const [ano, mes, dia, hora, minuto] = m.slice(1, 6).map(Number);
  const segundo = m[6] === undefined ? 0 : Number(m[6]);
  const fusoValido = m[7] === 'Z' || (Number(m[8]) <= 14 && Number(m[9]) <= 59);
  // new Date() "corrige" datas impossíveis (30/02 vira 02/03) em vez de falhar,
  // então cada componente é conferido aqui.
  const valido = mes >= 1 && mes <= 12 && dia >= 1 && dia <= diasNoMes(ano, mes)
    && hora <= 23 && minuto <= 59 && segundo <= 59 && fusoValido;
  return valido ? new Date(valor) : null;
}

module.exports.parseDataHora = parseDataHora;
