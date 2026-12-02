// Modelo aberto: a carga é definida pela taxa de chegada de iterações (busca no catálogo).
import { ENV } from '../helpers/env.js';
import { estagios } from '../helpers/stages.js';
import { sloPorEndpoint } from '../helpers/thresholds.js';
import { verificarApi } from '../helpers/flows/setup.js';
import { navegacaoCatalogo } from '../helpers/flows/catalogo.js';

export const options = {
  scenarios: {
    cenario_aberto_throughput: {
      executor: 'ramping-arrival-rate',
      startRate: 1,
      timeUnit: '1s',
      stages: estagios(ENV.RATE),
      preAllocatedVUs: ENV.RATE * 3,
      maxVUs: ENV.RATE * 10,
    },
  },
  thresholds: {
    checks: ['rate>0.99'],
    dropped_iterations: ['count==0'],
    ...sloPorEndpoint(['buscar_produtos', 'detalhe_produto']),
  },
};

export function setup() {
  verificarApi();
}

export default function () {
  navegacaoCatalogo();
}
