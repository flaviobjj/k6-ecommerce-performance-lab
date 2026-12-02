<div align="center">

# ⚡ Testes de Performance com k6

### E-commerce Performance Lab API

![k6](https://img.shields.io/badge/k6-7D64FF?style=for-the-badge&logo=k6&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![SLO](https://img.shields.io/badge/SLO-p95%20%E2%89%A4%20400ms-blue?style=for-the-badge)

Trabalho de conclusão da disciplina de Testes de Performance · PGATS

👤 **[Flavio Barbosa](https://github.com/flaviobjj)**

</div>

<br>

## 📌 Sobre o projeto

Testei a [E-commerce Performance Lab API](https://github.com/tiagotaq/ecommerce_performance_lab_api) com k6 para ver até onde ela aguenta dentro do SLO da disciplina.

| Critério | Meta |
|---|---|
| ⏱️ Latência | p95 de até **400 ms** |
| ❌ Erros | menos de **1%** por endpoint |
| 🛠️ Ferramenta | k6 (testado na 1.3.0 e na 2.4.0) |

**Resumo:** a API vai bem com pouca carga, mas com 20 usuários o `POST /orders` falha em mais de 70% das chamadas e a busca passa de 2 segundos a partir de 85 req/s.

<br>

## 🚀 Como rodar

Precisa de **Node.js 18+**, **Git** e **k6** (no Windows: `winget install k6 --source winget`).

**1. Suba a API**, em um terminal:

```
git clone https://github.com/tiagotaq/ecommerce_performance_lab_api.git
cd ecommerce_performance_lab_api
npm install
npm start
```

Ela fica em `http://localhost:3000`. Deixe esse terminal aberto.

**2. Rode os testes**, em outro terminal, na pasta deste projeto:

```
k6 run tests/test_modelo_fechado.js
k6 run tests/test_modelo_aberto.js
k6 run tests/test_diagnostico.js
```

> 💡 **Rode um teste por vez e reinicie a API entre eles.** Ela guarda tudo em memória e calcula lentidão e erros pelas requisições do último segundo, então um teste atrapalha o seguinte.

> ⚠️ **Código de saída 99 é esperado** no modelo fechado e no diagnóstico. Eles reprovam porque a API viola o SLO, o script não está quebrado. Com `-e VUS=8` o modelo fechado passa.

<br>

## 📁 Estrutura

```
├── fixtures/
│   └── massaDeDados.json       dados de teste (arquivo externo)
├── helpers/
│   ├── requests/               uma função por chamada da API
│   ├── flows/                  setup, jornada de compra e busca
│   └── env, http, dados, massa, metrics, stages, thresholds
├── tests/
│   ├── test_modelo_fechado.js
│   ├── test_modelo_aberto.js
│   └── test_diagnostico.js
└── reports/                    relatórios das execuções
```

<br>

## 🧪 Os testes

| Teste | Carga | O que faz | Duração |
|---|---|---|---|
| `test_modelo_fechado.js` | Por usuários (até 20 VUs) | Jornada completa de compra | ~50 s |
| `test_modelo_aberto.js` | Por throughput (10 iterações/s) | Busca e detalhe de produto | ~50 s |
| `test_diagnostico.js` | Níveis fixos de 8 a 130 req/s | Mede cada endpoint isolado (bônus) | ~6 min |

<br>

## ✅ Onde cada conceito foi aplicado

| # | Conceito | Onde | Como foi aplicado |
|---|---|---|---|
| 1 | Rampup e rampdown | [`helpers/stages.js`](helpers/stages.js) | `estagios()` sobe até o alvo, segura o platô e desce a zero |
| 2 | Think time | [`helpers/flows/compra.js`](helpers/flows/compra.js) | `pensar()` faz um `sleep` aleatório de 1 a 3 s entre as ações |
| 3 | Checks | [`helpers/requests/`](helpers/requests) | cada request confere status e conteúdo (token, lista, id) |
| 4 | Thresholds | [`helpers/thresholds.js`](helpers/thresholds.js) | p95 ≤ 400 ms e erros < 1% por endpoint, usando a tag `endpoint` |
| 5 | Dados únicos | [`helpers/dados.js`](helpers/dados.js) | e-mail, categoria e produtos com timestamp, id do VU, contador e número aleatório |
| 6 | Reuso de dados | [`helpers/http.js`](helpers/http.js) e [`flows/compra.js`](helpers/flows/compra.js) | token do login no `Authorization`; ids de produto e pedido vindos da resposta anterior |
| 7 | Variáveis de ambiente | [`helpers/env.js`](helpers/env.js) | `__ENV` com valor padrão, como em `-e VUS=8` |
| 8 | SharedArray | [`helpers/massa.js`](helpers/massa.js) | lê `fixtures/massaDeDados.json` uma vez para todos os VUs |
| 9 | Função setup | `setup()` e [`flows/setup.js`](helpers/flows/setup.js) | confere a API, loga como admin e cria categoria e produtos |
| 10 | Métricas customizadas | [`helpers/metrics.js`](helpers/metrics.js) | `pedidos_criados`, `sucesso_pedido`, `duracao_checkout` e `erros_servidor` |
| 11 | Modelo fechado | [`test_modelo_fechado.js`](tests/test_modelo_fechado.js) | executor `ramping-vus`, carga em usuários virtuais |
| 12 | Modelo aberto | [`test_modelo_aberto.js`](tests/test_modelo_aberto.js) e [`test_diagnostico.js`](tests/test_diagnostico.js) | `ramping-arrival-rate` e `constant-arrival-rate`, carga em req/s |
| 13 | Modularização | [`helpers/requests/`](helpers/requests) e [`helpers/flows/`](helpers/flows) | requests e jornadas separadas, os testes só montam o cenário |

No modelo aberto não uso `sleep`, porque o ritmo vem da taxa de chegada. O threshold `dropped_iterations: count==0` confirma que a taxa foi cumprida.

<br>

## 📊 Resultados

| Teste | Resultado |
|---|---|
| Modelo fechado, 20 VUs | ❌ Reprovou: 72,11% de erro em `POST /orders` |
| Modelo fechado, 8 VUs | ✅ Passou em tudo |
| Modelo aberto, 10 iterações/s | ✅ Passou, p95 da busca em 79 ms |

Com 20 VUs só o `POST /orders` falha (27,88% dos pedidos criados) e todas as latências ficam dentro do SLO. Com 8 VUs o mesmo script passa, então o problema está na API. Os números mudam um pouco a cada execução, porque a falha da API é sorteada, e os relatórios em `reports/` são de uma execução específica.

<br>

## 🔎 Bônus: endpoints com problema

Achei **4 endpoints** fora do esperado. O `test_diagnostico.js` testa um por vez em cinco níveis de carga (8, 25, 50, 85 e 130 req/s). O `GET /products/:id` serve de comparação e ficou sempre abaixo de 5 ms e sem erros. A tabela completa está em [`reports/diagnostico.md`](reports/diagnostico.md).

| Endpoint | Problema | O que observei |
|---|---|---|
| `GET /products` | 🐢 lentidão em degraus | 213 ms a 50 req/s, 813 ms a 85 e 2,5 s a 130 |
| `GET /search/products` | 🐢 lentidão em salto | ~75 ms até 50 req/s e ~2 s a partir de 85 |
| `GET /orders` | 💥 erros crescentes | 0% até 25 req/s, 15% a 50, 27% a 85 e 75% a 130 |
| `POST /orders` | 💥 erros em salto | 0% a 8 req/s e de 87% a 91% a partir de 25 |

**Por quê?** Lendo o código da API (`src/utils/performance.js`), o comportamento é simulado de propósito e depende de quantas requisições chegam por segundo, somando todos os endpoints:

| Endpoint | Regra na API |
|---|---|
| `GET /products` | atraso de 50 ms que sobe para 200, 800 e 2.500 ms acima de 30, 60 e 100 req/s |
| `GET /search/products` | 50 ms, e 2.000 ms acima de 60 req/s |
| `GET /orders` | erro 503 em 15%, 30% e 80% das chamadas acima de 30, 60 e 100 req/s |
| `POST /orders` | erro 503 em 90% das chamadas acima de 10 req/s |

<br>

## 📄 Relatórios

Em [`reports/`](reports) estão o `modelo_fechado.html` e o `modelo_aberto.html` (baixe e abra no navegador) e o `diagnostico.md`. Para gerar um relatório HTML no PowerShell:

```
$env:K6_WEB_DASHBOARD="true"
$env:K6_WEB_DASHBOARD_EXPORT="reports/modelo_fechado.html"
$env:K6_WEB_DASHBOARD_PERIOD="2s"
k6 run tests/test_modelo_fechado.js
```

<br>

## ⚙️ Variáveis de ambiente

Todas são opcionais e passadas com `-e NOME=valor`.

| Variável | Padrão | Uso |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | endereço da API |
| `SLO_MS` | `400` | limite de latência |
| `VUS` | `20` | usuários do modelo fechado |
| `RATE` | `10` | iterações por segundo do modelo aberto |
| `RAMP` | `10s` | duração do rampup e do rampdown |
| `DURATION` | `30s` | duração do platô |
| `NIVEIS` | `8,25,50,85,130` | níveis do diagnóstico, em req/s |
| `STEP_SECONDS` | `10` | duração de cada nível do diagnóstico |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `USER_PASSWORD` | usuário de demonstração da API e `senha123` | credenciais |
