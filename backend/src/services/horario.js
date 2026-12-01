// Horário de funcionamento (V8). Funções puras: recebem o "agora" por parâmetro,
// em vez de ler o relógio por dentro (inversão de dependência: dá para testar qualquer hora).

// O Seu João está no Ceará: UTC-3, sem horário de verão (ADR-008).
// O servidor (Render) roda em UTC, por isso o fuso é explícito.
const FUSO_HORARIO = 'America/Fortaleza';

// Minutos desde 00:00 na data informada, no fuso da pizzaria.
function minutosNoFuso(data, fuso = FUSO_HORARIO) {
  const partes = new Intl.DateTimeFormat('en-GB', {
    timeZone: fuso,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(data);
  const hora = Number(partes.find((p) => p.type === 'hour').value);
  const minuto = Number(partes.find((p) => p.type === 'minute').value);
  return hora * 60 + minuto;
}

// Aberta se "minutos" está entre abertura (inclusive) e fechamento (exclusive).
// Se a abertura for depois do fechamento, o horário cruza a meia-noite (ex.: 18:00 às 01:00).
function estaAberta(minutos, abertura, fechamento) {
  if (abertura < fechamento) {
    return minutos >= abertura && minutos < fechamento;
  }
  return minutos >= abertura || minutos < fechamento;
}

// "18:30" -> 1110. Inválido -> null. Aceita "24:00" (fim do dia).
function textoParaMinutos(texto) {
  const formato = /^([01]\d|2[0-4]):([0-5]\d)$/.exec(String(texto));
  if (!formato) {
    return null;
  }
  const minutos = Number(formato[1]) * 60 + Number(formato[2]);
  return minutos <= 1440 ? minutos : null;
}

// 1110 -> "18:30"; 1440 -> "24:00"
function minutosParaTexto(minutos) {
  const hora = String(Math.floor(minutos / 60)).padStart(2, '0');
  const minuto = String(minutos % 60).padStart(2, '0');
  return `${hora}:${minuto}`;
}

// Validação do admin. Devolve null ou { status: 400, erro }.
function validarHorario(corpo) {
  const abertura = textoParaMinutos(corpo && corpo.abertura);
  const fechamento = textoParaMinutos(corpo && corpo.fechamento);
  if (abertura === null || fechamento === null || abertura === 1440) {
    return { status: 400, erro: 'Use o formato HH:MM (abertura de 00:00 a 23:59, fechamento até 24:00).' };
  }
  if (abertura === fechamento) {
    return { status: 400, erro: 'A abertura e o fechamento não podem ser iguais.' };
  }
  return null;
}

module.exports = {
  FUSO_HORARIO,
  minutosNoFuso,
  estaAberta,
  textoParaMinutos,
  minutosParaTexto,
  validarHorario
};
