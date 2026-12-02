// Modelo fechado: a carga é definida pela quantidade de usuários virtuais (jornada de compra).
import { ENV } from '../helpers/env.js';
import { estagios } from '../helpers/stages.js';
import { sloPorEndpoint } from '../helpers/thresholds.js';
import { prepararCatalogo } from '../helpers/flows/setup.js';
import { jornadaCompra } from '../helpers/flows/compra.js';

export const options = {
  scenarios: {
    cenario_fechado_ecommerce: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: estagios(ENV.VUS),
      gracefulRampDown: '15s',
    },
  },
  thresholds: {
    checks: ['rate>0.99'],
    sucesso_pedido: ['rate>0.99'],
    duracao_checkout: [`p(95)<=${ENV.SLO_MS * 2}`], // duas requisições
    ...sloPorEndpoint([
      'registrar_usuario',
      'login',
      'listar_produtos',
      'detalhe_produto',
      'adicionar_carrinho',
      'ver_carrinho',
      'criar_pedido',
      'consultar_pedido',
      'listar_pedidos',
    ]),
  },
};

export function setup() {
  return prepararCatalogo();
}

export default function (dados) {
  jornadaCompra(dados);
}
