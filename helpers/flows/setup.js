// Preparação executada uma única vez, antes da carga.
import { fail } from 'k6';
import { ENV } from '../env.js';
import { novoUsuario, sufixoUnico } from '../dados.js';
import { itemDaMassa } from '../massa.js';
import { login, registrar } from '../requests/auth.js';
import { consultarStatus, criarCategoria, criarProduto } from '../requests/products.js';

// Verifica a API e cria categoria e produtos com estoque alto, para o estoque não acabar no teste.
export function prepararCatalogo(quantidade = 10) {
  verificarApi();

  const token = login(ENV.ADMIN_EMAIL, ENV.ADMIN_PASSWORD);
  if (!token) fail('Não foi possível autenticar o administrador.');

  const categoria = criarCategoria(token, `Performance ${sufixoUnico()}`);
  if (categoria.status !== 201) fail('Não foi possível criar a categoria de teste.');

  const produtoIds = [];
  for (let i = 0; i < quantidade; i += 1) {
    const res = criarProduto(token, {
      name: `Produto Perf ${sufixoUnico()}`,
      description: 'Produto criado pelo teste de performance',
      categoryId: categoria.json('id'),
      price: 10 + i,
      stock: 1000000,
    });
    if (res.status !== 201) fail('Não foi possível criar os produtos de teste.');
    produtoIds.push(res.json('id'));
  }

  return { produtoIds };
}

// Registra um usuário único e devolve o token dele.
export function criarSessao(indice) {
  const usuario = novoUsuario(itemDaMassa(indice));
  if (registrar(usuario).status !== 201) return null;
  return login(usuario.email, usuario.password);
}

// Preparação mínima para testes que só leem o catálogo.
export function verificarApi() {
  if (consultarStatus().status !== 200) {
    fail(`API indisponível em ${ENV.BASE_URL}. Suba a API com "npm start" antes de rodar o teste.`);
  }
}
