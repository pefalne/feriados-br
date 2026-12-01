# feriados-br

[![CI](https://img.shields.io/github/actions/workflow/status/pefalne/feriados-br/ci.yml?branch=main&label=CI)](https://github.com/pefalne/feriados-br/actions/workflows/ci.yml) [![CodeQL](https://img.shields.io/github/actions/workflow/status/pefalne/feriados-br/codeql.yml?branch=main&label=CodeQL)](https://github.com/pefalne/feriados-br/actions/workflows/codeql.yml)

Feriados nacionais do Brasil, pontos facultativos federais e cálculo de **dias úteis**. Sem dependências.

- Feriados fixos, incluindo o **Dia Nacional de Zumbi e da Consciência Negra (20/11)**, feriado nacional a partir de 2024
- **Paixão de Cristo** calculada pela Páscoa
- Pontos facultativos (opcionais): **Carnaval**, **Quarta-feira de Cinzas** e **Corpus Christi**. Eles não são feriado nacional por lei; cada órgão, empresa ou município decide.
- Feriados estaduais e municipais entram pela opção `extras`

## Instalação

No `.npmrc` do projeto:

```
@pefalne:registry=https://npm.pkg.github.com
```

```
npm install @pefalne/feriados-br
```

## Uso

```js
const { feriados, ehDiaUtil, proximoDiaUtil, adicionarDiasUteis, contarDiasUteis } = require('@pefalne/feriados-br');

feriados(2026);                                  // 10 feriados nacionais
feriados(2026, { facultativos: true });          // + Carnaval, Cinzas e Corpus Christi

ehDiaUtil('2026-12-25');                         // false (Natal)
proximoDiaUtil('2026-12-25');                    // '2026-12-28'
adicionarDiasUteis('2026-12-24', 1);             // '2026-12-28'
contarDiasUteis('2026-04-01', '2026-04-10');     // 6 (pula a Sexta-feira Santa e o fim de semana)

// feriado municipal de São João em Caruaru, por exemplo
ehDiaUtil('2026-06-24', { extras: ['2026-06-24'] }); // false
```

Datas entram e saem como `'AAAA-MM-DD'`. Também aceita `Date` do JavaScript, e o resultado não muda com o fuso horário (testado em Recife, UTC, Tóquio e Los Angeles).

## Funções

| Função | O que faz |
|---|---|
| `pascoa(ano)` | Domingo de Páscoa |
| `feriados(ano, { facultativos })` | Lista do ano, com `data`, `nome` e `tipo` |
| `ehFeriado(data)` | O feriado daquela data, ou `null` |
| `ehDiaUtil(data, opções)` | Segunda a sexta, fora de feriado |
| `proximoDiaUtil(data, opções)` | O próprio dia, se for útil; senão o próximo |
| `adicionarDiasUteis(data, n, opções)` | Soma `n` dias úteis sem contar o dia de início (aceita `n` negativo) |
| `contarDiasUteis(inicio, fim, opções)` | Dias úteis depois do início até o fim, incluindo o fim |

Opções de dia útil: `extras` (lista de datas), `facultativos` (trata os pontos facultativos como não úteis), `sabado` (conta sábado como útil).

## Aviso

Serve para calendário e planejamento. Para **prazo processual ou legal**, confira sempre o calendário oficial do tribunal ou órgão: suspensões, recessos e feriados locais mudam a conta.

## Testes

```
npm test
```

## Licença

MIT
