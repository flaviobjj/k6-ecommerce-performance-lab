// Variáveis de ambiente: todas têm valor padrão e podem ser sobrescritas com `k6 run -e NOME=valor`.
export const ENV = {
  BASE_URL: __ENV.BASE_URL || 'http://localhost:3000',
  ADMIN_EMAIL: __ENV.ADMIN_EMAIL || 'admin@ecommerce.local',
  ADMIN_PASSWORD: __ENV.ADMIN_PASSWORD || '123456',
  USER_PASSWORD: __ENV.USER_PASSWORD || 'senha123',
  SLO_MS: Number(__ENV.SLO_MS || 400),

  // Teste de carga
  VUS: Number(__ENV.VUS || 20), // modelo fechado: usuários virtuais
  RATE: Number(__ENV.RATE || 10), // modelo aberto: iterações por segundo
  RAMP: __ENV.RAMP || '10s', // duração do ramp-up e do ramp-down
  DURATION: __ENV.DURATION || '30s', // duração do platô

  // Teste de diagnóstico
  NIVEIS: (__ENV.NIVEIS || '8,25,50,85,130').split(',').map(Number), // requisições por segundo
  STEP_SECONDS: Number(__ENV.STEP_SECONDS || 10), // duração de cada nível
};
