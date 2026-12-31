/**
 * A passagem de ano. Nos últimos dez segundos de dezembro, no relógio de quem está a ver, a página conta para trás, e à meia-noite há fogo de artifício durante um quarto de hora.
 * É só da página: nos mundos ninguém vê nem ouve nada, e não há lá nenhum bicho que mude por isso. Com `?passagem` no endereço vê-se quando se quiser, para experimentar.
 */
export const COUNT = 10, WISH = 12, LASTS = 900;
/** De quantos em quantos segundos volta o voto, para quem só abrir a página depois da meia-noite. */
export const AGAIN = 60;
/** Quantos segundos passam da meia-noite do ano novo mais próximo; negativo antes dela. */
export function sinceMidnight(now: Date): number {
  const y = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear(); return (now.getTime() - new Date(y, 0, 1).getTime()) / 1000;
}
/** O que se vê a tantos segundos da meia-noite: o número da contagem, o voto, só o fogo, ou nada. */
export function scene(s: number): { count: number } | 'voto' | 'fogo' | null { return s < -COUNT || s >= LASTS ? null : s < 0 ? { count: Math.ceil(-s) } : s % AGAIN < WISH ? 'voto' : 'fogo'; }
export interface Spark { x: number; y: number; vx: number; vy: number; age: number; life: number; colour: string }
export const COLOURS = ['#ffd84d', '#fffdf5', '#ff8a5c', '#8fd3ff'] as const;
/** Um rebentar: faíscas para todos os lados, com a mesma força a menos de um terço. */
export function burst(x: number, y: number, size: number, rnd: () => number): Spark[] {
  const n = 44, colour = COLOURS[Math.floor(rnd() * COLOURS.length)]!; return Array.from({ length: n }, (_, i) => { const a = (i + rnd()) / n * Math.PI * 2, v = size * (0.7 + 0.3 * rnd()); return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 1.3 + 0.7 * rnd(), colour }; });
}
/** Passam `dt` segundos: o ar trava, o peso puxa, e as que acabaram saem. */
export function fly(all: Spark[], dt: number): Spark[] {
  const drag = Math.exp(-1.6 * dt); for (const s of all) { s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= drag; s.vy = s.vy * drag + 60 * dt; } return all.filter((s) => s.age < s.life);
}
