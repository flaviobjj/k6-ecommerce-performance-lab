// Monta a tabela do diagnóstico (endpoint x carga) a partir das métricas do k6.
// O SLO da disciplina usa a latência média e a taxa de erros; o p95 aparece só como informação.
export function montarRelatorio(data, endpoints, niveis, sloMs) {
  const valor = (nome, campo) => data.metrics[nome]?.values?.[campo];
  const linhas = [
    '# Resultado do diagnóstico',
    '',
    `SLO: latência média <= ${sloMs} ms e erros < 1%`,
    '',
    '| Endpoint | Carga alvo | Requisições | Média (ms) | p95 (ms) | Erros | SLO |',
    '|---|---|---|---|---|---|---|',
  ];

  for (const endpoint of endpoints) {
    for (const nivel of niveis) {
      const filtro = `{endpoint:${endpoint},carga:${nivel}rps}`;
      const total = valor(`http_reqs${filtro}`, 'count') || 0;
      const media = valor(`http_req_duration${filtro}`, 'avg');
      const p95 = valor(`http_req_duration${filtro}`, 'p(95)');
      const erros = valor(`http_req_failed${filtro}`, 'rate');

      if (!total) {
        linhas.push(`| ${endpoint} | ${nivel} req/s | 0 | - | - | - | SEM DADOS |`);
        continue;
      }

      const ok = media <= sloMs && erros < 0.01;
      linhas.push(
        `| ${endpoint} | ${nivel} req/s | ${total} | ${media.toFixed(0)} | ${p95.toFixed(0)} | ${(erros * 100).toFixed(1)}% | ${ok ? 'OK' : 'VIOLADO'} |`,
      );
    }
  }

  return `${linhas.join('\n')}\n`;
}
