/** O mapa das vidas: em que lugar do mapa cai cada bicho, onde se põe o ponto dele, o que se diz por cima e como era nos anos que passaram. Não desenha nada. */
/** Os quatro meios, pela ordem em que se desenham, de cima para baixo. */
export const AIR = 0, LAND = 1, TOP = 2, DEEP = 3;
/**
 * Onde se corta. São os genes que contam, e não o sítio em que o bicho está neste instante, porque quem voa também pousa.
 * No ar: quem tem asas que cheguem para levantar o seu corpo, a mesma conta de `liftOf` em server/src/engine/wings.ts.
 * No mar fundo: quem nada bem e tem o gene do mergulho a partir de 0,3, que dá para passar em baixo um quinto do tempo.
 * À tona: os outros que nadam bem, acima de 0,6, como em todo o jogo. Em terra: o resto.
 * A dieta e o tamanho cortam-se em três, como os modos de vida do painel Números. O servidor corta pelos mesmos sítios (server/src/census.ts).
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
interface Body { r: number; diet: number; aqua: number; wings?: number; dive?: number; /** onde se nasce pequeno, a parte do comprimento de adulto que já tem */ stage?: number }
/** O raio que tem ou terá em adulto. */
const full = (c: { r: number; stage?: number }): number => c.r / (c.stage || 1);
/** O tamanho não vem no fotograma, mas o raio sim: vai de 4 a 14 em adulto, e um gigante conta como o maior. Quem ainda cresce conta com o corpo que terá. */
export const sizeOf = (c: { r: number; stage?: number }): number => Math.max(0, Math.min(1, (full(c) - 4) / 10));
export const bandOf = (c: Body): number => (c.wings ?? 0) * 9 / full(c) / CUTS.takeoff >= CUTS.lift ? AIR : c.aqua > CUTS.swim ? (c.dive ?? 0) >= CUTS.dive ? DEEP : TOP : LAND;
const third = (v: number, [a, b]: readonly [number, number]) => v > b ? 2 : v > a ? 1 : 0;
/** Um dos nove lugares de cada meio: dieta em três, tamanho em três. */
export const placeOf = (c: Body): number => third(c.diet, CUTS.diet) * 3 + third(sizeOf(c), CUTS.size);

/** Quantos vivem em cada lugar de cada meio. */
export function census(all: Iterable<Body>, bands: Band[]): Map<number, number[]> {
  const out = new Map(bands.map((b) => [b.id, new Array<number>(9).fill(0)]));
  for (const c of all) { const n = out.get(bandOf(c)); if (n) n[placeOf(c)]!++; }
  return out;
}

/** A frase por cima do mapa: quantos lugares têm gente, qual é o mais cheio e onde não há ninguém. Com um ano, fala do que já passou. */
export function tell(n: Map<number, number[]>, year?: number): string {
  const past = year !== undefined, had = past ? 'tinham' : 'têm', one = past ? 'tinha' : 'tem', are = past ? 'havia' : 'há';
  const bands = BANDS.filter((b) => n.has(b.id)), all = bands.flatMap((b) => n.get(b.id)!.map((k, i) => ({ b, i, k })));
  const lived = all.filter((p) => p.k), firm = all.filter((p) => p.k >= FEW).length, best = [...all].sort((a, b) => b.k - a.k)[0];
  if (!best?.k) return past ? `No ano ${year} não vivia cá ninguém.` : 'Agora não vive cá ninguém.';
  const eats = (d: number) => `a comer ${DIETS[d]}`, people = (k: number) => k === 1 ? '1 bicho' : `${k} bichos`;
  // Primeiro o que está vazio por inteiro, depois o que falta aos pedaços.
  const none: string[] = [], parts: string[] = [], bits: string[] = [];
  for (const b of bands) {
    const v = n.get(b.id)!; if (!v.some(Boolean)) { none.push(`ninguém ${b.at}`); continue; }
    for (let d = 0; d < 3; d++) { const row = v.slice(d * 3, d * 3 + 3); if (!row.some(Boolean)) parts.push(`ninguém ${eats(d)} ${b.at}`); else row.forEach((k, s) => { if (!k) bits.push(`${SIZES[s]} ${eats(d)} ${b.at}`); }); }
  }
  const holes = [...none, ...parts, ...bits], some = holes.slice(0, 2);
  return `${past ? `No ano ${year}, dos` : 'Dos'} ${all.length} lugares deste mapa, ${lived.length === all.length ? `todos ${had}` : lived.length === 1 ? `só um ${one}` : `${lived.length} ${had}`} habitantes, ${firm === lived.length ? `e nenhum ${one} menos de doze` : firm === 0 ? `mas nenhum ${past ? 'chegava' : 'chega'} aos doze` : firm === 1 ? `mas só um ${one} doze ou mais` : `mas só ${firm} ${had} doze ou mais`}. `
    + `O mais cheio ${past ? 'era' : 'é'} o dos ${SIZES[best.i % 3]} que ${past ? 'comiam' : 'comem'} ${DIETS[Math.floor(best.i / 3)]} ${best.b.at}, com ${people(best.k)}.`
    + (some.length ? ` ${holes.length > some.length ? 'Por exemplo, não' : 'Não'} ${are} ${some.join(', nem ')}.` : '');
}

/** A mesma coisa em poucas palavras, para se ler enquanto os anos passam. */
export function glance(n: Map<number, number[]>, year: number): string {
  const all = [...n.values()].flat(); return `Ano ${year}: ${all.filter(Boolean).length} dos ${all.length} lugares com habitantes, ${all.filter((k) => k >= FEW).length} com doze ou mais.`;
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

export interface Tag { id: number; name: string; /** canto de cima, à esquerda */ x: number; y: number; w: number; /** o meio da sua gente */ to: Dot; /** nos anos que passaram, de que lado do círculo está */ side?: number }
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

/** O que o servidor guardou uma vez por ano: quantos em cada um dos 36 lugares, e cada espécie com nome: [espécie, quantos, dieta e tamanho médios em centésimos, meio]. */
export type Kin = [id: number, count: number, diet: number, size: number, medium: number];
export interface Memory { ticks: number[]; places: number[][]; kin: Kin[][]; species: { id: number; name: string; hue: number }[] }
/** Os 36 lugares de um ano, arrumados como os de hoje. */
export const placesIn = (all: readonly number[], bands: Band[]): Map<number, number[]> => new Map(bands.map((b) => [b.id, all.slice(b.id * 9, b.id * 9 + 9)]));
/** Os bichos de agora contados como o servidor conta os de cada ano, para o último passo do filme chegar mesmo a hoje. */
export function kinOf(all: Iterable<Body & { species: number }>, named: (id: number) => boolean): Kin[] {
  const of = new Map<number, { n: number; diet: number; size: number; media: number[] }>();
  for (const c of all) { if (!named(c.species)) continue; let k = of.get(c.species); if (!k) of.set(c.species, k = { n: 0, diet: 0, size: 0, media: [0, 0, 0, 0] }); k.n++; k.diet += c.diet; k.size += sizeOf(c); k.media[bandOf(c)]!++; }
  return [...of].map(([id, k]): Kin => [id, k.n, k.diet / k.n * 100, k.size / k.n * 100, k.media.indexOf(Math.max(...k.media))]);
}

export interface Circle { id: number; band: number; n: number; diet: number; size: number; /** 1 se lá está, menos se vai a entrar ou a sair */ alpha: number }
/** As espécies num instante entre dois anos. Quem está nos dois desliza e cresce ou encolhe; quem falta num, ou mudou de meio, aparece e apaga-se devagar. */
export function between(a: readonly Kin[], b: readonly Kin[], f: number): Circle[] {
  const next = new Map(b.map((k) => [k[0], k])), out: Circle[] = [], mix = (x: number, y: number) => x + (y - x) * f;
  const put = (k: Kin, alpha: number) => { if (alpha > 0) out.push({ id: k[0], band: k[4], n: k[1], diet: k[2] / 100, size: k[3] / 100, alpha }); };
  for (const k of a) {
    const o = next.get(k[0]); if (!o || o[4] !== k[4]) { put(k, 1 - f); continue; }
    out.push({ id: k[0], band: k[4], n: mix(k[1], o[1]), diet: mix(k[2], o[2]) / 100, size: mix(k[3], o[3]) / 100, alpha: 1 }); next.delete(k[0]);
  }
  for (const k of next.values()) put(k, f);
  return out;
}
/** O raio de um círculo de um só bicho. A área é que diz quantos são, e a escala é a mesma em todos os anos: o maior de sempre não passa da altura de um lugar. */
export const unit = (most: number, w: number, h: number): number => Math.min(h / 3, w / 5) / Math.sqrt(Math.max(FEW * 4, most));
export interface Disc extends Circle { x: number; y: number; r: number }
/** Cada espécie no meio da sua gente, sem sair do painel. Os maiores vêm primeiro, para os pequenos se verem por cima. */
export function discs(all: readonly Circle[], w: number, h: number, u: number): Disc[] {
  return all.map((c) => { const r = Math.max(2.5, u * Math.sqrt(c.n)), m = r + 1; return { ...c, r, x: Math.max(m, Math.min(w - m, c.diet * w)), y: Math.max(m, Math.min(h - m, (1 - c.size) * h)) }; }).sort((a, b) => b.r - a.r || a.id - b.id);
}
/** O que está escrito no chão de cada lugar: «ninguém» ao meio, ou quantos havia, no canto de cima. */
export const written = (n: readonly number[], w: number, h: number): Box[] => n.map((k, i) => { const b = boxOf(i, w, h); return k ? { x: b.x + b.w - 30, y: b.y, w: 30, h: 16 } : { x: b.x + b.w / 2 - 28, y: b.y + b.h / 2 - 8, w: 56, h: 16 }; });
/** O nome vai agarrado ao seu círculo: por baixo, por cima, de um lado, do outro ou ao meio, onde tapar menos círculos e menos do que está escrito no chão, e não muda de sítio por pouco. Quem não cabe, ou só cabia em cima de muita coisa, fica sem nome; a primeira tem-no sempre. */
export function captions(all: readonly (Disc & { name: string })[], every: readonly Disc[], w: number, h: number, ground: readonly Box[], old: readonly Tag[] = []): Tag[] {
  const out: Tag[] = [];
  for (const c of all) {
    const W = Math.ceil(c.name.length * 6.7) + 20, along = Math.max(2, Math.min(w - W - 2, c.x - W / 2)), mid = c.y - TAG_H / 2, was = old.find((t) => t.id === c.id)?.side;
    const at: Dot[] = [{ x: along, y: c.y + c.r + 1 }, { x: along, y: c.y - c.r - TAG_H - 1 }, { x: c.x + c.r + 3, y: mid }, { x: c.x - c.r - W - 3, y: mid }, { x: along, y: mid }];
    const over = ({ x, y }: Dot, b: Box, m: number) => x < b.x + b.w + m && x + W + m > b.x && y < b.y + b.h + m / 2 && y + TAG_H + m / 2 > b.y;
    const fits = [0, 1, 2, 3, 4].filter((s) => { const p = at[s]!; return p.x >= 2 && p.x + W <= w - 2 && p.y >= 2 && p.y + TAG_H <= h - 2 && !out.some((t) => over(p, { ...t, h: TAG_H }, 4)); });
    const cost = (s: number) => { const p = at[s]!; return ground.filter((b) => over(p, b, 0)).length * 1.5 + every.filter((o) => o.id !== c.id && over(p, { x: o.x - o.r, y: o.y - o.r, w: o.r * 2, h: o.r * 2 }, 0)).length + (s === 4 ? 0.8 : s * 0.1) - (s === was ? 1.2 : 0); };
    const side = fits.length ? fits.reduce((a, b) => cost(b) < cost(a) ? b : a) : -1; if (side >= 0 && (!out.length || cost(side) < 2.5)) out.push({ id: c.id, name: c.name, ...at[side]!, w: W, to: { x: c.x, y: c.y }, side });
  }
  return out;
}
