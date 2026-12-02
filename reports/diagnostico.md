# Resultado do diagnóstico

SLO: p95 <= 400 ms e erros < 1%

| Endpoint | Carga alvo | Requisições | p95 (ms) | Erros | SLO |
|---|---|---|---|---|---|
| detalhe_produto | 8 req/s | 81 | 1 | 0.0% | OK |
| detalhe_produto | 25 req/s | 250 | 1 | 0.0% | OK |
| detalhe_produto | 50 req/s | 501 | 1 | 0.0% | OK |
| detalhe_produto | 85 req/s | 850 | 1 | 0.0% | OK |
| detalhe_produto | 130 req/s | 1301 | 1 | 0.0% | OK |
| listar_produtos | 8 req/s | 81 | 51 | 0.0% | OK |
| listar_produtos | 25 req/s | 251 | 52 | 0.0% | OK |
| listar_produtos | 50 req/s | 501 | 202 | 0.0% | OK |
| listar_produtos | 85 req/s | 850 | 801 | 0.0% | VIOLADO |
| listar_produtos | 130 req/s | 1301 | 2501 | 0.0% | VIOLADO |
| buscar_produtos | 8 req/s | 80 | 54 | 0.0% | OK |
| buscar_produtos | 25 req/s | 251 | 53 | 0.0% | OK |
| buscar_produtos | 50 req/s | 501 | 53 | 0.0% | OK |
| buscar_produtos | 85 req/s | 851 | 2003 | 0.0% | VIOLADO |
| buscar_produtos | 130 req/s | 1301 | 2003 | 0.0% | VIOLADO |
| listar_pedidos | 8 req/s | 81 | 52 | 0.0% | OK |
| listar_pedidos | 25 req/s | 250 | 52 | 0.0% | OK |
| listar_pedidos | 50 req/s | 501 | 52 | 12.6% | VIOLADO |
| listar_pedidos | 85 req/s | 851 | 52 | 29.7% | VIOLADO |
| listar_pedidos | 130 req/s | 1301 | 52 | 74.3% | VIOLADO |
| criar_pedido | 8 req/s | 41 | 52 | 0.0% | OK |
| criar_pedido | 25 req/s | 126 | 52 | 88.1% | VIOLADO |
| criar_pedido | 50 req/s | 250 | 52 | 86.0% | VIOLADO |
| criar_pedido | 85 req/s | 426 | 52 | 88.7% | VIOLADO |
| criar_pedido | 130 req/s | 651 | 52 | 89.7% | VIOLADO |
