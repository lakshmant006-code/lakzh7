// What Muse feels like. Every feeling has one meaning, and nothing is felt unless Muse or something it made has touched the world.
// A feeling is a list of [when, how strong, how sharp, how long]: seconds, 0 to 1, 0 to 1, seconds. No length means a single tap.
// The iPhone app plays them as they are (Touch.swift). Browsers can only switch a motor on and off, and on an iPhone not even that.
import { native, call } from './native.js';

const taps = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) : 0)), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), round = x => Math.round(x * 1000) / 1000;
export const FEELS = {
  // the room
  unfold: () => taps(8, (i, u) => [i * 0.4, 0.12 + 0.38 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.12)), 0.05, 0.4]),   // a slow swell, as the house turns
  burn: () => taps(20, (i, u) => [round(3.9 * (u * 0.92 + 0.05 * Math.abs(Math.sin(i * 7.3)) * u)), 0.18 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (0.6 + 0.4 * Math.abs(Math.sin(i * 12.9))) + 0.02, 0.35 + 0.5 * Math.abs(Math.sin(i * 5.1))]).sort((a, b) => a[0] - b[0]),   // crackling, near and then all around
  stack: () => taps(14, (i, u) => [3.2 * u ** 1.4, 0.55 - 0.3 * u, 0.9]),   // blocks clicking into place
  fold: () => taps(4, (i, u) => [i * 0.35, 0.34 * (1 - u) + 0.06, 0.05, 0.35]),
  arrive: () => [[0, 1, 0.22], [0.05, 0.42, 0.05, 0.22]],                  // something soft and heavy sits down
  // making and holding things
  gather: () => taps(16, (i, u) => [2.0 * (1 - (1 - u) ** 1.7), 0.10 + 0.34 * u, 0.85]),   // grains, closer and closer together
  solid: () => [[0, 0.9, 1]],                                               // light becomes a thing
  hold: (kg = 0.5) => [[0, weight(kg), hard(kg)], [0.07, weight(kg) * 0.4, 0.1, 0.10]],
  setDown: (kg = 0.5) => [[0, weight(kg) * 0.8, hard(kg)]],
  letGo: () => [[0, 0.3, 0.5]],
  tick: () => [[0, 0.45, 0.7]],
  // each other
  listen: () => [[0, 0.22, 0.1], [0.14, 0.32, 0.1]],                        // a heartbeat: he heard his name
  five: () => [[0, 1, 0.75], [0.03, 0.55, 0.3, 0.09]],
  purr: () => taps(6, i => [i * 0.055, i % 2 ? 0.16 : 0.34, 0.04, 0.05]),
  giggle: () => taps(6, (i, u) => [i * 0.11, 0.5 - 0.25 * u, 0.55]),
  stop: () => [[0, 0.7, 0.35], [0.11, 0.35, 0.15]],                         // firm, then quiet
  time: () => [[0, 0.8, 0.6], [0.18, 0.8, 0.6], [0.36, 1, 0.6], [0.95, 0.8, 0.6], [1.13, 0.8, 0.6], [1.31, 1, 0.6]],
};
// Bigger things land harder and duller; small ones click.
const weight = kg => clamp(0.28 + 0.34 * Math.sqrt(kg), 0.28, 0.95), hard = kg => clamp(0.85 - 0.35 * Math.sqrt(kg), 0.2, 0.85);
// A guess at a thing's weight from its size in metres: mostly hollow, like pots and jars.
export const heft = ({ w, h, d }) => clamp(w * h * d * 190, 0.05, 4);

// For a motor that is only on or off: [on, off, on, …] in milliseconds. Strength becomes length, and long soft ones become a flutter.
export function flutter(events) {
  const on = []; for (const [at, strong, , long] of events) { if (!long) on.push([at * 1000, 6 + 26 * strong]); else for (let t = 0; t < long * 1000 - 8; t += 34) on.push([at * 1000 + t, 4 + 22 * strong]); }
  on.sort((a, b) => a[0] - b[0]); const out = []; let end = 0; for (const [a, n] of on) { const from = Math.max(a, out.length ? end + 6 : 0); if (!out.length) { if (from > 0) out.push(0, Math.round(from)); } else out.push(Math.round(from - end)); out.push(Math.round(n)); end = from + n; } return out;
}

export function createTouch() {
  const motor = !native && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' && matchMedia?.('(pointer: coarse)').matches; let busyUntil = 0, rank = 0;
  return {
    can: native || motor, on: true, last: null,
    // A feeling that matters more replaces one that matters less; the rest wait for quiet, so they never blur together.
    feel(name, size) {
      const make = FEELS[name]; if (!make || !this.on) return false; const t = performance.now(), mine = ['stop', 'five', 'arrive', 'time', 'solid'].includes(name) ? 2 : ['gather', 'unfold', 'burn', 'stack', 'fold', 'purr'].includes(name) ? 0 : 1; if (t < busyUntil && mine < rank) return false;
      const e = make(size).map(q => q.map(round)), z = e.at(-1); busyUntil = t + ((z[0] + (z[3] || 0.05)) * 1000); rank = mine; this.last = name;
      if (native) call('feel', { events: e }).catch(() => {}); else if (motor) try { navigator.vibrate(flutter(e)); } catch { /* the page has not been touched yet */ } return true;
    },
    rest() { busyUntil = 0; if (native) call('unfeel').catch(() => {}); else if (motor) navigator.vibrate(0); },
  };
}
