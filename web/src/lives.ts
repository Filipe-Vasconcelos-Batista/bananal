/** O mapa das vidas: em que lugar do mapa cai cada bicho, onde se põe o ponto dele e o que se diz por cima. Não desenha nada. */
import type { Critter } from './net';

/** Os quatro meios, pela ordem em que se desenham, de cima para baixo. */
export const AIR = 0, LAND = 1, TOP = 2, DEEP = 3;
/**
 * Onde se corta. São os genes que contam, e não o sítio em que o bicho está neste instante, porque quem voa também pousa.
 * No ar: quem tem asas que cheguem para levantar o seu corpo, a mesma conta de `liftOf` em server/src/engine/wings.ts.
 * No mar fundo: quem nada bem e tem o gene do mergulho a partir de 0,3, que dá para passar em baixo um quinto do tempo.
 * À tona: os outros que nadam bem, acima de 0,6, como em todo o jogo. Em terra: o resto.
 * A dieta e o tamanho cortam-se em três, como os modos de vida do painel Números.
 */
export const CUTS = { lift: 1, takeoff: 0.7, dive: 0.3, swim: 0.6, diet: [0.35, 0.6], size: [1 / 3, 2 / 3] } as const;
/** Com menos do que isto, um lugar pode ser só gente de passagem. */
export const FEW = 12;

export interface Band { id: number; title: string; who: string; /** como se diz no meio de uma frase */ at: string }
export const BANDS: Band[] = [
  { id: AIR, title: 'No ar', who: 'têm asas que os levantam', at: 'no ar' }, { id: LAND, title: 'Em terra', who: 'todos os outros', at: 'em terra' },
  { id: TOP, title: 'À tona', who: 'nadam bem', at: 'à tona' }, { id: DEEP, title: 'No mar fundo', who: 'mergulham', at: 'no mar fundo' },
];
export const DIETS = ['fruta e plantas', 'de tudo', 'carne'], SIZES = ['pequenos', 'médios', 'grandes'];

/** Só os meios em que esta ilha deixa viver. */
export const bandsOf = (h: { wings?: boolean; deep?: boolean } | null): Band[] => BANDS.filter((b) => (b.id !== AIR || h?.wings) && (b.id !== DEEP || h?.deep));
type Body = Pick<Critter, 'r' | 'diet' | 'aqua' | 'wings' | 'dive'>;
/** O tamanho não vem no fotograma, mas o raio sim: vai de 4 a 14. */
export const sizeOf = (c: Pick<Critter, 'r'>): number => Math.max(0, Math.min(1, (c.r - 4) / 10));
export const bandOf = (c: Body): number => (c.wings ?? 0) * 9 / c.r / CUTS.takeoff >= CUTS.lift ? AIR : c.aqua > CUTS.swim ? (c.dive ?? 0) >= CUTS.dive ? DEEP : TOP : LAND;
const third = (v: number, [a, b]: readonly [number, number]) => v > b ? 2 : v > a ? 1 : 0;
/** Um dos nove lugares de cada meio: dieta em três, tamanho em três. */
export const placeOf = (c: Body): number => third(c.diet, CUTS.diet) * 3 + third(sizeOf(c), CUTS.size);

/** Quantos vivem em cada lugar de cada meio. */
export function census(all: Iterable<Body>, bands: Band[]): Map<number, number[]> {
  const out = new Map(bands.map((b) => [b.id, new Array<number>(9).fill(0)]));
  for (const c of all) { const n = out.get(bandOf(c)); if (n) n[placeOf(c)]!++; }
  return out;
}

/** A frase por cima do mapa: quantos lugares têm gente, qual é o mais cheio e onde não há ninguém. */
export function tell(n: Map<number, number[]>): string {
  const bands = BANDS.filter((b) => n.has(b.id)), all = bands.flatMap((b) => n.get(b.id)!.map((k, i) => ({ b, i, k })));
  const lived = all.filter((p) => p.k), firm = all.filter((p) => p.k >= FEW).length, best = [...all].sort((a, b) => b.k - a.k)[0];
  if (!best?.k) return 'Agora não vive cá ninguém.';
  const eats = (d: number) => `a comer ${DIETS[d]}`, people = (k: number) => k === 1 ? '1 bicho' : `${k} bichos`;
  // Primeiro o que está vazio por inteiro, depois o que falta aos pedaços.
  const none: string[] = [], parts: string[] = [], bits: string[] = [];
  for (const b of bands) {
    const v = n.get(b.id)!; if (!v.some(Boolean)) { none.push(`ninguém ${b.at}`); continue; }
    for (let d = 0; d < 3; d++) { const row = v.slice(d * 3, d * 3 + 3); if (!row.some(Boolean)) parts.push(`ninguém ${eats(d)} ${b.at}`); else row.forEach((k, s) => { if (!k) bits.push(`${SIZES[s]} ${eats(d)} ${b.at}`); }); }
  }
  const holes = [...none, ...parts, ...bits], some = holes.slice(0, 2);
  return `Dos ${all.length} lugares deste mapa, ${lived.length === all.length ? 'todos têm' : lived.length === 1 ? 'só um tem' : `${lived.length} têm`} habitantes, ${firm === lived.length ? 'e nenhum tem menos de doze' : firm === 0 ? 'mas nenhum chega aos doze' : firm === 1 ? 'mas só um tem doze ou mais' : `mas só ${firm} têm doze ou mais`}. `
    + `O mais cheio é o dos ${SIZES[best.i % 3]} que comem ${DIETS[Math.floor(best.i / 3)]} ${best.b.at}, com ${people(best.k)}.`
    + (some.length ? ` ${holes.length > some.length ? 'Por exemplo, não' : 'Não'} há ${some.join(', nem ')}.` : '');
}

export interface Dot { x: number; y: number }
export interface Box { x: number; y: number; w: number; h: number }
/** O retângulo de um lugar dentro de um painel com esta largura e esta altura. Os maiores ficam em cima. */
export function boxOf(place: number, w: number, h: number): Box {
  const d = [0, ...CUTS.diet, 1], s = [0, ...CUTS.size, 1], i = Math.floor(place / 3), j = place % 3;
  return { x: d[i]! * w, y: (1 - s[j + 1]!) * h, w: (d[i + 1]! - d[i]!) * w, h: (s[j + 1]! - s[j]!) * h };
}
/** O maior ponto com que ninguém transborda do seu lugar: no mais cheio, os pontos tapam no máximo metade do chão. */
export function dotSize(n: Map<number, number[]>, w: number, h: number): number {
  let d = 7; for (const v of n.values()) v.forEach((k, i) => { const b = boxOf(i, w, h); if (k) d = Math.min(d, Math.sqrt(b.w * b.h * 0.5 / k)); });
  return Math.max(2, Math.floor(d * 2) / 2);
}
const TURN = Math.PI * (3 - Math.sqrt(5));
/**
 * Põe um ponto por bicho, com `d` de diâmetro. Muitos são quase iguais e cairiam uns em cima dos outros: cada um procura, em espiral,
 * o sítio livre mais perto do seu, sem sair do lugar a que pertence. Assim uma multidão ocupa mesmo mais chão. Quem já lá estava não se mexe.
 */
export function scatter(all: readonly (Body & { id: number })[], w: number, h: number, d: number, old?: ReadonlyMap<number, Dot>): Map<number, Dot> {
  const out = new Map<number, Dot>(), n = Math.ceil(w / d) + 3, grid = new Map<number, Dot[]>(), at = (x: number, y: number) => (Math.floor(y / d) + 1) * n + Math.floor(x / d) + 1;
  const put = (id: number, p: Dot) => { out.set(id, p); const k = at(p.x, p.y), l = grid.get(k); if (l) l.push(p); else grid.set(k, [p]); };
  const free = (x: number, y: number) => { const k = at(x, y); for (let j = -n; j <= n; j += n) for (let i = -1; i < 2; i++) { const l = grid.get(k + j + i); if (l) for (const o of l) if ((o.x - x) ** 2 + (o.y - y) ** 2 < d * d * 0.98) return false; } return true; };
  // Os sítios de partida arredondam-se a meio ponto: quem parte do mesmo sítio continua a espiral onde o anterior a deixou, porque para trás está tudo cheio.
  const gone = new Map<string, number>(), snap = (v: number) => Math.round(v / d * 2) * d / 2;
  for (const c of all) { const p = old?.get(c.id); if (p) put(c.id, p); }
  for (const c of all) {
    if (out.has(c.id)) continue;
    const b = boxOf(placeOf(c), w, h), m = d / 2 + 1, inside = (v: number, a: number, len: number) => Math.max(a + m, Math.min(a + len - m, v));
    const x = inside(snap(c.diet * w), b.x, b.w), y = inside(snap((1 - sizeOf(c)) * h), b.y, b.h), from = `${x} ${y}`; let p = { x, y };
    for (let k = gone.get(from) ?? 0; k < 6000; k++) { const r = d * 0.45 * Math.sqrt(k), X = x + Math.cos(k * TURN) * r, Y = y + Math.sin(k * TURN) * r; if (X < b.x + m || X > b.x + b.w - m || Y < b.y + m || Y > b.y + b.h - m || !free(X, Y)) continue; p = { x: X, y: Y }; gone.set(from, k + 1); break; }
    put(c.id, p);
  }
  return out;
}

export interface Tag { id: number; name: string; /** canto de cima, à esquerda */ x: number; y: number; w: number; /** o meio da sua gente */ to: Dot }
export const TAG_H = 18;
/** Escreve os nomes das maiores espécies perto da sua gente: tapam poucos pontos, nunca se tapam uns aos outros nem tapam um «ninguém», e só entram num lugar vazio se não couberem noutro lado. */
export function tags(groups: { id: number; name: string; dots: Dot[] }[], every: readonly Dot[], empty: readonly Box[], w: number, h: number, old: readonly Tag[] = []): Tag[] {
  const out: Tag[] = [], hits = (x: number, y: number, W: number, b: Box) => x < b.x + b.w && x + W > b.x && y < b.y + b.h && y + TAG_H > b.y;
  for (const g of groups) {
    // O bicho do meio, e não a média: uma espécie partida em duas teria o nome onde não há ninguém.
    const mean = { x: g.dots.reduce((s, p) => s + p.x, 0) / g.dots.length, y: g.dots.reduce((s, p) => s + p.y, 0) / g.dots.length };
    const far = (p: Dot) => (p.x - mean.x) ** 2 + (p.y - mean.y) ** 2, to = g.dots.reduce((a, p) => far(p) < far(a) ? p : a), W = Math.ceil(g.name.length * 6.7) + 20, was = old.find((t) => t.id === g.id);
    let best: Tag | null = null, least = Infinity;
    const test = (x: number, y: number, bonus: number) => {
      if (x < 2 || y < 2 || x + W > w - 2 || y + TAG_H > h - 2 || out.some((t) => hits(x, y, W, { x: t.x - 4, y: t.y - 2, w: t.w + 8, h: TAG_H + 4 })) || empty.some((b) => hits(x, y, W, { x: b.x + b.w / 2 - 30, y: b.y + b.h / 2 - 9, w: 60, h: 18 }))) return;
      let cost = bonus + Math.hypot(Math.max(x - to.x, 0, to.x - x - W), Math.max(y - to.y, 0, to.y - y - TAG_H)) * 0.7; if (cost >= least) return;
      for (const b of empty) if (hits(x, y, W, b)) cost += 40; for (const p of every) if (p.x > x - 2 && p.x < x + W + 2 && p.y > y - 1 && p.y < y + TAG_H + 1) cost += 0.7;
      if (cost < least) { least = cost; best = { id: g.id, name: g.name, x, y, w: W, to }; }
    };
    if (was) test(was.x, was.y, -8);
    for (let y = 2; y + TAG_H <= h - 2; y += 7) for (let x = 2; x + W <= w - 2; x += 12) test(x, y, 0);
    if (best) out.push(best);
  }
  return out;
}
