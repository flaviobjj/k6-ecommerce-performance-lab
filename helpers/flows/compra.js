// Jornada de compra (modelo fechado), com think time entre as ações.
import { group, sleep } from 'k6';
import exec from 'k6/execution';
import { itemAleatorio, numeroAleatorio } from '../dados.js';
import { duracaoCheckout, pedidosCriados, sucessoPedido } from '../metrics.js';
import { detalharProduto, listarProdutos } from '../requests/products.js';
import { adicionarItem, esvaziarCarrinho, verCarrinho } from '../requests/cart.js';
import { consultarPedido, criarPedido, listarPedidos } from '../requests/orders.js';
import { criarSessao } from './setup.js';

// Cada VU tem sua própria cópia desta variável: registra e loga uma vez e reutiliza o token.
let token = null;

function pensar(min = 1, max = 3) {
  sleep(numeroAleatorio(min * 10, max * 10) / 10);
}

export function jornadaCompra(dados) {
  if (!token) {
    token = criarSessao(exec.vu.idInTest - 1);
    if (!token) {
      pensar();
      return;
    }
  }

  group('navegar', () => {
    const lista = listarProdutos(numeroAleatorio(1, 20));
    pensar();
    if (lista.status === 200) {
      detalharProduto(itemAleatorio(lista.json('items')).id); // id vindo da resposta anterior
      pensar();
    }
  });

  group('comprar', () => {
    const carrinho = adicionarItem(token, itemAleatorio(dados.produtoIds)); // ids criados no setup
    if (carrinho.status !== 201) return;
    verCarrinho(token);
    pensar();

    const pedido = criarPedido(token);
    const criado = pedido.status === 201;
    sucessoPedido.add(criado);

    if (!criado) {
      esvaziarCarrinho(token); // evita que o carrinho acumule itens para a próxima iteração
      return;
    }

    pedidosCriados.add(1);
    duracaoCheckout.add(carrinho.timings.duration + pedido.timings.duration);
    pensar();
    consultarPedido(token, pedido.json('id')); // id do pedido recém-criado
    listarPedidos(token);
  });

  pensar();
}
