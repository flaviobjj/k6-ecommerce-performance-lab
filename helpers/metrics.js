// Métricas customizadas.
import { Counter, Rate, Trend } from 'k6/metrics';

export const pedidosCriados = new Counter('pedidos_criados');
export const sucessoPedido = new Rate('sucesso_pedido');
export const duracaoCheckout = new Trend('duracao_checkout', true); // carrinho + pedido, em ms
export const errosServidor = new Counter('erros_servidor'); // respostas 5xx
