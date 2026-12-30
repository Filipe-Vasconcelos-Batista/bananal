import { DAY, SIZE, TH, TILE, TW, YEAR } from './config.ts';
import { platesOf, type Seam } from './plates.ts';
import { LAKE } from './rivers.ts';
import { Rng } from './rng.ts';
import type { World } from './world.ts';
import { across, acrossTiles, column, fromColumn, toColumn, GLOBE, beside as nextTo } from './round.ts';

/**
 * Os terramotos. As placas andam sempre, devagar, mas a rocha das bordas prende-se. Cada troço de borda vai juntando tensão ao ritmo a que as placas se mexem ali, e tem uma
 * resistência. Quando a tensão a passa, o troço solta-se de uma vez e fica a zero. Parte do que tinha vai para os troços ao lado, e se algum deles já estava por pouco solta-se
 * também. Quase sempre fica por ali. De longe a longe muitos estão quase a ceder ao mesmo tempo, e vão uns atrás dos outros. Ninguém sorteia datas nem tamanhos.
 *
 * O que o abanão faz é menos quanto mais longe se está do que cedeu. Uma toca pode desabar com quem lá está. Uma árvore pode tombar. Numa encosta íngreme a terra solta-se e fica
 * na casa mais baixa ao lado, e se essa era de um rio a água tem de arranjar outro caminho, ou espera ali. Tudo isso já sai do relevo.
 *
 * Quando o fundo do mar sobe ou desce de repente, a água por cima vai com ele. A onda perde altura pelo caminho e entra em terra até onde for mais alta do que ela. Ao voltar para
 * trás leva o que apanhou.
 */
/** Casas de borda em cada troço. */
export const PATCH = 12;
/** O que junta por ano um troço em que as placas passam uma pela outra à velocidade 1, e a parte que conta quando elas se afastam. */
export const LOADS = 0.03, PULLED = 0.2;
/** A resistência do meio e quanto varia (na escala dos logaritmos). E a parte da tensão que passa aos do lado quando um troço cede. */
export const TOUGH = 1, UNEVEN = 0.7, PASSES = 0.7;
/** A que distância, em casas, duas pontas de bordas diferentes ainda se tocam. */
export const TOUCH = 8;
/** A distância, em casas, a que o abanão já é um quarto, e o abanão que já não faz nada. */
export const NEAR = 6, FEEBLE = 0.1;
/** O abanão a partir do qual uma toca pode desabar, uma árvore tombar e uma encosta soltar-se, e a sorte que isso tem por cada um a mais. */
export const HOLE = [0.25, 0.8] as const, TREE = [0.4, 0.25] as const, SLOPE = [0.3, 0.5] as const;
/** O que perde da saúde quem está numa toca que desaba, e quem é apanhado por uma derrocada: o menos e o mais. Com 1 morre-se. */
export const BURIED = [0.25, 1.25] as const, UNDER = [0.4, 1.4] as const;
/** O que uma encosta tem de descer de uma casa para a do lado para se poder soltar, e a parte dessa descida que vai para baixo. */
export const STEEP = 0.045, SLIDES = 0.5;
/** Instantes que se ouve, e o barulho de um abanão de 1, na medida de um corpo do meio a correr. */
export const ROARS = 90, LOUD = 3;
/** A força debaixo do mar a partir da qual há onda, a altura dela por cada raiz da força, e a maior que pode ter. */
export const HEAVES = 10, RISES = 0.014, TALLEST = 0.1;
/** A parte da altura com que fica por cada casa de mar, o que perde por casa em terra, e a altura a que já não é nada. */
export const KEEPS = 0.985, DRAG = 0.004, SPENT = 0.006;
/** Casas que a água arrasta e saúde que tira por cada unidade de fundura, a quem não sabe nadar, e a sorte de uma árvore morrer. A quem nada bem arrasta menos e quase não magoa. */
export const PULLS = 160, HURTS = 8, UPROOTS = 10, HOLDS_ON = 0.6;
/** A força de um muito grande, e quantas tocas e árvores um mais pequeno, que não matou ninguém, precisa de ter deitado abaixo para ser notícia. Cinco derrocadas contam como uma. */
export const GREAT = 22, FELLED = 8;

/** Um troço: as casas dele, o que junta por dia, a parte do movimento que é para cima ou para baixo, e os troços que lhe estão ao lado. */
export interface Patch { tiles: number[]; pace: number; lifts: number; beside: number[] }
/** O último: quando foi, a força, que troços cederam e quanto soltou cada um, e em quantas casas de terra entrou a onda. */
export interface Tremor { at: number; force: number; broke: [patch: number, q: number][]; wave: number }
export interface SavedQuakes { rng: [number, number, number, number]; load: number[]; tough: number[]; last: Tremor | null; great: number }
/** O que uma onda faz a cada casa: a fundura da água em terra, e de que casa ela veio, ou −1. */
export interface Wave { deep: Float32Array; from: Int32Array }

/** O que cada troço de uma borda junta por ano. */
export const paceOf = (s: Pick<Seam, 'closing' | 'sliding'>): number => LOADS * Math.hypot(s.sliding, s.closing > 0 ? s.closing : PULLED * s.closing);
const apart = (i: number, j: number): number => Math.hypot(acrossTiles(i % TW - j % TW), Math.floor(i / TW) - Math.floor(j / TW));
/** Os troços das bordas desta semente. */
export function patchesOf(seed: number): Patch[] {
  const out: Patch[] = []; for (const s of platesOf(seed).seams) {
    const n = Math.max(1, Math.round(s.tiles.length / PATCH)), first = out.length, lifts = Math.abs(s.closing) / (Math.hypot(s.closing, s.sliding) || 1);
    for (let k = 0; k < n; k++) out.push({ tiles: s.tiles.slice(Math.round(k * s.tiles.length / n), Math.round((k + 1) * s.tiles.length / n)), pace: paceOf(s) * DAY / YEAR, lifts, beside: [...(k ? [first + k - 1] : []), ...(k + 1 < n ? [first + k + 1] : [])] });
  }
  // Onde três placas se encontram, as pontas das bordas também se empurram.
  const tip = out.map((p) => p.beside.length < 2);
  for (let a = 0; a < out.length; a++) for (let b = a + 1; b < out.length; b++) {
    const p = out[a]!, q = out[b]!; if (tip[a] && tip[b] && !p.beside.includes(b) && p.tiles.some((i) => q.tiles.some((j) => apart(i, j) <= TOUCH))) { p.beside.push(b); q.beside.push(a); }
  }
  return out;
}
/** O abanão que chega a esta distância de um troço que soltou `q`. */
export const shakes = (q: number, d: number): number => q / (1 + d / NEAR) ** 2;
/** A sorte que uma coisa destas tem de ceder com este abanão. */
export const gives = ([from, by]: readonly [number, number], s: number): number => Math.max(0, Math.min(0.95, (s - from) * by));

export class Quakes {
  readonly patches: Patch[];
  /** A tensão e a resistência de cada troço. */
  load: Float64Array; tough: Float64Array;
  last: Tremor | null = null;
  /** Quando foi o último muito grande, ou −1. */
  great = -1;
  /** Só para experiências: o chão treme e ouve-se na mesma, e não parte nada. */
  harmless = false;
  private rng: Rng; private seed: number;
  constructor(seed: number) {
    this.seed = seed; this.patches = patchesOf(seed); this.rng = new Rng(seed ^ 0x6a09e667); this.load = new Float64Array(this.patches.length); this.tough = new Float64Array(this.patches.length);
    // A rocha já estava presa antes de o mundo começar: cada troço vai a meio do seu caminho.
    for (let k = 0; k < this.patches.length; k++) { this.tough[k] = this.hardness(); this.load[k] = this.tough[k]! * this.rng.next(); }
  }
  save(): SavedQuakes { const { last } = this; return { rng: [...this.rng.s], load: [...this.load], tough: [...this.tough], last: last && { ...last, broke: last.broke.map(([k, q]) => [k, q]) }, great: this.great }; }
  static load(s: SavedQuakes, seed: number): Quakes { const q = new Quakes(seed); q.rng = new Rng(s.rng); q.load = Float64Array.from(s.load); q.tough = Float64Array.from(s.tough); q.last = s.last && { ...s.last, broke: s.last.broke.map(([k, v]) => [k, v]) }; q.great = s.great; return q; }
  private hardness(): number { return TOUGH * Math.exp(UNEVEN * this.rng.gauss()); }

  /** A hora a que se vê, que anda de dia para dia sem se sortear. Nunca calha com a geologia da estação, que se refaz ao abrir uma ilha guardada. */
  static hour(day: number): number { return 100 + day * 7 % 22 * 50; }
  /** Um instante. Quase nunca custa nada. */
  step(w: World): void {
    if (w.tick % DAY !== Quakes.hour(Math.floor(w.tick / DAY))) return;
    const broke = this.strain(); if (broke.length) this.strike(w, broke);
  }
  /** Um dia de placas a andar. Diz que troços cederam, pela ordem em que foi, e quanto soltou cada um. */
  strain(): [patch: number, q: number][] {
    const { patches, load, tough } = this; for (let k = 0; k < patches.length; k++) load[k]! += patches[k]!.pace;
    const out: [number, number][] = [], gone = new Set<number>(), next = patches.flatMap((_, k) => load[k]! >= tough[k]! ? [k] : []);
    for (const k of next) {
      if (gone.has(k)) continue; gone.add(k); const q = load[k]!, on = patches[k]!.beside; out.push([k, q]); load[k] = 0; tough[k] = this.hardness();
      // Cada um cede uma vez só: o que lhe chegar depois fica para a próxima.
      for (const j of on) { load[j]! += q * PASSES / on.length; if (load[j]! >= tough[j]! && !gone.has(j)) next.push(j); }
    }
    return out;
  }
  /** O chão treme. `broke` só a dizem de fora os testes e as experiências. */
  strike(w: World, broke: [patch: number, q: number][]): void {
    const force = broke.reduce((a, [, q]) => a + q, 0), t: Tremor = this.last = { at: w.tick, force, broke, wave: 0 }, big = force >= GREAT, since = this.great < 0 ? 0 : w.tick - this.great; if (big) this.great = w.tick;
    if (this.harmless) return;
    // O que cada um sofre tem um dado à parte, para a sorte dos bichos não mexer nas datas dos próximos.
    const luck = new Rng(Math.imul(this.seed ^ 0x3c6ef372, 31) + w.tick), shake = this.felt(broke), salt = w.waters!.down; let dead = 0;
    const [worst] = broke.reduce((a, b) => b[1] > a[1] ? b : a), mid = this.patches[worst]!.tiles, at = mid[mid.length >> 1]!, x = at % TW, y = Math.floor(at / TW), sea = salt[at]! < 0;
    // Quanto do que cedeu foi fundo do mar a subir ou a descer: conta-se antes de o relevo mudar.
    const lift = broke.reduce((a, [k, q]) => { const p = this.patches[k]!; return a + q * p.lifts * p.tiles.filter((i) => salt[i]! < 0).length / p.tiles.length; }, 0);
    const caved = w.caveIn((h) => luck.chance(gives(HOLE, shake[h.at]!))); for (const c of caved.inside) if (w.bruise(c, luck.range(...BURIED))) dead++;
    const trees = w.topple((i) => luck.chance(gives(TREE, shake[i]!))), slid = this.slide(w, shake, luck); for (const c of w.standing((i) => slid.over.has(i))) if (w.bruise(c, luck.range(...UNDER))) dead++;
    if (big || dead || caved.holes + trees + slid.n / 5 >= FELLED) w.report('terramoto', { forca: Math.round(force * 10) / 10, grande: big ? 1 : 0, ha: big ? since : 0, mar: sea ? 1 : 0, mortos: dead, tocas: caved.holes, arvores: trees, derrocadas: slid.n }, x, y);
    if (lift >= HEAVES) t.wave = this.surge(w, broke, lift, luck, x, y);
    if (slid.lake) w.report('barragem', { casas: slid.lake.size }, slid.lake.at % TW, Math.floor(slid.lake.at / TW));
  }
  /** Quanto abana cada casa. */
  felt(broke: readonly (readonly [number, number])[]): Float32Array {
    const out = new Float32Array(TW * TH); for (const [k, q] of broke) {
      const { tiles } = this.patches[k]!, r = Math.ceil(NEAR * (Math.sqrt(q / FEEBLE) - 1)); if (r <= 0) continue;
      const xs = tiles.map((i) => i % TW), ys = tiles.map((i) => Math.floor(i / TW)), x0 = fromColumn(Math.min(...xs) - r), x1 = Math.min(x0 + TW - 1, toColumn(Math.max(...xs) + r, TW - 1));
      for (let y = Math.max(0, Math.min(...ys) - r); y <= Math.min(TH - 1, Math.max(...ys) + r); y++) for (let x = x0; x <= x1; x++) { const i = y * TW + column(x); let d = Infinity; for (const j of tiles) d = Math.min(d, apart(i, j)); const s = shakes(q, d); if (s >= FEEBLE) out[i]! += s; }
    }
    return out;
  }
  /** As encostas que se soltam. Diz quantas foram, que casas mexeram, e o maior lago que nasceu por uma delas tapar a água. */
  private slide(w: World, shake: Float32Array, luck: Rng): { n: number; over: Set<number>; lake: { at: number; size: number } | null } {
    const old = w.terrain.elevation, e = old.slice(), over = new Set<number>(), toes: number[] = [], was = w.waters!.fresh; let n = 0;
    for (let i = 0; i < e.length; i++) {
      if (shake[i]! <= SLOPE[0] || old[i]! <= w.sea) continue; const x = i % TW, y = Math.floor(i / TW); let low = -1, drop = 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b || !GLOBE && (x + a < 0 || x + a >= TW) || y + b < 0 || y + b >= TH) continue; const j = nextTo(i, a, b), d = (old[i]! - old[j]!) / Math.hypot(a, b); if (d > drop) { drop = d; low = j; } }
      if (drop < STEEP || !luck.chance(gives(SLOPE, shake[i]!))) continue; const q = drop * SLIDES; e[i]! -= q; e[low] = Math.min(1, e[low]! + q); over.add(i); over.add(low); if (was[low]) toes.push(low); n++;
    }
    if (!n) return { n, over, lake: null };
    w.smother(over); w.reland(e);
    // Um lago conta como feito por ela se antes não estava lá, e se chega ao pé de uma casa de água que ficou tapada.
    const now = w.waters!.fresh, done = new Set<number>(); let lake: { at: number; size: number } | null = null;
    for (const t of toes) for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
      const s = nextTo(t, a, b); if (Math.abs(acrossTiles(s % TW - t % TW)) > 2 || now[s] !== 2 || done.has(s)) continue; const pool = [s]; done.add(s); let fresh = 0;
      for (const i of pool) { if (was[i] !== 2) fresh++; for (const j of [nextTo(i, -1, 0), nextTo(i, 1, 0), i - TW, i + TW, nextTo(i, -1, -1), nextTo(i, 1, -1), nextTo(i, -1, 1), nextTo(i, 1, 1)]) if (now[j] === 2 && !done.has(j)) { done.add(j); pool.push(j); } }
      if (fresh >= LAKE && fresh > pool.length / 2 && pool.length > (lake?.size ?? 0)) lake = { at: s, size: pool.length };
    }
    return { n, over, lake };
  }
  /** Até onde entra a água de uma onda que parte destas casas com esta altura. */
  static spread(e: Float32Array, sea: number, salt: (i: number) => boolean, start: readonly number[], tall: number): Wave {
    const h = new Float32Array(TW * TH), deep = new Float32Array(TW * TH), from = new Int32Array(TW * TH).fill(-1); let line = start.filter(salt); for (const i of line) h[i] = tall;
    while (line.length) {
      const next: number[] = []; for (const i of line) {
        const x = i % TW, y = Math.floor(i / TW); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) {
          if (!GLOBE && (x + a < 0 || x + a >= TW) || y + b < 0 || y + b >= TH) continue; const j = nextTo(i, a, b), wet = salt(j), v = wet ? h[i]! * KEEPS : h[i]! - DRAG, up = Math.max(0, e[j]! - sea); if (v < SPENT || v <= h[j]! + 1e-6 || !wet && up >= v) continue;
          h[j] = v; from[j] = i; if (!wet) deep[j] = v - up; next.push(j);
        }
      } line = next;
    }
    return { deep, from };
  }
  /** A onda. Diz em quantas casas de terra entrou. */
  private surge(w: World, broke: readonly [number, number][], lift: number, luck: Rng, x: number, y: number): number {
    const { down } = w.waters!, salt = (i: number): boolean => down[i]! < 0, { deep, from } = Quakes.spread(w.terrain.elevation, w.sea, salt, broke.flatMap(([k]) => this.patches[k]!.tiles), Math.min(TALLEST, RISES * Math.sqrt(lift))), wet = (i: number): boolean => deep[i]! > 0, n = deep.reduce((a, v) => a + +(v > 0), 0); if (!n) return 0;
    /** Onde acaba o que a água arrasta tantas casas, a voltar pelo caminho por onde veio. */
    const ebb = (i: number, steps: number): number => { for (; steps > 0 && from[i]! >= 0; steps--) i = from[i]!; return i; }, pull = (i: number): number => PULLS * deep[i]! * luck.range(0.5, 1.5);
    w.caveIn((h) => wet(h.at)); let taken = 0, out = 0, dead = 0;
    for (const c of w.standing(wet)) {
      const at = w.tileOf(c), swims = w.swimming(c), to = ebb(at, Math.round(pull(at) * (1 - HOLDS_ON * swims))); taken++; if (to !== at) w.carry(c, to, luck.next(), luck.next()); if (salt(to)) out++;
      if (w.bruise(c, HURTS * deep[at]! * luck.range(0.5, 1.5) * (1 - swims))) dead++;
    }
    w.rinse(wet, (i) => ebb(i, Math.round(pull(i)))); const trees = w.topple((i) => wet(i) && luck.chance(Math.min(0.9, UPROOTS * deep[i]!)));
    if (taken || trees || n >= 20 * SIZE) w.report('onda', { casas: n, levados: taken, mar: out, mortos: dead, arvores: trees }, x, y); return n;
  }
  /** O que se ouve daqui: quanto, e de que lado vem. Ouve-se até onde se sente. Nada, se o chão está quieto. */
  roar(tick: number, x: number, y: number): [much: number, dx: number, dy: number] | null {
    const t = this.last; if (!t || tick - t.at >= ROARS) return null; let much = 0, dx = 0, dy = 0;
    for (const [k, q] of t.broke) {
      const { tiles } = this.patches[k]!; let d = Infinity, ax = 0, ay = 0; for (let n = 0; n < tiles.length; n += 3) { const a = across((tiles[n]! % TW + 0.5) * TILE - x), b = (Math.floor(tiles[n]! / TW) + 0.5) * TILE - y, far = Math.hypot(a, b); if (far < d) { d = far; ax = a; ay = b; } }
      const s = shakes(q, d / TILE); if (s < FEEBLE) continue; much += s; dx += s * ax / (d + 1e-6); dy += s * ay / (d + 1e-6);
    }
    return much ? [much * LOUD, dx * LOUD, dy * LOUD] : null;
  }
}
