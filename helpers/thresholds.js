import { ENV } from './env.js';

// SLO: latência de até 400 ms (p95) e menos de 1% de erros, avaliados por endpoint.
export function sloPorEndpoint(endpoints) {
  const thresholds = {};
  for (const endpoint of endpoints) {
    thresholds[`http_req_duration{endpoint:${endpoint}}`] = [`p(95)<=${ENV.SLO_MS}`];
    thresholds[`http_req_failed{endpoint:${endpoint}}`] = ['rate<0.01'];
  }
  return thresholds;
}
