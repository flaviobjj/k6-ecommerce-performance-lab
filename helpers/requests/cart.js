import { check } from 'k6';
import { requisitar } from '../http.js';

export function adicionarItem(token, productId, quantity = 1) {
  const res = requisitar('POST', '/cart/items', 'adicionar_carrinho', { token, body: { productId, quantity } });
  check(res, { 'adicionar ao carrinho: status 201': (r) => r.status === 201 });
  return res;
}

export function verCarrinho(token) {
  const res = requisitar('GET', '/cart', 'ver_carrinho', { token });
  check(res, {
    'ver carrinho: status 200': (r) => r.status === 200,
    'ver carrinho: possui itens': (r) => r.status === 200 && r.json('items').length > 0,
  });
  return res;
}

export function esvaziarCarrinho(token) {
  const res = requisitar('DELETE', '/cart', 'esvaziar_carrinho', { token });
  check(res, { 'esvaziar carrinho: status 204': (r) => r.status === 204 });
  return res;
}
