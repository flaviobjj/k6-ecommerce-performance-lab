import { check } from 'k6';
import { requisitar } from '../http.js';

export function consultarStatus() {
  return requisitar('GET', '/status', 'status');
}

export function criarCategoria(token, name) {
  const res = requisitar('POST', '/categories', 'criar_categoria', { token, body: { name } });
  check(res, { 'criar categoria: status 201': (r) => r.status === 201 });
  return res;
}

export function criarProduto(token, produto) {
  const res = requisitar('POST', '/products', 'criar_produto', { token, body: produto });
  check(res, { 'criar produto: status 201': (r) => r.status === 201 });
  return res;
}

export function listarProdutos(pagina = 1) {
  const res = requisitar('GET', `/products?page=${pagina}&limit=10`, 'listar_produtos');
  check(res, {
    'listar produtos: status 200': (r) => r.status === 200,
    'listar produtos: lista não vazia': (r) => r.status === 200 && r.json('items').length > 0,
  });
  return res;
}

export function detalharProduto(id) {
  const res = requisitar('GET', `/products/${id}`, 'detalhe_produto');
  check(res, {
    'detalhe do produto: status 200': (r) => r.status === 200,
    'detalhe do produto: id correto': (r) => r.status === 200 && r.json('id') === id,
  });
  return res;
}

export function buscarProdutos({ searchTerm, minPrice, maxPrice }) {
  const query = `q=${encodeURIComponent(searchTerm)}&minPrice=${minPrice}&maxPrice=${maxPrice}&limit=10`;
  const res = requisitar('GET', `/search/products?${query}`, 'buscar_produtos');
  check(res, {
    'buscar produtos: status 200': (r) => r.status === 200,
    'buscar produtos: encontrou resultados': (r) => r.status === 200 && r.json('total') > 0,
  });
  return res;
}
