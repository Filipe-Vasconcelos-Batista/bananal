/** Os sítios de um mundo a que a televisão pode ir de propósito: as ilhas, e os vulcões, mesmo os que estão a dormir. */
import type { Vents } from './craters.ts';
import type { Fire } from './volcano.ts';
import { column, gap, globe, wrap } from './round.ts';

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

/** O sítio com mais pontos à volta, e quantos são: vê-se por quadrados de lado `r`, cada um com os oito vizinhos, e o centro é a média deles. */
export function crowd(points: readonly (readonly [number, number])[], r: number): { x: number; y: number; n: number } | null {
  const boxes = new Map<string, [n: number, x: number, y: number]>(); for (const [x, y] of points) { const k = `${Math.floor(x / r)},${Math.floor(y / r)}`, b = boxes.get(k) ?? [0, 0, 0]; b[0]++; b[1] += x; b[2] += y; boxes.set(k, b); }
  let top: { x: number; y: number; n: number } | null = null; const across = Math.ceil(globe.w / r);
  for (const k of boxes.keys()) { const [i, j] = k.split(',').map(Number) as [number, number]; let n = 0, x = 0, y = 0; for (let v = j - 1; v <= j + 1; v++) for (let u = i - 1; u <= i + 1; u++) { const c = globe.w ? column(u, across) : u, b = boxes.get(`${c},${v}`); if (b) { n += b[0]; x += b[1] + b[0] * Math.sign(u - c) * globe.w; y += b[2]; } } if (!top || n > top.n) top = { x: wrap(x / n), y: y / n, n }; }
  return top;
}
/** Quantos têm de estar juntos para valer a pena ir lá. */
export const WORTH = 12;
/** O que a vida fez no mar: a maior floresta com as raízes na água, o maior recife e a maior floresta afogada, onde os houver. */
export function madeByLife(groves: readonly (readonly [number, number])[], reefs: readonly (readonly [number, number])[], trunks: readonly (readonly [number, number])[]): Site[] {
  return ([['m', 'A maior floresta do mar', groves, 'Estas árvores têm as raízes dentro de água. Mais de metade das que nascem assim vieram na barriga de quem comeu a fruta de outra.', (n) => `${n} árvores juntas`],
    ['r', 'O maior recife', reefs, 'Fizeram esta pedra os bichos que se prendem ao fundo. Cada um deixou a sua concha, uns por cima dos outros.', (n) => `${n} quadrados de pedra`],
    ['t', 'A maior floresta afogada', trunks, 'Aqui houve terra com árvores, e o mar tapou-a. Os troncos ainda estão no fundo, e entre eles escondem-se os mais pequenos.', (n) => `${n} sítios com troncos`]] as [string, string, readonly (readonly [number, number])[], string, (n: number) => string][])
    .flatMap(([k, name, points, text, note]) => { const c = crowd(points, 300); return c && c.n >= WORTH ? [{ k, name, note: note(c.n), text, x: c.x, y: c.y, span: 420 }] : []; });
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
      const old = this.all.find((e) => e.kind === g.kind && (Math.hypot(gap(e.x - g.x), e.y - g.y) < APART && now - e.last < LINGERS));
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
