// Movement that feels like holding something. Plain numbers, no graphics, so it can be tested.

// Takes the shake out of a hand without lagging behind it: the slower it moves, the more it is steadied (a "one euro" filter,
// after Casiez, Roussel and Vogel). `calm` is how much a still hand is steadied, `quick` how soon a moving one is let through.
export class Steady {
  constructor(calm = 0.8, quick = 0.009) { this.calm = calm; this.quick = quick; this.reset(); }
  reset() { this.x = null; this.v = 0; this.t = null; }
  next(x, t) {
    if (this.x === null || t - this.t > 0.5) { this.x = x; this.v = 0; this.t = t; return x; }
    const dt = Math.max(1e-3, t - this.t), k = cut => { const r = 2 * Math.PI * cut * dt; return r / (r + 1); }; this.t = t;
    this.v += ((x - this.x) / dt - this.v) * k(1); return this.x += (x - this.x) * k(this.calm + this.quick * Math.abs(this.v));
  }
}

// One step of a spring towards a goal. `stiff`: how strongly it pulls. `soft`: 1 stops without swinging, less swings a little.
// Small steps inside, so that it behaves the same at 30 and at 120 pictures a second.
export function spring(x, v, goal, dt, stiff, soft = 1) {
  const c = 2 * Math.sqrt(stiff) * soft, n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; for (let i = 0; i < n; i++) { v += ((goal - x) * stiff - v * c) * h; x += v * h; } return [x, v];
}
