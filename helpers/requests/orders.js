import { check } from 'k6';
import { requisitar } from '../http.js';

export function criarPedido(token) {
  const res = requisitar('POST', '/orders', 'criar_pedido', { token });
  check(res, { 'criar pedido: status 201': (r) => r.status === 201 });
  return res;
}

export function consultarPedido(token, id) {
  const res = requisitar('GET', `/orders/${id}`, 'consultar_pedido', { token });
  check(res, {
    'consultar pedido: status 200': (r) => r.status === 200,
    'consultar pedido: id correto': (r) => r.status === 200 && r.json('id') === id,
  });
  return res;
}

export function listarPedidos(token) {
  const res = requisitar('GET', '/orders', 'listar_pedidos', { token });
  check(res, { 'listar pedidos: status 200': (r) => r.status === 200 });
  return res;
}
