/** A ordem da ilha ao lado da ordem da Terra (ver server/src/progress.ts). */
export interface Step { key: string; name: string; ago: number; earth: string; state: 'feito' | 'dado' | 'falta'; tick: number | null; note: string }
/** Pela ordem em que aconteceram cá; o que falta fica no fim, pela ordem da Terra. */
export const ours = (steps: readonly Step[]): Step[] => [...steps.filter((s) => s.tick !== null).sort((a, b) => a.tick! - b.tick!), ...steps.filter((s) => s.tick === null)];
/** Os pares que a ilha fez sozinha e pela ordem contrária à da Terra: primeiro o que cá veio antes. */
export function swaps(steps: readonly Step[]): [Step, Step][] {
  const own = steps.filter((s) => s.state === 'feito'), out: [Step, Step][] = [];
  own.forEach((a, i) => own.slice(i + 1).forEach((b) => { if (b.tick! < a.tick!) out.push([b, a]); })); return out;
}
/** O ano da ilha, a contar do primeiro. */
export const yearText = (s: Step, year: number) => s.state === 'falta' ? 'ainda não' : s.tick ? `ano ${Math.floor(s.tick / year) + 1}` : 'desde o início';
