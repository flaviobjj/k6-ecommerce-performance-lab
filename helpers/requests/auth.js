import { check } from 'k6';
import { requisitar } from '../http.js';

export function registrar(usuario) {
  const res = requisitar('POST', '/auth/register', 'registrar_usuario', { body: usuario });
  check(res, { 'registro: status 201': (r) => r.status === 201 });
  return res;
}

// Retorna o token JWT, reaproveitado nas requisições autenticadas.
export function login(email, password) {
  const res = requisitar('POST', '/auth/login', 'login', { body: { email, password } });
  const ok = check(res, {
    'login: status 200': (r) => r.status === 200,
    'login: retornou token': (r) => r.status === 200 && Boolean(r.json('token')),
  });
  return ok ? res.json('token') : null;
}
