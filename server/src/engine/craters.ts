import { ASH } from './salts.ts';
import { DAY, SEA, SEASON, SIZE, TH, TW, YEAR } from './config.ts';
import { packRelief, seasonOf, unpackRelief } from './geography.ts';
import { pick, veins, type Vein } from './plates.ts';
import { Rng } from './rng.ts';
import { FLANK, HOLLOW, PIT, SLOPE, WIDEST } from './volcano.ts';
import type { World } from './world.ts';
import { acrossTiles, column } from './round.ts';

/**
 * Os vulcões que nascem, dormem e morrem. A crosta tem umas poucas linhas de fraqueza, que vêm da semente como o relevo, e é só ao longo delas que a rocha
 * derretida arranja saída. Debaixo de cada linha há um foco que se desloca devagar: abre uma boca, passa adiante, abre outra. Por isso os vulcões ficam em fila,
 * dos mais velhos para os mais novos, como no Havai. A linha não sabe o que é mar nem o que é terra, nem se lá vive alguém.
 *
 * Cada um tem a sua vida. Nasce com uma erupção, dorme anos ou gerações, volta a acordar, e um dia o fogo que o alimenta apaga-se. Quanto mais tempo esteve calado
 * mais força junta, e quase todas as erupções são pequenas: uma dez vezes maior acontece perto de dez vezes menos. Depois de morto fica o monte, ou o lago da cratera, e
 * a água leva-o devagar.
 *
 * A lava desce por onde o relevo desce. Queima o que apanha e faz rocha, que durante um ano não dá nada e depois é a melhor terra que há. A cinza cai para onde
 * sopra o vento: enquanto é grossa abafa o que cresce, e ao desfazer-se aduba. Nada disto escolhe quem mata.
 *
 * Se uma erupção for grande bastante, a cinza chega lá acima e tapa o sol do mundo inteiro. Cresce tudo menos, e arrefece. Primeiro falta a luz, depois vem o frio, e o
 * frio demora mais a passar.
 */
/** De quantos em quantos instantes a lava avança, e de quantos em quantos o relevo muda. Nunca calham com a geologia da estação, que se refaz ao abrir uma ilha guardada. */
export const BEAT = DAY / 8, PULSE = DAY / 2, OFF = BEAT / 2;
/** Anos entre um vulcão e o seguinte, em média, na ilha de sempre. Num mundo com o triplo da largura as linhas têm o triplo do comprimento. E os anos que demora o primeiro. */
export const BIRTHS = 60, FIRST = [2, 10] as const;
/** Anos que o fogo dura debaixo de um vulcão: pelo menos estes, e em média mais estes. */
export const AT_LEAST = 40, MORE = 120;
/** Anos de sono: o do meio, quanto variam (na escala dos logaritmos), o menos e o mais. */
export const DOZE = 18, VARIES = 1.1, SHORTEST = 1.5, LONGEST = 200;
/** A força de uma erupção sem sorte nenhuma ao fim de `LOADED` anos de sono, e como se torna rara conforme cresce. A maior possível é `MAXED`. */
export const PLAIN = 0.3, RARE = 0.9, LOADED = 20, MAXED = 60 * SIZE;
/** A força a partir da qual a cinza chega ao céu do mundo inteiro, e a que tapa dois terços do que há para tapar. Num mundo maior é preciso mais cinza para o mesmo. */
export const GREAT = 8 * SIZE, THICK = 11 * SIZE;
/** Dias que a cinza demora a espalhar-se, e os que demora a cair até ficar um terço. A partir de `CLEAR` já não se dá por ela. */
export const SPREADS = 2, FADES = 9, CLEAR = 0.04;
/** O que a cinza mais espessa tira ao que cresce, o que tira ao calor, e em estações o tempo que o frio demora a vir e a ir. */
export const DARK = 0.8, COLD = 0.9, COMES = 0.8, GOES = 5;
/** Casas entre um vulcão e o seguinte da mesma linha, e o mais perto que dois vivos podem estar. */
export const STRIDE = [6, 16] as const, APART = 7;
/** Casas entre a beira da ilha do vulcão antigo (volcano.ts), onde o há, e uma boca nova: debaixo dele o fogo já tem por onde sair. */
export const ASIDE = 10;
/** Quanto do cone o fundo ainda segura, e anos que o de um morto demora a baixar para um terço (os mais largos demoram mais, na medida do raio). Abaixo de `FLAT` já não se distingue. */
export const HOLDS = 0.8, WEARS = 150, FLAT = 0.04;
/** Quanto tempo uma casa queima depois de a lava lá passar, e o que ela sobe de cada vez. */
export const COOLS = DAY / 3, SHEET = 0.003;
/** Parte da cinza no chão que se desfaz por estação, parte do adubo que se gasta, e quanto ele aproxima a terra da melhor que há. */
export const ROTS = 0.35, SPENT = 0.025, FEEDS = 0.5;
/** O raio, em casas, até onde pode crescer um vulcão nascido no mar: cada um tem o seu, e por isso as ilhas saem de tamanhos diferentes. Debaixo de água a lava gela logo e amontoa-se à volta da boca, e o monte cresce `HEAPS` vezes mais depressa. */
export const OCEAN = [6, 20] as const, HEAPS = 2;
/** À volta de uma ilha destas o fundo é baixo: em casas, por cada uma do raio dela, e o que desce em cada casa. Daí para fora cai a pique. */
export const SHELF = 0.6, GENTLE = 0.012;
/** Uma ilha feita no mar tem as encostas aos barrancos, que juntam a água da chuva: quanto da altura tiram no fundo, e quantas casas de raio são precisas para os haver por inteiro. */
export const GULLY = 0.65, FULL = 9;
/** Casas fora de água que fazem de um vulcão do mar uma ilha. */
const ISLET = 8;

export interface Crater {
  id: number; name: string; /** a boca, em casas */ x: number; y: number; /** em que linha está */ line: number; born: number;
  /** a altura do chão onde abriu, antes de haver cone (a do mar, se foi debaixo de água), sem contar com o que a crosta sobe e desce */ foot: number; /** se abriu no mar, e se já fez terra */ sea: boolean; dry: boolean;
  /** o raio do cone à altura do pé, em casas: negativo enquanto não chega à tona */ reach: number; /** e o maior que pode ter */ most: number; /** raio da cratera, ou 0 */ pit: number; bends: [number, number, number];
  /** quando volta a acordar, quantas vezes já o fez, quando se calou, quando se lhe apaga o fogo, e quando morreu, ou −1 */ next: number; count: number; quiet: number; ends: number; dead: number;
  /** nesta erupção: a força, as vezes que o relevo ainda há de mudar, por onde já correu cada rio de lava, e quem ela matou */ force: number; left: number; streams: number[][]; burnt: number;
}
/** Uma cinza que tapou o sol: quando, quanto, quantos viviam, e se já se disse que o sol voltou. */
export interface Sky { at: number; much: number; alive: number; over: boolean }
export interface SavedCraters { rng: Crater4; next: number; nextId: number; hearths: Hearth[]; all: Crater[]; laid: [number, number][]; hot: [number, number][]; dust: string; feed: string; skies: Sky[] }
type Crater4 = [number, number, number, number];
/** O foco de cada linha: em que ponto dela está, e para que lado vai. */
interface Hearth { at: number; way: number }

const NAMES = ['Tição', 'Borralho', 'Fornalha', 'Alambique', 'Enxofre', 'Braseiro', 'Cinzeiro', 'Lareira', 'Candeia', 'Archote', 'Lavareda', 'Rescaldo', 'Fagulha', 'Morrão', 'Tocha', 'Forja', 'Carvoeira', 'Ferrugem', 'Chaminé', 'Fervedouro', 'Pedernal', 'Breu', 'Basalto', 'Ardósia', 'Lanterna', 'Sarça', 'Fole', 'Corisco'];
const ROMAN = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII'], TAU = Math.PI * 2;
const inside = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < TW && y < TH;
/** O tamanho das coisas cresce com a raiz cúbica da força: é a de um lado de um monte com esse volume. */
const across = (force: number): number => Math.cbrt(force);

/** Quantas vezes o relevo muda numa erupção com esta força: de dia e meio a perto de seis dias. */
const pulses = (force: number): number => Math.round((1 + 1.5 * across(Math.min(30, force))) * DAY / PULSE);
/** As linhas de fraqueza desta semente, cada uma com as suas casas por ordem. Mais uma do que a largura do mundo em ilhas. */
export function faults(seed: number): number[][] {
  const rng = new Rng(seed ^ 0x2545f491), edge = 6;
  return Array.from({ length: SIZE + 1 }, () => {
    const x0 = rng.range(0.15, 0.85) * TW, y0 = rng.range(0.15, 0.85) * TH, turn = rng.range(0, Math.PI), bend = rng.range(-1, 1) / (60 * SIZE), wave = rng.next() * TAU;
    const walk = (way: 1 | -1): number[] => {
      const out: number[] = []; let x = x0, y = y0;
      for (let s = 1; s < 3 * TW; s++) { const a = turn + bend * s * way + 0.35 * (Math.sin(wave + way * s / 11) - Math.sin(wave)); x += way * Math.cos(a); y += way * Math.sin(a); if (x < edge || y < edge || x >= TW - edge || y >= TH - edge) break; const i = Math.floor(y) * TW + Math.floor(x); if (i !== out.at(-1)) out.push(i); }
      return out;
    };
    return [...walk(-1).reverse(), Math.floor(y0) * TW + Math.floor(x0), ...walk(1)];
  });
}
/** Que parte do céu uma erupção com esta força tapa, de 0 a 1. */
export const covers = (force: number): number => force < GREAT ? 0 : 1 - Math.exp(-force / THICK);
/** A cinza que anda no céu neste instante, de 0 a 1. Só depende das datas, muda uma vez por dia, e a página faz a mesma conta (web/src/tide.ts). */
export function veilAt(skies: readonly Pick<Sky, 'at' | 'much'>[], tick: number): number {
  let v = 0; for (const s of skies) { const d = Math.floor(tick / DAY) - Math.floor(s.at / DAY); if (d <= 0) continue; const k = s.much * Math.min(1, d / SPREADS) * Math.exp(-Math.max(0, d - SPREADS) / FADES); if (k >= CLEAR) v = 1 - (1 - v) * (1 - k); } return v;
}
/** Quanto a cinza arrefece o mundo, na medida das eras. Muda uma vez por estação, como elas, e a página faz a mesma conta. */
export function chillAt(skies: readonly Pick<Sky, 'at' | 'much'>[], tick: number): number {
  let v = 0; for (const s of skies) { const n = seasonOf(tick) - seasonOf(s.at); if (n <= 0) continue; const k = COLD * s.much * (Math.exp(-n / GOES) - Math.exp(-n / COMES)); if (k >= 0.02) v += k; } return Math.min(1, v);
}
/** O raio do cone nesta direção, em vezes o médio. */
const bend = (v: Crater, turn: number): number => 1 + 0.12 * Math.sin(2 * turn + TAU * v.bends[0]) + 0.08 * Math.sin(3 * turn + TAU * v.bends[1]) + 0.05 * Math.sin(5 * turn + TAU * v.bends[2]);
/** Quantas casas de mar baixo tem à volta. */
const shelfOf = (v: Crater): number => v.sea ? Math.max(0, v.reach) * SHELF : 0;
/** O que um barranco tira à altura da encosta nesta direção: são dois ou três, e descem às curvas. */
function ravine(v: Crater, turn: number, d: number): number {
  if (!v.sea || v.reach <= 0) return 0; const n = 2 + Math.floor(v.bends[0] * 2), k = (turn + 0.25 * Math.sin(d * 0.35 + TAU * v.bends[1])) * n / TAU + v.bends[2], off = Math.abs(k - Math.round(k)) * 2; return GULLY * Math.min(1, v.reach / FULL) * (1 - off);
}
/** A altura que este vulcão dá a uma casa, e se ela é da cratera. */
export function shapeOf(v: Crater, i: number): [height: number, pit: boolean] {
  const dx = acrossTiles(i % TW - v.x), dy = Math.floor(i / TW) - v.y, d = Math.hypot(dx, dy); if (v.pit && d <= v.pit) return [v.foot + (v.reach - v.pit) * SLOPE - PIT * Math.min(1.8, v.pit / 1.5), true];
  const up = Math.max(0, v.reach) * bend(v, Math.atan2(dy, dx)) - d; if (up > 0) return [v.foot + up * SLOPE * (1 - ravine(v, Math.atan2(dy, dx), d)), false];
  const shelf = Math.min(-up, shelfOf(v)); return [v.foot - shelf * GENTLE + (up + shelf) * FLANK + Math.min(0, v.reach) * FLANK, false];
}
/** As casas a que ele chega. */
export function ground(v: Crater): number[] { return disc(v.x, v.y, Math.ceil(Math.max(0, v.reach) * 1.25 + shelfOf(v) + SEA / FLANK)); }
function disc(x: number, y: number, r: number): number[] { const out: number[] = [], n = Math.floor(r); for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (inside(column(x + a), y + b) && Math.hypot(a, b) <= r) out.push((y + b) * TW + column(x + a)); return out; }

export class Craters {
  readonly lines: number[][];
  /** Só num mundo com placas: a sorte de cada linha, e quanto lá dormem os vulcões (ver plates.ts). */
  readonly veins: Vein[] | null;
  all: Crater[] = []; skies: Sky[] = [];
  /** A rocha nova: de que instante é a de cada casa. As casas a arder, e até quando. */
  laid = new Map<number, number>(); hot = new Map<number, number>();
  /** A cinza no chão, e o adubo em que se vai tornando, de 0 a 1 por casa. */
  dust: Float32Array; feed: Float32Array;
  /** Só para experiências: tudo acontece na mesma, mas a cinza não chega ao céu. */
  clear = false;
  /** Quando nasce o próximo. */
  next = 0;
  private rng: Rng; private nextId = 1; private hearths: Hearth[]; private strewn = false;
  constructor(seed: number, tick = 0, plates = false) {
    this.veins = plates ? veins(seed, faults(seed)) : null; this.lines = this.veins?.map((v) => v.tiles) ?? faults(seed); this.rng = new Rng(seed ^ 0x3b9aca07); this.dust = new Float32Array(TW * TH); this.feed = new Float32Array(TW * TH);
    this.hearths = this.lines.map((l) => ({ at: this.rng.int(l.length), way: this.rng.chance(0.5) ? 1 : -1 })); this.next = tick + Math.round(this.rng.range(...FIRST) * YEAR);
  }
  save(): SavedCraters { const { next, nextId } = this, pack = (a: Float32Array) => this.strewn ? packRelief(a) : ''; return { rng: [...this.rng.s], next, nextId, hearths: this.hearths.map((h) => ({ ...h })), all: this.all.map((v) => ({ ...v, bends: [...v.bends], streams: v.streams.map((s) => [...s]) })), laid: [...this.laid], hot: [...this.hot], dust: pack(this.dust), feed: pack(this.feed), skies: this.skies.map((s) => ({ ...s })) }; }
  static load(s: SavedCraters, seed: number, plates = false): Craters {
    const c = new Craters(seed, 0, plates); c.rng = new Rng(s.rng); c.next = s.next; c.nextId = s.nextId; c.hearths = s.hearths.map((h) => ({ ...h })); c.all = s.all.map((v) => ({ ...v, bends: [...v.bends], streams: v.streams.map((x) => [...x]) }));
    c.laid = new Map(s.laid); c.hot = new Map(s.hot); c.skies = s.skies.map((x) => ({ ...x })); if (s.dust) { c.strewn = true; c.dust = unpackRelief(s.dust); c.feed = unpackRelief(s.feed); } return c;
  }

  veil(tick: number): number { return this.clear ? 0 : veilAt(this.skies, tick); }
  chill(tick: number): number { return this.clear ? 0 : chillAt(this.skies, tick); }
  /** O que dá uma terra que daria `v`, com a cinza e o adubo que lá estão. Em rocha nua não há adubo que valha. */
  tilth(i: number, v: number): number { if (!v || !this.strewn) return v; const d = this.dust[i]!, f = this.feed[i]!; return d || f ? (v + (1 - v) * FEEDS * f) * (1 - d) : v; }
  /** Para onde o fundo empurra cada casa. `whole` é um vulcão a crescer, que se quer com a altura toda. */
  resting(root: Float32Array, tick: number, whole?: Crater): Float32Array {
    if (!this.all.length) return root; const out = root.slice(), now = seasonOf(tick) * SEASON;
    for (const v of this.all) { const hold = v === whole ? 1 : this.hold(v, now); for (const i of ground(v)) { const [z, pit] = shapeOf(v, i); if (pit || z > out[i]!) out[i] = out[i]! + (z - out[i]!) * hold; } }
    return out;
  }
  private hold(v: Crater, now: number): number { return v.dead < 0 ? HOLDS : HOLDS * Math.exp(-Math.max(0, now - v.dead) / YEAR / (WEARS * Math.max(1, v.reach / WIDEST))); }

  /** Um instante. Com todos a dormir não custa nada que se meça. */
  step(w: World): void {
    if (this.hot.size) this.scald(w);
    if (w.tick % BEAT !== OFF) return;
    if (w.tick % SEASON === OFF + BEAT) this.weather(w);
    if (w.tick >= this.next) { this.open(w); this.next = w.tick + Math.round(-Math.log(1 - this.rng.next()) * BIRTHS / SIZE * YEAR) + SEASON; }
    for (const v of [...this.all]) {
      if (v.dead >= 0) { if (this.hold(v, w.tick) < FLAT) this.all.splice(this.all.indexOf(v), 1); continue; }
      if (!v.left) { if (w.tick >= v.ends) this.die(w, v); else if (w.tick >= v.next) this.wake(w, v); }
      if (v.left) this.pour(w, v);
    }
  }
  /** Abre-se uma boca nova. O foco de uma das linhas andou um pouco, e é aí. */
  open(w: World): Crater | null {
    const { rng } = this, line = this.veins ? pick(this.veins.map((v) => v.share), rng.next()) : rng.int(this.lines.length), l = this.lines[line]!, h = this.hearths[line]!;
    for (let tries = 0; tries < 8; tries++) {
      h.at += h.way * Math.round(rng.range(...STRIDE)); if (h.at < 0 || h.at >= l.length) { h.way *= -1; h.at = Math.max(0, Math.min(l.length - 1, h.at)); }
      const i = l[h.at]!, x = i % TW, y = Math.floor(i / TW); if (this.all.some((v) => v.dead < 0 && Math.hypot(acrossTiles(v.x - x), v.y - y) < APART) || w.volcano && Math.hypot(acrossTiles(w.volcano.x - x), w.volcano.y - y) < w.volcano.most + ASIDE) continue;
      const e = w.terrain.elevation[i]!, sea = e <= w.sea, up = w.crustLift(i), foot = (sea ? w.sea + 0.01 : e) - up, used = new Set(this.all.map((v) => v.name)), start = rng.int(NAMES.length);
      const name = ROMAN.flatMap((r) => NAMES.map((_, k) => NAMES[(k + start) % NAMES.length]! + r)).find((n) => !used.has(n)) ?? `Vulcão ${this.nextId}`;
      const v: Crater = { id: this.nextId++, name, x, y, line, born: w.tick, foot, sea, dry: !sea, reach: sea ? Math.max(-8, -(w.sea + 0.01 - e) / FLANK) : 0, most: sea ? rng.range(...OCEAN) : WIDEST, pit: 0, bends: [rng.next(), rng.next(), rng.next()], next: w.tick, count: 0, quiet: -1, ends: w.tick + Math.round((AT_LEAST - Math.log(1 - rng.next()) * MORE) * YEAR), dead: -1, force: 0, left: 0, streams: [], burnt: 0 };
      this.all.push(v); return v;
    }
    return null;
  }
  /** Acorda. A força vem do tempo que esteve calado e da sorte. `force` só a dizem os testes e as experiências. */
  wake(w: World, v: Crater, force?: number): void {
    const { rng } = this, slept = v.quiet < 0 ? LOADED : (w.tick - v.quiet) / YEAR, load = Math.max(0.3, Math.min(5, slept / LOADED)), luck = (1 - rng.next()) ** -RARE; v.force = force ?? Math.min(MAXED, PLAIN * load * luck); v.count++; v.burnt = 0; w.gas?.puff(v.force);
    v.reach = Math.min(v.most, v.reach + 1.5 * (v.dry ? 1 : HEAPS) * across(v.force)); v.left = pulses(v.force);
    v.streams = Array.from({ length: 1 + rng.int(3) }, () => []);
    w.report(v.count === 1 ? 'vulcão nasce' : 'vulcão acorda', { vulcao: v.name, vez: v.count, ha: v.quiet < 0 ? 0 : w.tick - v.quiet, forca: Math.round(v.force * 10) / 10, mar: v.dry ? 0 : 1, ilha: v.sea && v.dry ? 1 : 0 }, v.x, v.y);
  }
  /** Um passo da erupção: a lava avança, e de vez em quando a terra sobe e a cinza cai. */
  private pour(w: World, v: Crater): void {
    const e = w.terrain.elevation, big = v.force >= GREAT, first = v.streams.every((s) => !s.length), longest = Math.round(4 + 7 * across(v.force)), lit = new Set(disc(v.x, v.y, 1 + 0.5 * across(v.force)));
    // Numa das enormes o monte rebenta: arde tudo à volta de uma vez.
    if (big && first) for (const i of disc(v.x, v.y, 3 * across(v.force))) lit.add(i);
    for (const s of v.streams) {
      if (!s.length) { const a = this.rng.next() * TAU, x = Math.round(v.x + Math.cos(a) * (v.pit + 1)), y = Math.round(v.y + Math.sin(a) * (v.pit + 1)); s.push(y * TW + column(x)); }
      for (let k = 0; k < 2 && s.length < longest; k++) { const to = this.downhill(w, e, s); if (to < 0) break; s.push(to); }
      for (const i of s) lit.add(i);
    }
    for (const i of lit) this.hot.set(i, w.tick + COOLS); w.raze(this.hot); w.kindleFrom(lit);
    if (w.tick % PULSE === OFF) this.heave(w, v);
  }
  /** A casa mais baixa ao lado da ponta deste rio, se for mais baixa do que ela. Um lago apaga-o, e no mar só entra um pouco. */
  private downhill(w: World, e: Float32Array, s: readonly number[]): number {
    const at = s.at(-1)!, x = at % TW, y = Math.floor(at / TW); if (w.now!.fresh[at] === 2 || s.length > 1 && e[at]! <= w.sea && e[s.at(-2)!]! <= w.sea) return -1;
    let best = -1; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = (y + b) * TW + column(x + a); if (!inside(column(x + a), y + b) || s.includes(i)) continue; if (e[i]! < e[at]! + SHEET && (best < 0 || e[i]! < e[best]!)) best = i; }
    return best;
  }
  /** O relevo muda. Só se contam outra vez os rios se alguma terra mudou: no fundo do mar não há nenhum. */
  private heave(w: World, v: Crater): void {
    const old = w.terrain.elevation, last = v.left === 1, big = v.force >= GREAT, bursts = big && v.left === pulses(v.force);
    // Na última vez a boca abate: fica a cratera, e numa das enormes uma caldeira, com o monte mais baixo. Uma erupção pequena enche um pouco a que lá estava.
    if (last) { if (big) { v.pit = Math.min(4.5, 1.2 * across(v.force)); v.reach = Math.max(v.pit + 1.2, v.reach * 0.8); } else if (v.reach >= HOLLOW) v.pit = Math.max(1.5, v.pit - 0.5); }
    const goal = w.restingWith(v), e = old.slice(); let land = false;
    const put = (i: number, z: number): void => { const was = e[i]!; e[i] = Math.max(0, Math.min(1, z)); if (e[i] === was) return; if (was > w.sea || e[i]! > w.sea || w.waters!.down[i]! >= 0) land = true; if (e[i]! > w.sea && was <= w.sea) this.lay(w, i); };
    for (const i of ground(v)) { const pit = last && shapeOf(v, i)[1]; if (pit) put(i, goal[i]!); else if (goal[i]! > e[i]!) put(i, e[i]! + (goal[i]! - e[i]!) / v.left); }
    for (const i of disc(v.x, v.y, 1 + 0.5 * across(v.force))) if (e[i]! > w.sea) this.lay(w, i);
    for (const s of v.streams) for (const i of s) { if (e[i]! <= w.sea) { if (old[s[0]!]! > w.sea) put(i, Math.min(w.sea + 0.014, e[i]! + 0.08)); } else { put(i, e[i]! + SHEET); this.lay(w, i); } }
    this.fall(w, v, bursts);
    if (land) w.reland(e); else w.resilt(e);
    v.left--; if (!v.dry) { let n = 0; for (const i of ground(v)) if (e[i]! > w.sea && this.laid.has(i)) n++; if (n >= ISLET) { v.dry = true; w.report('terra de fogo', { vulcao: v.name, vez: v.count, ha: w.tick - v.born }, v.x, v.y); } }
    if (!last) return;
    v.quiet = w.tick; v.streams = []; v.next = w.tick + Math.round(Math.max(SHORTEST, Math.min(LONGEST, DOZE * (this.veins?.[v.line]?.doze ?? 1) * Math.exp(VARIES * this.rng.gauss()))) * YEAR);
    w.report('vulcão sossega', { vulcao: v.name, mortos: v.burnt, vez: v.count, mar: v.dry ? 0 : 1, lago: w.now!.fresh[v.y * TW + v.x] === 2 ? 1 : 0 }, v.x, v.y);
  }
  private lay(w: World, i: number): void { this.laid.set(i, w.tick); this.dust[i] = this.feed[i] = 0; if (w.verdure) w.verdure.film[i] = w.verdure.soil[i] = 0; }
  /** A cinza cai para onde sopra o vento, mais perto da boca. Quando o monte rebenta, a mais fina sobe e tapa o sol. */
  private fall(w: World, v: Crater, bursts: boolean): void {
    const { angle } = w.wind, cos = Math.cos(angle), sin = Math.sin(angle), k = across(v.force), long = 5 + 7 * k, wide = 2 + 2.2 * k, much = Math.min(1, 0.5 * k), e = w.terrain.elevation, reach = Math.ceil(long * 2); let any = false;
    const strew = (i: number, q: number): void => { if (q < 0.01) return; if (e[i]! <= w.sea) { w.seaAir?.ash(i, q); w.salts?.pour(i, ASH * q); return; } this.dust[i] = Math.min(1, this.dust[i]! + q); if (w.verdure && this.dust[i]! > 0.5) w.verdure.film[i] = 0; any = true; };
    for (let b = -reach; b <= reach; b++) for (let a = -reach; a <= reach; a++) { if (!inside(column(v.x + a), v.y + b)) continue; const on = a * cos + b * sin, off = b * cos - a * sin; if (on < -wide) continue; strew((v.y + b) * TW + column(v.x + a), much / Math.max(2, v.left) * Math.exp(-Math.max(0, on) / long - (off / (wide + Math.max(0, on) * 0.3)) ** 2) * (on < 0 ? 1 + on / wide : 1)); }
    if (bursts) {
      const s: Sky = { at: w.tick, much: covers(v.force), alive: w.creatures.length, over: false }; this.skies.push(s); for (let i = 0; i < e.length; i++) strew(i, 0.25 * s.much);
      w.report('grande cinza', { vulcao: v.name, tapa: Math.round(s.much * 100), vivos: s.alive, ha: this.skies.length > 1 ? s.at - this.skies.at(-2)!.at : 0 }, v.x, v.y);
    }
    if (any) this.strewn = true;
  }
  /** Morre quem está numa casa a arder, a não ser que vá pelo ar. */
  private scald(w: World): void {
    for (const [i, until] of this.hot) if (until <= w.tick) this.hot.delete(i); const n = w.overrun(this.hot); if (!n) return;
    // Se houver dois acordados, conta para o que acordou por último.
    const v = this.all.filter((o) => o.left).at(-1) ?? this.all.at(-1); if (v) v.burnt += n;
  }
  /** O fogo por baixo apagou-se. */
  private die(w: World, v: Crater): void { v.dead = w.tick; w.report('vulcão morre', { vulcao: v.name, durou: w.tick - v.born, vezes: v.count, ha: w.tick - v.quiet, mar: v.dry ? 0 : 1, lago: w.now!.fresh[v.y * TW + v.x] === 2 ? 1 : 0 }, v.x, v.y); }
  /** Uma vez por estação: a cinza do chão desfaz-se em adubo, e o adubo gasta-se. E vê-se se o sol já voltou. */
  private weather(w: World): void {
    for (const s of this.skies) if (!s.over && w.tick - s.at > SEASON && veilAt([s], w.tick) === 0) { s.over = true; w.report('sol voltou', { ha: w.tick - s.at, antes: s.alive, vivos: w.creatures.length }); }
    if (!this.strewn) return; const { dust, feed } = this; let any = false;
    for (let i = 0; i < dust.length; i++) { const d = dust[i]!, f = feed[i]!; if (!d && !f) continue; const gone = d < 0.02 ? d : d * ROTS, left = Math.min(1, f * (1 - SPENT) + gone); dust[i] = d - gone; feed[i] = left < 0.01 ? 0 : left; any = true; }
    this.strewn = any; w.resilt(w.terrain.elevation);
  }
}
