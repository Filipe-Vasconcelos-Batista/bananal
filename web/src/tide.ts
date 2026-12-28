import type { Hello } from './net';

/** Nível do mar de hoje: o das ilhas em que ele está parado. */
export const SEA = 0.36;
const YEAR = 14400, SEASON = YEAR / 4;
/** O nível do mar num instante do passado, para o filme. A mesma conta que o motor faz em server/src/engine/tide.ts. */
export function seaAt(t: NonNullable<Hello['tide']>, tick: number): number {
  return SEA + (t.top - SEA) * Math.max(0, Math.min(1, 0.5 - 0.75 * Math.cos(Math.floor(tick / SEASON) / 4 / t.period * 2 * Math.PI)));
}
/** O que a era soma ao calor de todos os sítios. A mesma conta que o motor faz em server/src/engine/eras.ts. */
export const driftAt = (period: number | null | undefined, tick: number): number => period ? Math.sin(Math.floor(tick / SEASON) * SEASON / YEAR / period * 2 * Math.PI) : 0;
/** Quanta cinza há no céu, de 0 a 1, e quanto ela arrefece o mundo. As mesmas contas que o motor faz em server/src/engine/craters.ts. */
export type Skies = readonly (readonly [at: number, much: number])[];
const DAY = 1200;
export function veilAt(skies: Skies | undefined, tick: number): number {
  let v = 0; for (const [at, much] of skies ?? []) { const d = Math.floor(tick / DAY) - Math.floor(at / DAY); if (d <= 0) continue; const k = much * Math.min(1, d / 2) * Math.exp(-Math.max(0, d - 2) / 9); if (k >= 0.04) v = 1 - (1 - v) * (1 - k); } return v;
}
export function chillAt(skies: Skies | undefined, tick: number): number {
  let v = 0; for (const [at, much] of skies ?? []) { const n = Math.floor(tick / SEASON) - Math.floor(at / SEASON); if (n <= 0) continue; const k = 0.9 * much * (Math.exp(-n / 5) - Math.exp(-n / 0.8)); if (k >= 0.02) v += k; } return Math.min(1, v);
}
/** O que o gás dos vulcões aquece neste instante: o último degrau até aí. As mesmas contas de server/src/engine/gas.ts. */
export const warmAt = (gas: readonly (readonly [number, number])[] | undefined, tick: number): number => gas?.findLast(([at]) => at <= tick)?.[1] ?? 0;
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
  /** Começa por esta, que já está pintada. */
  seed(ready: T): this { this.ready ??= ready; return this; }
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
/** Os períodos em que a terra esteve partida em duas, entre dois instantes. Vem só das contas do mar: também se sabe de antes de haver medidas. */
export function parted(t: Hello['tide'], from: number, to: number): [from: number, to: number][] {
  if (!t || t.split === null) return [];
  const all: [number, number][] = [], cycle = t.period * YEAR; let up = -1, down = -1;
  // Num ciclo o mar sobe e desce uma só vez: basta procurar os dois degraus no primeiro.
  for (let s = 0; s < cycle; s += SEASON) if (seaAt(t, s) >= t.split) { if (up < 0) up = s; down = s + SEASON; }
  if (up < 0) return [];
  for (let c = Math.floor(from / cycle) * cycle; c + up < to; c += cycle) { const a = Math.max(from, c + up), b = Math.min(to, c + down); if (a < b) all.push([a, b]); }
  return all;
}
/** Calor de um sítio, de −1 a 1, e a que distância do equador faz um certo calor. As mesmas contas que o motor faz em server/src/engine/eras.ts. */
export function heatAt(x: number, y: number, w: number, h: number, drift: number, equator?: number | null): number {
  const place = equator ? 1 - 2 * Math.min(1, Math.abs(y / h * 2 - 1) / equator) : x / w * 2 - 1;
  return drift ? Math.max(-1, Math.min(1, place + drift)) : place;
}
/** O que a altura tira ao calor, onde os cimos são frios: a mesma conta do servidor. */
export const thinner = (elevation: number): number => elevation > 0.6 ? (elevation - 0.6) * 2.5 : 0;
export function bandAt(heat: number, drift: number, equator: number): number {
  const v = equator * (1 + drift - heat) / 2; return v <= 0 ? 0 : v > equator ? 1 : v;
}
