import type { Hello } from './net';

/** Nível do mar de hoje: o das ilhas em que ele está parado. */
export const SEA = 0.36;
const YEAR = 14400, SEASON = YEAR / 4;
/** O nível do mar num instante do passado, para o filme. A mesma conta que o motor faz em server/src/engine/tide.ts. */
export function seaAt(t: NonNullable<Hello['tide']>, tick: number): number {
  return SEA + (t.top - SEA) * Math.max(0, Math.min(1, 0.5 - 0.75 * Math.cos(Math.floor(tick / SEASON) / 4 / t.period * 2 * Math.PI)));
}
/** Uma pintura que se pode fazer aos bocados. */
export type Painting<T> = Generator<void, T>;
export function finish<T>(p: Painting<T>): T { for (;;) { const r = p.next(); if (r.done) return r.value; } }

/** Quanto tempo, em milésimos de segundo, se pode gastar a pintar em cada imagem. No filme as estações passam depressa, e gasta-se mais. */
const BUDGET = 5, FILM_BUDGET = 14;
/** O chão de uma ilha em que a costa se mexe. Pinta-se o seguinte aos bocados e troca-se só quando está pronto; até lá vê-se o de antes. */
export class Coast<T> {
  private ready: T | null = null; private key = '';
  private job: { key: string; painting: Painting<T> } | null = null;
  /** Se há uma costa nova a caminho. */
  get busy(): boolean { return !!this.job; }
  at(key: string, start: () => Painting<T>, film = false): T {
    if (!this.ready) { this.key = key; return this.ready = finish(start()); }
    // Um trabalho começado acaba-se sempre: com o tempo a correr muito, recomeçar era nunca chegar ao fim.
    if (!this.job && key !== this.key) this.job = { key, painting: start() };
    if (this.job) for (const until = performance.now() + (film ? FILM_BUDGET : BUDGET); performance.now() < until;) {
      const r = this.job.painting.next();
      if (r.done) { this.ready = r.value; this.key = this.job.key; this.job = null; break; }
    }
    return this.ready;
  }
}
