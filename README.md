# ⚡ Testes de Performance com k6

### 🛒 E-commerce Performance Lab API · PGATS

🎓 Trabalho de conclusão de disciplina — Desafio de Testes de Performance com k6.
Autor: Flavio Barbosa ([github.com/flaviobjj](https://github.com/flaviobjj))

API testada: [tiagotaq/ecommerce_performance_lab_api](https://github.com/tiagotaq/ecommerce_performance_lab_api)

> 🎯 **SLO automatizado:** latência p95 de até **400 ms** e menos de **1% de erros por endpoint**.
>
> ⚠️ O enunciado menciona latência média de até 400 ms; os thresholds deste projeto usam p95. Os relatórios apresentam média e p95 separadamente.

## 🧭 Navegação rápida

- 🚀 [Visão geral](#visão-geral)
- 📂 [Estrutura do projeto](#estrutura-do-projeto)
- 🏁 [Como executar](#como-executar)
- 📊 [Dashboard HTML](#relatório-html-web-dashboard)
- ⚙️ [Variáveis de ambiente](#variáveis-de-ambiente)
- ✅ [Conceitos da atividade](#onde-cada-conceito-foi-aplicado)
- 📈 [Resultados](#resultados)
- 🌟 [Bônus e diagnóstico](#bônus-endpoints-com-lentidão-e-erros-acima-do-esperado)

## 🚀 Visão geral

Este projeto avalia a API com três abordagens complementares:

| Cenário | Modelo | Objetivo |
|---|---|---|
| `tests/test_modelo_fechado.js` | Usuários virtuais (VUs) | Jornada completa de compra |
| `tests/test_modelo_aberto.js` | Taxa de chegada (throughput) | Busca e detalhe de produtos |
| `tests/test_diagnostico.js` | Taxas progressivas por endpoint | Isolar lentidão e erros para o bônus |

---

## 📂 Estrutura do projeto

```
├── fixtures/
│   └── massaDeDados.json          # massa de dados externa
├── helpers/
│   ├── requests/                  # uma função por chamada da API, com seus checks
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── cart.js
│   │   └── orders.js
│   ├── flows/                     # jornadas de negócio
│   │   ├── setup.js
│   │   ├── compra.js
│   │   └── catalogo.js
│   ├── env.js                     # variáveis de ambiente
│   ├── http.js                    # cliente HTTP, headers e tags
│   ├── dados.js                   # geração de dados únicos
│   ├── massa.js                   # SharedArray
│   ├── metrics.js                 # métricas customizadas
│   ├── stages.js                  # ramp-up, platô e ramp-down
│   ├── thresholds.js              # SLO por endpoint
│   └── relatorio.js               # tabela do diagnóstico
├── tests/
│   ├── test_modelo_fechado.js     # jornada de compra, carga por VUs
│   ├── test_modelo_aberto.js      # busca no catálogo, carga por throughput
│   └── test_diagnostico.js        # níveis de carga por endpoint (bônus)
└── reports/                       # evidências das execuções
```

## 🏁 Como executar

Pré-requisitos: Node.js 18 ou superior e [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) (testado com a versão 1.3.0).

**1. Suba a API** (em um terminal):

```bash
git clone https://github.com/tiagotaq/ecommerce_performance_lab_api.git
cd ecommerce_performance_lab_api
npm install
npm start
```

**2. Rode os testes** (em outro terminal, na raiz deste projeto):

```bash
k6 run tests/test_modelo_fechado.js
k6 run tests/test_modelo_aberto.js
k6 run tests/test_diagnostico.js     # cerca de 6 minutos
```

Rode um teste por vez. A API calcula sua lentidão e seus erros pelo total de requisições recebidas no último segundo, então execuções simultâneas se influenciam. Os dados ficam em memória; para voltar ao estado inicial, reinicie a API.

> **Código de saída 99 é esperado** no teste de modelo fechado (com os valores padrão) e no diagnóstico. Ele indica que thresholds do SLO foram violados por problemas da API, não falha do script.

### 📊 Relatório HTML (Web Dashboard)

PowerShell:

```powershell
$env:K6_WEB_DASHBOARD="true"; $env:K6_WEB_DASHBOARD_EXPORT="reports/modelo_fechado.html"; $env:K6_WEB_DASHBOARD_PERIOD="2s"; k6 run tests/test_modelo_fechado.js
```

Git Bash, Linux ou macOS:

```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=reports/modelo_fechado.html K6_WEB_DASHBOARD_PERIOD=2s k6 run tests/test_modelo_fechado.js
```

### ⚙️ Variáveis de ambiente

Passadas com `-e NOME=valor`, por exemplo: `k6 run -e VUS=8 tests/test_modelo_fechado.js`.

| Variável | Padrão | Uso |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | endereço da API |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | usuário de demonstração da API | login no `setup` |
| `USER_PASSWORD` | `senha123` | senha dos usuários criados |
| `SLO_MS` | `400` | limite de latência |
| `VUS` | `20` | usuários virtuais (modelo fechado) |
| `RATE` | `10` | iterações por segundo (modelo aberto) |
| `RAMP` | `10s` | duração do ramp-up e do ramp-down |
| `DURATION` | `30s` | duração do platô |
| `NIVEIS` | `8,25,50,85,130` | níveis de req/s do diagnóstico |
| `STEP_SECONDS` | `10` | duração de cada nível |

## ✅ Onde cada conceito foi aplicado

| # | Conceito | Arquivo e trecho | Explicação |
|---|---|---|---|
| 1 | **Ramp-up e ramp-down (stages)** | `helpers/stages.js` → `estagios()`; usado em `options.scenarios` de `test_modelo_fechado.js` e `test_modelo_aberto.js` | Três estágios: sobe até o alvo, mantém o platô e desce até zero. No modelo fechado o alvo é em VUs; no aberto, em iterações por segundo. |
| 2 | **Think Time (sleep)** | `helpers/flows/compra.js` → `pensar()` | Pausa aleatória de 1 a 3 segundos entre as ações do usuário. No modelo aberto não há `sleep`, pois o ritmo é definido pela taxa de chegada. |
| 3 | **Checks** | `helpers/requests/*.js` → `check()` em `registrar`, `login`, `listarProdutos`, `criarPedido` e demais | Validam status HTTP e conteúdo da resposta (token, lista não vazia, id correto). O threshold `checks: rate>0.99` reprova o teste se muitos falharem. |
| 4 | **Thresholds** | `helpers/thresholds.js` → `sloPorEndpoint()`; `options.thresholds` nos três testes | `p(95)<=400` ms e erros abaixo de 1% para cada endpoint, separados pela tag `endpoint`. |
| 5 | **Geração dinâmica de dados únicos** | `helpers/dados.js` → `sufixoUnico()` e `novoUsuario()`; usado em `helpers/flows/setup.js` | E-mail de cadastro, nome de categoria e nome de produto combinam timestamp, id do VU, contador e número aleatório, evitando o erro 409 de e-mail repetido. |
| 6 | **Reaproveitamento de dados de outra request** | `helpers/requests/auth.js` → `login()`; `helpers/flows/compra.js` e `catalogo.js` | O token do login vai no header `Authorization` (`helpers/http.js`). O id do produto listado ou buscado é usado no detalhe, os ids criados no `setup` vão para o carrinho e o id do pedido criado é usado em `consultarPedido`. |
| 7 | **Variáveis de ambiente** | `helpers/env.js` → `__ENV` | URL, credenciais, SLO e parâmetros de carga configuráveis pela linha de comando, com valores padrão. |
| 8 | **SharedArray (Data Driven Test)** | `helpers/massa.js` → `massaDados`; dados em `fixtures/massaDeDados.json` | O arquivo é lido uma vez e compartilhado entre os VUs. Cada linha fornece nome e apelido do usuário (`criarSessao`) e termo e faixa de preço da busca (`navegacaoCatalogo`). |
| 9 | **Função setup** | `export function setup()` nos três testes; `helpers/flows/setup.js` → `prepararCatalogo()` e `verificarApi()` | Executa uma vez: verifica a API e, quando há compra, faz login como administrador e cria categoria e produtos com estoque alto. O diagnóstico também cria 200 sessões. |
| 10 | **Métricas customizadas** | `helpers/metrics.js`; registradas em `helpers/flows/compra.js` e `helpers/http.js` | `pedidos_criados` (Counter), `sucesso_pedido` (Rate), `duracao_checkout` (Trend: carrinho + pedido) e `erros_servidor` (Counter de respostas 5xx). |
| 11 | **Modelo fechado** | `tests/test_modelo_fechado.js` → `executor: 'ramping-vus'` | A carga é a quantidade de usuários virtuais; cada um só inicia nova iteração ao terminar a anterior. |
| 12 | **Modelo aberto** | `tests/test_modelo_aberto.js` → `executor: 'ramping-arrival-rate'`; `tests/test_diagnostico.js` → `constant-arrival-rate` | A carga é o throughput: iterações iniciam na taxa definida, independentemente do tempo de resposta. `dropped_iterations: count==0` garante que a taxa foi entregue. |
| 13 | **Modularização** | pastas `helpers/requests/`, `helpers/flows/` e `helpers/` | Requisições, jornadas, configuração, dados e métricas ficam em módulos reutilizados pelos testes. |

## 📈 Resultados

Execuções locais com os valores padrão, salvo quando indicado. Os números variam conforme a máquina.

| Execução | Resultado |
|---|---|
| Modelo fechado, 20 VUs | **Reprovado:** `POST /orders` com 77,14% de erros; `sucesso_pedido` em 22,85%. Latências dentro do SLO. |
| Modelo fechado, 8 VUs (`-e VUS=8`) | Aprovado: todos os thresholds atendidos, 35 pedidos criados. |
| Modelo aberto, 10 iterações/s | Aprovado: p95 da busca em 53 ms, sem erros. |
| Modelo aberto, 40 iterações/s (`-e RATE=40`) | **Reprovado:** p95 da busca em 2 s. |

## 🌟 Bônus: endpoints com lentidão e erros acima do esperado

### 🔬 Método

`tests/test_diagnostico.js` testa um endpoint por vez, em cinco níveis de requisições por segundo, com intervalo entre eles. `GET /products/:id` serve de controle. A tabela é gravada em `reports/diagnostico.md`.

No `criar_pedido`, cada iteração faz duas requisições (adicionar ao carrinho e criar o pedido). A carga alvo é o total das duas e a coluna de requisições conta apenas os pedidos.

### 📋 Resultado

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

### 🚨 Problemas encontrados (4 endpoints)

| Endpoint | Problema | Comportamento observado |
|---|---|---|
| `GET /products` | Latência que cresce em degraus | cerca de 200 ms a 50 req/s (dentro do SLO), 800 ms a 85 req/s e 2,5 s a 130 req/s |
| `GET /search/products` | Latência que salta de repente | cerca de 53 ms até 50 req/s e 2 s a partir de 85 req/s |
| `GET /orders` | Erros que crescem com a carga | 0% até 25 req/s, 12,6% a 50, 29,7% a 85 e 74,3% a 130 |
| `POST /orders` | Erros que saltam de repente | 0% a 8 req/s e cerca de 86% a 90% a partir de 25 req/s |

O controle `GET /products/:id` ficou em torno de 1 ms e sem erros em todos os níveis.

### 🧩 Causa simulada na API

A análise do código da API confirma que o comportamento é simulado de propósito em `src/utils/performance.js`, com base nas requisições recebidas no último segundo (somando todos os endpoints):

| Endpoint | Perfil | Regra |
|---|---|---|
| `GET /products` | `gradual-latency` | até 30 req/s: 50 ms; até 60: 200 ms; até 100: 800 ms; acima: 2.500 ms |
| `GET /search/products` | `abrupt-latency` | até 60 req/s: 50 ms; acima: 2.000 ms |
| `GET /orders` | `gradual-errors` | chance de erro 503: 0% até 30 req/s; 15% até 60; 30% até 100; 80% acima |
| `POST /orders` | `abrupt-errors` | chance de erro 503: 0% até 10 req/s; 90% acima |


