import type { Critter } from './net';

/** As três maneiras de morder, a cor de cada uma no mapa e nas legendas, e o que se diz de quem a usa. */
export const ATTACKS = [['agarrar', '#f08a1d', 'agarra'], ['apertar', '#1f7fe0', 'aperta'], ['veneno', '#8b2fd0', 'usa veneno']] as const;
/** Quem não caça. */
export const PEACEFUL = '#f4efe0';
export const VIOLET = ATTACKS[2][1];
/** Os cinco genes, repartidos como no servidor: a boca soma sempre 1, e o corpo no máximo 1. */
export function parts(k: readonly number[]): { mouth: [number, number, number]; body: [number, number, number] } {
  const [a = 0, v = 0, s = 0, l = 0, d = 0] = k, m = Math.max(1, a + v), b = Math.max(1, s + l + d);
  return { mouth: [Math.max(0, 1 - a - v), a / m, v / m], body: [s / b, l / b, d / b] };
}
/** O ataque a que dá mais. Entre iguais, o mais antigo. */
export const mainOf = (mouth: readonly number[]): 0 | 1 | 2 => mouth.indexOf(Math.max(...mouth)) as 0 | 1 | 2;
export const attackColor = (c: Pick<Critter, 'diet' | 'kit'>): string => c.diet > 0.45 && c.kit ? ATTACKS[mainOf(parts(c.kit).mouth)][1] : PEACEFUL;

const pct = (v: number) => `${Math.round(v * 100)}%`, list = (v: string[]) => v.length > 1 ? `${v.slice(0, -1).join(', ')} e ${v.at(-1)}` : v[0]!;
export interface Attacks { genes: number[]; mouth: number[]; lets: number[]; upkeep: number; poisoned: number; held: number }
/** Como morde e a que resiste, em palavras. */
export function fights(a: Attacks): string {
  const how = a.mouth.map((v, i) => [v, ['a agarrar', 'a apertar', 'no veneno'][i]!] as const).filter(([v]) => v >= 0.02);
  const mouth = how.length === 1 ? `Morde só ${how[0]![1].replace('no veneno', 'com veneno')}.` : `Reparte a dentada: ${list(how.map(([v, t]) => `${pct(v)} ${t}`))}.`;
  const safe = a.lets.map((v, i) => [v, ['da dentada de quem agarra', 'da de quem aperta', 'do veneno'][i]!, ['A pele grossa', 'O corpo escorregadio', 'O antídoto'][i]!] as const).filter(([v]) => v < 0.98);
  const body = safe.length ? safe.map(([v, t, n]) => `${n} trava ${pct(1 - v)} ${t}.`).join(' ') : 'Não resiste a nenhum ataque.';
  const now = `${a.held > 0.2 ? ' Neste momento está preso por quem o aperta.' : ''}${a.poisoned > 0.02 ? ' Tem veneno no corpo.' : ''}`;
  return `${mouth} ${body}${a.upkeep > 0.005 ? ` Com isto gasta mais ${pct(a.upkeep)} parado.` : ''}${now}`;
}
