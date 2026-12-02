import { ENV } from './env.js';

// Ramp-up, platô e ramp-down.
export function estagios(alvo) {
  return [
    { duration: ENV.RAMP, target: alvo }, // ramp-up
    { duration: ENV.DURATION, target: alvo }, // platô
    { duration: ENV.RAMP, target: 0 }, // ramp-down
  ];
}
