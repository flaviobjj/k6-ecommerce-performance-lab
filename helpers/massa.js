// Massa de dados externa carregada uma única vez e compartilhada entre os VUs (Data Driven Test).
import { SharedArray } from 'k6/data';

export const massaDados = new SharedArray('massaDeDados', () =>
  JSON.parse(open('../fixtures/massaDeDados.json')),
);

// Percorre a massa de forma circular a partir de um índice.
export function itemDaMassa(indice) {
  return massaDados[indice % massaDados.length];
}
