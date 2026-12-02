// Diagnóstico: aplica níveis crescentes de throughput em um endpoint por vez,
// para descobrir em qual carga cada um deixa de atender ao SLO.
import exec from 'k6/execution';
import { ENV } from '../helpers/env.js';
import { itemAleatorio } from '../helpers/dados.js';
import { itemDaMassa } from '../helpers/massa.js';
import { criarSessao, prepararCatalogo } from '../helpers/flows/setup.js';
import { buscarProdutos, detalharProduto, listarProdutos } from '../helpers/requests/products.js';
import { adicionarItem } from '../helpers/requests/cart.js';
import { criarPedido, listarPedidos } from '../helpers/requests/orders.js';
import { montarRelatorio } from '../helpers/relatorio.js';

const TOTAL_SESSOES = 200;
const PAUSA_SECONDS = 4; // intervalo para um nível não interferir no seguinte
const sessao = (dados) => dados.tokens[(exec.vu.idInTest - 1) % dados.tokens.length];

// requisicoes = quantas chamadas HTTP cada iteração faz.
const ALVOS = {
  detalhe_produto: { requisicoes: 1, executar: (d) => detalharProduto(itemAleatorio(d.produtoIds)) },
  listar_produtos: { requisicoes: 1, executar: () => listarProdutos(1) },
  buscar_produtos: {
    requisicoes: 1,
    executar: () => buscarProdutos(itemDaMassa(exec.scenario.iterationInTest)),
  },
  listar_pedidos: { requisicoes: 1, executar: (d) => listarPedidos(sessao(d)) },
  criar_pedido: {
    requisicoes: 2, // o pedido exige um item no carrinho
    executar: (d) => {
      const token = sessao(d);
      adicionarItem(token, itemAleatorio(d.produtoIds));
      criarPedido(token);
    },
  },
};

const scenarios = {};
const thresholds = {};
let inicio = 0;

for (const [alvo, config] of Object.entries(ALVOS)) {
  for (const nivel of ENV.NIVEIS) {
    const carga = `${nivel}rps`;
    const vus = Math.ceil((nivel / config.requisicoes) * 3.5);

    scenarios[`${alvo}_${carga}`] = {
      executor: 'constant-arrival-rate',
      exec: 'diagnostico',
      rate: nivel,
      timeUnit: `${config.requisicoes}s`, // mantém o total de requisições por segundo igual ao nível
      duration: `${ENV.STEP_SECONDS}s`,
      startTime: `${inicio}s`,
      gracefulStop: '3s',
      preAllocatedVUs: vus,
      maxVUs: vus * 2,
      env: { ALVO: alvo },
      tags: { carga },
    };

    const filtro = `{endpoint:${alvo},carga:${carga}}`;
    thresholds[`http_req_duration${filtro}`] = [`p(95)<=${ENV.SLO_MS}`];
    thresholds[`http_req_failed${filtro}`] = ['rate<0.01'];
    thresholds[`http_reqs${filtro}`] = ['count>0'];

    inicio += ENV.STEP_SECONDS + PAUSA_SECONDS;
  }
}

export const options = {
  scenarios,
  thresholds,
  setupTimeout: '3m',
  summaryTrendStats: ['avg', 'med', 'p(95)', 'max'],
  discardResponseBodies: false,
};

export function setup() {
  const dados = prepararCatalogo();
  dados.tokens = [];
  for (let i = 0; i < TOTAL_SESSOES; i += 1) {
    const token = criarSessao(i);
    if (token) dados.tokens.push(token);
  }
  return dados;
}

export function diagnostico(dados) {
  ALVOS[__ENV.ALVO].executar(dados);
}

export function handleSummary(data) {
  const relatorio = montarRelatorio(data, Object.keys(ALVOS), ENV.NIVEIS, ENV.SLO_MS);
  return {
    stdout: relatorio,
    'reports/diagnostico.md': relatorio,
  };
}
