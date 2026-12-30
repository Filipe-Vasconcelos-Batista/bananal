import type { Brush } from './brush.ts';
import { AREA, DAY, TILE, TW, YEAR } from './config.ts';
import { F } from './flora.ts';
import { Rng } from './rng.ts';
import { tileAt } from './terrain.ts';
import type { Creature, Tree, World } from './world.ts';
import { across, column, beside as nextTo } from './round.ts';

/**
 * O fogo. De vez em quando cai um raio num sítio qualquer de terra. Se houver lenha e estiver seca, pega. A lenha é o mato, e um pouco a erva. Uma casa a
 * arder tenta pegar às quatro do lado, mais às que têm mais lenha, mais seca, e às que ficam para onde sopra o vento.
 *
 * Ninguém o apaga. Para sozinho quando não tem para onde ir: na água, na areia, na terra húmida, onde as copas ou os dentes deixaram pouco mato, e onde já
 * ardeu. Com o tempo de sempre morre quase logo. Numa seca, e com o mato fechado, vai longe.
 *
 * Quem está em cima de uma casa a arder queima-se. Quem voa ou está numa toca, não. Todos sentem o calor de perto e de que lado vem, e ninguém nasce a saber o
 * que isso é. A fruta no chão arde, e a erva, as folhas e os ovos também, menos os que estão numa toca. Fica cinza: o que a lenha tinha tirado de baixo da terra volta ao chão, onde o chão conta.
 *
 * Uma árvore que apanha fogo morre muitas vezes. Há um gene novo, `cortiça`, que começa a zero em todas: quanto mais tiver, mais vezes escapa, e paga-o todos
 * os dias em fruta, haja fogo ou não.
 */
/** Raios por dia numa ilha do tamanho de sempre. */
export const STRIKES = 1;
/** Quanto tempo arde uma casa, e de quantos em quantos instantes tenta passar às do lado. */
export const LASTS = 60, FLICKER = 10;
/** O que a erva vale como lenha, e o molhado a partir do qual nada pega. */
export const STRAW = 0.35, SODDEN = 0.6;
/** Quanto ajuda o vento, a favor, e quanto atrapalha, contra. */
export const FANNED = 0.6;
/** O mato que fica de pé, em raízes, e o alimento que a cinza de uma casa cheia dá ao chão. */
export const STUMPS = 0.03, ASH = 0.4;
/** Saúde que se perde por instante em cima do lume: uma casa atravessa-se a correr em dez, e quem fica trinta morre. */
export const SCORCH = 0.035;
/** Até onde se sente o calor. */
export const WARM = 140;
/** A parte das árvores sem cortiça nenhuma que morre quando o fogo lhes chega, e a que morre com ela toda. */
export const KILLS = 0.8, SPARED = 0.05;
/** A que distância do tronco tem de arder o chão para a copa pegar. Debaixo dela quase não há mato: o fogo chega-lhe pelas pontas, e uma vez por fogo. */
export const EDGE = 1.7 * TILE;
/** É notícia um fogo com pelo menos tantas casas, se for maior do que todos os que já o foram por esta parte, ou se há tantos anos que não há nenhum. */
export const BIG = 60, BIGGER = 1.25, AGO = 10;

/** Quanto arde uma casa, de 0 a 1: a lenha que tem, menos quanto mais molhada. */
export const tinder = (wood: number, grass: number, damp: number): number => Math.min(1, wood + STRAW * grass) * Math.max(0, 1 - damp / SODDEN);
/** A probabilidade de pegar a uma casa do lado enquanto esta arde. `along` é o vento nessa direção, de −1 a 1. */
export const catching = (t: number, along: number): number => Math.min(0.98, t * (1 + FANNED * along) * 1.15);
/** A mesma, por cada tentativa. */
export const each = (p: number): number => 1 - (1 - p) ** (FLICKER / LASTS);
/** Se o fogo chegar, com que probabilidade morre uma árvore com esta cortiça. */
export const perishes = (cork: number): number => KILLS - (KILLS - SPARED) * cork;

/** Um ano de fogos: quantos raios pegaram, casas que arderam, árvores apanhadas, e das apanhadas as que morreram. */
export type Burnt = [fires: number, tiles: number, trees: number, killed: number];
/** O fogo de agora: casas que já arderam, onde começou, árvores e bichos que matou. */
export interface Blaze { size: number; at: number; since: number; trees: number; dead: number; /** ovos que arderam no chão */ eggs?: number }
export interface SavedFire { rng: [number, number, number, number]; burning: [number, number][]; year: Burnt; last: Burnt | null; blaze: Blaze | null; told: [size: number, tick: number] }
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

export class Fire {
  /** Só para experiências: a cortiça que protege uma árvore é a de outra à sorte. O preço paga-o a dona. */
  astray: boolean;
  /** Cada casa a arder, e até quando. */
  burning = new Map<number, number>();
  year: Burnt = [0, 0, 0, 0]; last: Burnt | null = null; blaze: Blaze | null = null; told: [number, number] = [0, -AGO * YEAR];
  /** O que sente quem está a pensar: quanto calor, de que lado, e se é à frente. */
  readonly felt: [much: number, side: number, ahead: number] = [0, 0, 0];
  private rng: Rng;
  constructor(seed: number, astray = false) { this.rng = new Rng(seed ^ 0x5f1ae0b7); this.astray = astray; }

  save(): SavedFire { return { rng: [...this.rng.s], burning: [...this.burning], year: [...this.year], last: this.last && [...this.last], blaze: this.blaze && { ...this.blaze }, told: [...this.told] }; }
  static load(s: SavedFire): Fire { const f = new Fire(0); f.rng = new Rng(s.rng); f.burning = new Map(s.burning); f.year = [...s.year]; f.last = s.last && [...s.last]; f.blaze = s.blaze && { ...s.blaze }; f.told = [...s.told]; return f; }

  private tinderAt(w: World, b: Brush, i: number): number { return w.terrain.elevation[i]! <= w.sea ? 0 : tinder(b.wood[i]!, w.grass?.lawn[i] ?? 0, w.brushDamp(i)); }
  step(w: World, b: Brush): void {
    const { rng, burning } = this;
    if (w.tick % DAY === 0) for (let n = 0; n < AREA; n++) if (rng.chance(STRIKES)) { const { land } = w.terrain, i = land.length ? rng.pick(land) : -1; if (i >= 0 && !burning.has(i) && rng.chance(this.tinderAt(w, b, i))) this.strike(w, i); }
    if (!burning.size) return;
    if (w.tick % FLICKER === 0) this.spread(w, b);
    for (const c of w.creatures) if (c.health > 0 && this.burns(w, c)) { c.health -= SCORCH; if (c.health <= 0) { w.scorched(c); if (this.blaze) this.blaze.dead++; } }
  }
  /** Começa um fogo nesta casa. */
  strike(w: World, i: number): void { this.year[0]++; this.blaze ??= { size: 0, at: i, since: w.tick, trees: 0, dead: 0 }; this.light(w, [i]); }
  /** Há lava nestas casas: ao lado, o que estiver seco pode pegar. */
  touch(w: World, b: Brush, lava: ReadonlySet<number>): void {
    for (const i of lava) for (const [dx, dy] of SIDES) { const x = column(i % TW + dx), k = nextTo(i, dx, dy); if (x < 0 || x >= TW || k < 0 || k >= b.wood.length || lava.has(k) || this.burning.has(k)) continue; const t = this.tinderAt(w, b, k); if (t > 0 && this.rng.chance(t * 0.5)) this.strike(w, k); }
  }
  /** Se este bicho está em cima do lume. */
  burns(w: World, c: Creature): boolean { return !c.hid && this.burning.has(tileAt(c.x, c.y)) && !(w.wings && w.aloft(c)); }
  private spread(w: World, b: Brush): void {
    const next: number[] = [], { angle, force } = w.wind, ex = Math.cos(angle) * force, ey = Math.sin(angle) * force, seen = new Set<number>();
    for (const [i] of this.burning) for (const [dx, dy] of SIDES) {
      const x = column(i % TW + dx), k = nextTo(i, dx, dy); if (x < 0 || x >= TW || k < 0 || k >= b.wood.length || seen.has(k) || this.burning.has(k)) continue;
      const t = this.tinderAt(w, b, k); if (t > 0 && this.rng.chance(each(catching(t, dx * ex + dy * ey)))) { seen.add(k); next.push(k); }
    }
    for (const [i, until] of this.burning) if (w.tick >= until) { this.burning.delete(i); if (w.dung) w.dung.chem[i] = Math.min(3, w.dung.chem[i]! + ASH * b.wood[i]!); b.wood[i]! *= STUMPS; if (w.grass) w.grass.lawn[i] = 0; }
    if (next.length) this.light(w, next); if (!this.burning.size) this.out(w);
  }
  /** Pega a estas casas: a fruta que lá está perde-se, e as árvores podem morrer. */
  private light(w: World, tiles: readonly number[]): void {
    const now = new Set(tiles); for (const i of tiles) this.burning.set(i, w.tick + LASTS); this.year[1] += tiles.length; if (this.blaze) this.blaze.size += tiles.length;
    const eggs = w.scorchFruit(now); if (eggs && this.blaze) this.blaze.eggs = (this.blaze.eggs ?? 0) + eggs;
    const since = this.blaze?.since ?? w.tick, by = (t: Tree): boolean => { const x = Math.floor(t.x / TILE), y = Math.floor(t.y / TILE); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (now.has((y + dy) * TW + column(x + dx)) && Math.hypot((x + dx + 0.5) * TILE - t.x, (y + dy + 0.5) * TILE - t.y) <= EDGE) return true; return false; };
    for (const t of w.trees) { if (t.dies < w.tick || t.singed === since || !by(t)) continue; t.singed = since; w.unseal(t, since); if (t.leaves !== undefined) t.leaves = 0; this.year[2]++; if (this.rng.chance(perishes(this.corkOf(w.trees, t)))) { t.dies = w.tick - 1; this.year[3]++; if (this.blaze) this.blaze.trees++; } }
  }
  private corkOf(trees: readonly Tree[], t: Tree): number { return (this.astray ? this.rng.pick(trees) : t).genes?.[F.cork] ?? 0; }
  private out(w: World): void {
    const b = this.blaze; this.blaze = null; if (!b || b.size < BIG || b.size < this.told[0] * BIGGER && w.tick - this.told[1] < AGO * YEAR) return;
    this.told = [Math.max(b.size, this.told[0]), w.tick]; w.burnedDown(b);
  }
  /** O calor que `c` sente, em `felt`. Soma-se tudo o que arde à volta, e a lava, mais quanto mais perto. */
  feel(c: Creature, lava?: ReadonlyMap<number, number>): void {
    const f = this.felt; f[0] = f[1] = f[2] = 0; if (!this.burning.size && !lava?.size) return; const cos = Math.cos(c.a), sin = Math.sin(c.a); let all = 0, side = 0, ahead = 0;
    for (const hot of lava?.size ? [this.burning, lava] : [this.burning]) for (const i of hot.keys()) {
      const dx = across((i % TW + 0.5) * TILE - c.x), dy = (Math.floor(i / TW) + 0.5) * TILE - c.y; if (Math.abs(dx) >= WARM || Math.abs(dy) >= WARM) continue;
      const d = Math.hypot(dx, dy) + 1e-6; if (d >= WARM) continue; const e = (1 - d / WARM) ** 2; all += e; side += e * (dy * cos - dx * sin) / d; ahead += e * (dx * cos + dy * sin) / d;
    }
    if (!all) return; const much = all / (all + 0.5); f[0] = much; f[1] = much * side / all; f[2] = much * ahead / all;
  }
}
