# Resultado do diagnóstico

SLO: latência média <= 400 ms e erros < 1%

| Endpoint | Carga alvo | Requisições | Média (ms) | p95 (ms) | Erros | SLO |
|---|---|---|---|---|---|---|
| detalhe_produto | 8 req/s | 80 | 3 | 4 | 0.0% | OK |
| detalhe_produto | 25 req/s | 251 | 3 | 4 | 0.0% | OK |
| detalhe_produto | 50 req/s | 501 | 3 | 4 | 0.0% | OK |
| detalhe_produto | 85 req/s | 851 | 2 | 3 | 0.0% | OK |
| detalhe_produto | 130 req/s | 1300 | 2 | 3 | 0.0% | OK |
| listar_produtos | 8 req/s | 81 | 59 | 66 | 0.0% | OK |
| listar_produtos | 25 req/s | 251 | 58 | 66 | 0.0% | OK |
| listar_produtos | 50 req/s | 500 | 194 | 211 | 0.0% | OK |
| listar_produtos | 85 req/s | 851 | 755 | 811 | 0.0% | VIOLADO |
| listar_produtos | 130 req/s | 1300 | 2341 | 2512 | 0.0% | VIOLADO |
| buscar_produtos | 8 req/s | 81 | 63 | 70 | 0.0% | OK |
| buscar_produtos | 25 req/s | 251 | 62 | 70 | 0.0% | OK |
| buscar_produtos | 50 req/s | 501 | 62 | 67 | 0.0% | OK |
| buscar_produtos | 85 req/s | 851 | 1872 | 2018 | 0.0% | VIOLADO |
| buscar_produtos | 130 req/s | 1300 | 1921 | 2020 | 0.0% | VIOLADO |
| listar_pedidos | 8 req/s | 81 | 59 | 66 | 0.0% | OK |
| listar_pedidos | 25 req/s | 250 | 59 | 66 | 0.0% | OK |
| listar_pedidos | 50 req/s | 501 | 58 | 62 | 15.6% | VIOLADO |
| listar_pedidos | 85 req/s | 851 | 57 | 60 | 29.0% | VIOLADO |
| listar_pedidos | 130 req/s | 1301 | 55 | 57 | 75.5% | VIOLADO |
| criar_pedido | 8 req/s | 40 | 60 | 66 | 0.0% | OK |
| criar_pedido | 25 req/s | 125 | 59 | 66 | 88.0% | VIOLADO |
| criar_pedido | 50 req/s | 251 | 59 | 66 | 90.0% | VIOLADO |
| criar_pedido | 85 req/s | 426 | 59 | 67 | 89.0% | VIOLADO |
| criar_pedido | 130 req/s | 650 | 59 | 64 | 88.9% | VIOLADO |
