// Monta a tabela do diagnóstico (endpoint x carga) a partir das métricas do k6.
export function montarRelatorio(data, endpoints, niveis, sloMs) {
  const valor = (nome, campo) => data.metrics[nome]?.values?.[campo];
  const linhas = [
    '# Resultado do diagnóstico',
    '',
    `SLO: p95 <= ${sloMs} ms e erros < 1%`,
    '',
    '| Endpoint | Carga alvo | Requisições | p95 (ms) | Erros | SLO |',
    '|---|---|---|---|---|---|',
  ];

  for (const endpoint of endpoints) {
    for (const nivel of niveis) {
      const filtro = `{endpoint:${endpoint},carga:${nivel}rps}`;
      const total = valor(`http_reqs${filtro}`, 'count') || 0;
      const p95 = valor(`http_req_duration${filtro}`, 'p(95)');
      const erros = valor(`http_req_failed${filtro}`, 'rate');

      if (!total) {
        linhas.push(`| ${endpoint} | ${nivel} req/s | 0 | - | - | SEM DADOS |`);
        continue;
      }

      const ok = p95 <= sloMs && erros < 0.01;
      linhas.push(
        `| ${endpoint} | ${nivel} req/s | ${total} | ${p95.toFixed(0)} | ${(erros * 100).toFixed(1)}% | ${ok ? 'OK' : 'VIOLADO'} |`,
      );
    }
  }

  return `${linhas.join('\n')}\n`;
}
