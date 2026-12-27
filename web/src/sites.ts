/** Os sítios de um mundo a que a televisão pode ir de propósito: as ilhas, e os vulcões, mesmo os que estão a dormir. */
import type { Vents } from './craters.ts';
import type { Fire } from './volcano.ts';

export interface Site { k: string; name: string; note: string; text: string; x: number; y: number; /** raio a mostrar, em unidades do mapa */ span: number; fire?: true }
/** O que o telemóvel recebe: só o que se lê numa lista. */
export type Spot = Pick<Site, 'k' | 'name' | 'note'>;
const years = (seasons: number): string => { const n = Math.round(seasons / 4); return n < 1 ? 'há menos de um ano' : n === 1 ? 'há um ano' : `há ${n} anos`; };

/** Como está um vulcão, em poucas palavras e numa frase. `quiet` são as estações desde que se calou, e `dead` os anos desde que se apagou, ou −1. */
export function mood(v: { on: boolean; quiet: number; dead?: number; dry?: boolean }): [note: string, text: string] {
  const under = v.dry === false ? ' Está debaixo de água, e de cima só se vê uma mancha.' : '';
  if (v.on) return ['acordado', `Está a deitar lava.${under}`];
  if ((v.dead ?? -1) >= 0) return ['apagado', `Apagou-se, e já não volta a acordar. A chuva vai gastando o monte.${under}`];
  return v.quiet < 0 ? ['a dormir', `Está a dormir.${under}`] : [`a dormir ${years(v.quiet)}`, `Está a dormir ${years(v.quiet)}. Um dia volta a acordar, ou apaga-se de vez.${under}`];
}
export function sitesOf(isles: readonly { name: string; x: number; y: number }[] | null | undefined, old: Fire | null, vents: Vents | null): Site[] {
  const fires: Site[] = [...(old?.name ? [{ ...old, k: 'v', label: old.name, dry: true, dead: -1 }] : []), ...[...vents?.all ?? []].map((v) => ({ ...v, k: `v${v.id}` }))]
    .sort((a, b) => +b.on - +a.on || +(a.dead >= 0) - +(b.dead >= 0)).slice(0, 12)
    .map((v) => { const [note, text] = mood(v); return { k: v.k, name: v.label, note, text, x: v.x, y: v.y, span: Math.max(170, v.reach * 2.2), fire: true as const }; });
  return [...fires, ...(isles ?? []).slice(0, 20).map((p, i) => ({ k: `i${i}`, name: p.name, note: 'ilha', text: '', x: p.x, y: p.y, span: 420 }))];
}
