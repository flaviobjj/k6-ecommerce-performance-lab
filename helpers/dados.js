// Geração dinâmica de dados que não podem se repetir.
import exec from 'k6/execution';
import { ENV } from './env.js';

// Combina horário, id do VU, contador local do VU e um número aleatório.
let contador = 0;
export function sufixoUnico() {
  contador += 1;
  const aleatorio = Math.floor(Math.random() * 1e6);
  return `${Date.now()}.${exec.vu.idInTest}.${contador}.${aleatorio}`;
}

export function novoUsuario(base) {
  return {
    name: base.nome,
    email: `${base.apelido}.${sufixoUnico()}@perf.local`,
    password: ENV.USER_PASSWORD,
  };
}

export function numeroAleatorio(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function itemAleatorio(lista) {
  return lista[numeroAleatorio(0, lista.length - 1)];
}
