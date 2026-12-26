/** O calor do corpo: como chega de cada bicho, e o que a ficha diz dele. */

/** Números por bicho, na ordem em que o servidor os manda. */
export const HEAT = 3;
/** A temperatura, de 0 (muito frio) a 1 (muito calor), com o ameno a meio, e o gene do pelo. */
export type Heat = [warm: number, fur: number];
export function readHeat(v: readonly number[]): Map<number, Heat> {
  const out = new Map<number, Heat>(); for (let i = 0; i + HEAT <= v.length; i += HEAT) out.set(v[i]!, [v[i + 1]! / 100, v[i + 2]! / 100]); return out;
}

export interface Feverish { /** a temperatura do corpo: entre −1 e 1 está bem */ temp: number; /** a de fora, onde está */ outside: number; /** para onde vai a do corpo, se ficar aqui parado */ to: number; fur: number }
/** Como está de calor, e o que lhe acontece se ficar onde está, numa frase. */
export function feels({ temp, to }: Feverish): string {
  const soon = to < -1 ? 'cold' : to > 1 ? 'hot' : 'fine';
  if (temp < -1) return `Está gelado e a perder saúde${soon === 'cold' ? ': se ficar aqui parado não aquece.' : ', mas aqui há de aquecer.'}`;
  if (temp > 1) return `Está com calor a mais e a perder saúde${soon === 'hot' ? ': se ficar aqui parado não arrefece.' : ', mas aqui há de arrefecer.'}`;
  if (soon !== 'fine') return `Ainda está bem de temperatura, mas se ficar aqui parado vai ter ${soon === 'cold' ? 'frio' : 'calor'} a mais.`;
  return temp < -0.5 ? 'Tem algum frio, mas aguenta-o.' : temp > 0.5 ? 'Tem algum calor, mas aguenta-o.' : 'Está bem de temperatura.';
}
