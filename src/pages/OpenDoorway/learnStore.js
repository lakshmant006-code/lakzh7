/* What OpenBook remembers on this device: the learner's own numbers, their progress, and where they are on the way to the reward.
   (A real product would keep this on the server. Here it is localStorage so the concept can be tried.) */
const K = { nums: "ob:numbers", prog: "ob:progress" };
const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked: it still works for this visit */ } };

export const loadNumbers = (defaults) => ({ ...defaults, ...read(K.nums, {}) });
export const saveNumbers = (s) => write(K.nums, s);
export const hasOwnNumbers = () => !!read(K.nums, null);

const EMPTY = { done: {}, seed: {}, doneAt: null, retention: false, call: false };
export const loadProgress = () => ({ ...EMPTY, ...read(K.prog, {}) });
export const saveProgress = (p) => write(K.prog, p);
export const resetProgress = () => write(K.prog, EMPTY);
