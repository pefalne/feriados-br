'use strict';

// Datas sempre como 'AAAA-MM-DD'. Internamente usa UTC para não sofrer com fuso horário.
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

function paraData(valor) {
  if (valor instanceof Date) return new Date(Date.UTC(valor.getFullYear(), valor.getMonth(), valor.getDate()));
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(valor));
  if (!m) throw new Error(`Data inválida: ${valor} (use AAAA-MM-DD)`);
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (iso(d) !== m[0]) throw new Error(`Data inválida: ${valor}`);
  return d;
}

const somarDias = (d, n) => new Date(d.getTime() + n * 86400000);

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher, calendário gregoriano). */
function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return iso(new Date(Date.UTC(ano, mes - 1, dia)));
}

const FIXOS = [
  ['01-01', 'Confraternização Universal'],
  ['04-21', 'Tiradentes'],
  ['05-01', 'Dia do Trabalho'],
  ['09-07', 'Independência do Brasil'],
  ['10-12', 'Nossa Senhora Aparecida', 1980],
  ['11-02', 'Finados'],
  ['11-15', 'Proclamação da República'],
  ['11-20', 'Dia Nacional de Zumbi e da Consciência Negra', 2024],
  ['12-25', 'Natal'],
];

/**
 * Feriados nacionais do ano (e, se pedido, os pontos facultativos federais).
 * @returns {{data:string, nome:string, tipo:'feriado'|'facultativo'}[]}
 */
function feriados(ano, { facultativos = false } = {}) {
  if (!Number.isInteger(ano) || ano < 1950 || ano > 2200) throw new Error('Ano fora do intervalo 1950–2200');
  const p = paraData(pascoa(ano));
  const lista = FIXOS.filter(([, , desde]) => !desde || ano >= desde)
    .map(([md, nome]) => ({ data: `${ano}-${md}`, nome, tipo: 'feriado' }));
  lista.push({ data: iso(somarDias(p, -2)), nome: 'Paixão de Cristo (Sexta-feira Santa)', tipo: 'feriado' });
  if (facultativos) {
    lista.push(
      { data: iso(somarDias(p, -48)), nome: 'Carnaval (segunda-feira)', tipo: 'facultativo' },
      { data: iso(somarDias(p, -47)), nome: 'Carnaval (terça-feira)', tipo: 'facultativo' },
      { data: iso(somarDias(p, -46)), nome: 'Quarta-feira de Cinzas (até as 14h)', tipo: 'facultativo' },
      { data: iso(somarDias(p, 60)), nome: 'Corpus Christi', tipo: 'facultativo' },
    );
  }
  return lista.sort((a, b) => a.data.localeCompare(b.data));
}

/** Retorna o feriado daquela data, ou null. */
function ehFeriado(data, opcoes = {}) {
  const d = iso(paraData(data));
  return feriados(Number(d.slice(0, 4)), opcoes).find((f) => f.data === d) || null;
}

/**
 * Dia útil = segunda a sexta, fora de feriado nacional.
 * @param {object} [o]
 * @param {string[]} [o.extras]   feriados estaduais/municipais ('AAAA-MM-DD')
 * @param {boolean} [o.facultativos] trata Carnaval, Cinzas e Corpus Christi como não úteis
 * @param {boolean} [o.sabado]    conta sábado como útil
 */
function ehDiaUtil(data, { extras = [], facultativos = false, sabado = false } = {}) {
  const d = paraData(data);
  const dow = d.getUTCDay();
  if (dow === 0 || (dow === 6 && !sabado)) return false;
  const s = iso(d);
  if (extras.map((x) => iso(paraData(x))).includes(s)) return false;
  return !ehFeriado(s, { facultativos });
}

/** O próprio dia, se for útil; senão o próximo dia útil. */
function proximoDiaUtil(data, opcoes = {}) {
  let d = paraData(data);
  while (!ehDiaUtil(iso(d), opcoes)) d = somarDias(d, 1);
  return iso(d);
}

/** Soma n dias úteis (não conta o dia de início). Aceita n negativo. */
function adicionarDiasUteis(data, n, opcoes = {}) {
  if (!Number.isInteger(n)) throw new Error('n precisa ser inteiro');
  let d = paraData(data);
  const passo = n >= 0 ? 1 : -1;
  for (let falta = Math.abs(n); falta > 0;) {
    d = somarDias(d, passo);
    if (ehDiaUtil(iso(d), opcoes)) falta--;
  }
  return iso(d);
}

/** Conta os dias úteis depois de `inicio` até `fim` (inclui o fim, não inclui o início). */
function contarDiasUteis(inicio, fim, opcoes = {}) {
  let d = paraData(inicio);
  const f = paraData(fim);
  if (f < d) return -contarDiasUteis(fim, inicio, opcoes);
  let total = 0;
  while (d < f) {
    d = somarDias(d, 1);
    if (ehDiaUtil(iso(d), opcoes)) total++;
  }
  return total;
}

module.exports = { pascoa, feriados, ehFeriado, ehDiaUtil, proximoDiaUtil, adicionarDiasUteis, contarDiasUteis };
