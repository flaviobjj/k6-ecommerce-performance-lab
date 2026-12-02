// Busca no catálogo (modelo aberto), dirigida pela massa de dados externa.
import exec from 'k6/execution';
import { itemDaMassa } from '../massa.js';
import { buscarProdutos, detalharProduto } from '../requests/products.js';

export function navegacaoCatalogo() {
  const busca = itemDaMassa(exec.scenario.iterationInTest);
  const res = buscarProdutos(busca);

  if (res.status === 200 && res.json('total') > 0) {
    detalharProduto(res.json('items')[0].id);
  }
}
