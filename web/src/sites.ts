/** Os sítios de um mundo a que a televisão pode ir de propósito: as ilhas, e os vulcões, mesmo os que estão a dormir. */
import type { Vents } from './craters.ts';
import type { Fire } from './volcano.ts';

export interface Site { k: string; name: string; note: string; text: string; x: number; y: number; /** raio a mostrar, em unidades do mapa */ span: number; fire?: true; /** acaba sozinho: a câmara fica até lá, e não até se pedir outra coisa */ passing?: true }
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
/** O mundo inteiro, de uma ponta à outra. */
export const FAR = 'longe';
export const afar = (w: number, h: number): Site => ({ k: FAR, name: 'O mundo inteiro', note: '', text: '', x: w / 2, y: h / 2, span: h / 2 });
export function sitesOf(isles: readonly { name: string; x: number; y: number }[] | null | undefined, old: Fire | null, vents: Vents | null): Site[] {
  const fires: Site[] = [...(old?.name ? [{ ...old, k: 'v', label: old.name, dry: true, dead: -1 }] : []), ...[...vents?.all ?? []].map((v) => ({ ...v, k: `v${v.id}` }))]
    .sort((a, b) => +b.on - +a.on || +(a.dead >= 0) - +(b.dead >= 0)).slice(0, 12)
    .map((v) => { const [note, text] = mood(v); return { k: v.k, name: v.label, note, text, x: v.x, y: v.y, span: Math.max(170, v.reach * 2.2), fire: true as const }; });
  return [...fires, ...(isles ?? []).slice(0, 20).map((p, i) => ({ k: `i${i}`, name: p.name, note: 'ilha', text: '', x: p.x, y: p.y, span: 420 }))];
}

/** Coisas que se veem e acabam. O botão existe enquanto elas durarem, e mais uns segundos: um fogo pode baixar e pegar outra vez, e uma caçada muda de mãos. */
export interface Going { kind: 'fogo' | 'vulcão' | 'terramoto' | 'caçada'; x: number; y: number; span: number; name: string; text: string }
export const LINGERS = 5000;
const APART = 700;
interface Event extends Going { k: string; since: number; last: number }
export class Happenings {
  private all: Event[] = []; private n = 0;
  /** Junta o que se vê agora ao que já se sabia. Diz se apareceu ou desapareceu alguma coisa. */
  feed(seen: readonly Going[], now: number): boolean {
    let fresh = false; const had = this.all.length; this.all = this.all.filter((e) => now - e.last < LINGERS);
    let moved = this.all.length !== had;
    for (const g of seen) {
      const old = this.all.find((e) => e.kind === g.kind && (Math.hypot(e.x - g.x, e.y - g.y) < APART && now - e.last < LINGERS));
      if (old) Object.assign(old, g, { last: now }); else { this.all.push({ ...g, k: `a${++this.n % 100_000}`, since: now, last: now }); fresh = true; }
    }
    // De cada coisa chegam as duas últimas.
    for (const kind of new Set(this.all.map((e) => e.kind))) { const l = this.all.filter((e) => e.kind === kind); if (l.length > 2) { const drop = l.sort((a, b) => a.last - b.last || a.since - b.since)[0]!; this.all = this.all.filter((e) => e !== drop); moved = true; } }
    return fresh || moved;
  }
  list(now: number): Site[] {
    return this.all.filter((e) => now - e.last < LINGERS).sort((a, b) => b.since - a.since).slice(0, 6).map((e) => ({ k: e.k, name: e.name, note: '', text: e.text, x: e.x, y: e.y, span: e.span, passing: true as const, ...(e.kind === 'vulcão' && { fire: true as const }) }));
  }
}
