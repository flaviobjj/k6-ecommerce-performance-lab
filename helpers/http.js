// Cliente HTTP único: monta URL, headers, token e tags usadas nos thresholds.
import http from 'k6/http';
import { ENV } from './env.js';
import { errosServidor } from './metrics.js';

export function requisitar(metodo, caminho, endpoint, { body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = http.request(metodo, `${ENV.BASE_URL}${caminho}`, body ? JSON.stringify(body) : null, {
    headers,
    tags: { endpoint, name: endpoint },
  });

  if (res.status >= 500) errosServidor.add(1, { endpoint });
  return res;
}
