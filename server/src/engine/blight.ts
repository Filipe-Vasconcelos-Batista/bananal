import { across } from './round.ts';
import { DAY, TILE, TW, YEAR } from './config.ts';
import { Rng } from './rng.ts';

/**
 * O fungo das bananeiras. Nas ilhas de sempre a praga é uma moeda ao ar: de um instante para o outro leva 45 em cada cem árvores, no mundo inteiro, sejam como forem. Um fungo a sério passa de
 * uma para a outra, e conhece umas melhor do que outras. Foi o mal do Panamá que quase acabou com a banana Gros Michel, que era plantada toda igual.
 *
 * Aqui chega com a mesma raridade, mas a uma árvore só. Cada linhagem do fungo tem uma chave, que é uma cor. A `cor` das árvores não servia para nada e só mostrava parentescos: quem é da mesma
 * família tem quase a mesma. Uma árvore apanha tanto mais quanto mais a cor dela se parecer com a chave, e quanto mais perto estiver de uma doente. A chave muda um pouco de cada vez que passa.
 *
 * Quem adoece murcha e morre em poucos dias. O fungo fica no chão mais um tempo, e apanha as que lá nascerem se forem parecidas com a que morreu. De vez em quando o vento leva-o para longe.
 * Não há cor que seja melhor do que outra. Pode ser mau ser como as vizinhas, e só enquanto houver fungo que lhes conheça a cor. E o fungo que mata todas as que conhece acaba com elas.
 */
/** Até onde passa de uma árvore para outra. */
export const REACH = 10 * TILE;
/** Com que probabilidade por dia passa a uma árvore encostada e da cor certa. Cai a direito até zero à distância REACH. */
export const CATCH = 0.4;
/** A que distância da chave, na roda das cores, já não apanha. */
export const WIDTH = 0.12;
/** Quantos dias dura uma árvore doente, em média, e quantos dura pelo menos. */
export const LASTS = 6, FIRST = 2;
/** Quanto pode a chave mudar de cada vez que passa. */
export const SLIP = 0.03;
/** Com que probabilidade por dia uma árvore doente manda esporos no vento, a uma árvore qualquer do mundo. */
export const LEAP = 0.01;
/** Quanto tempo fica no chão, e o lado de cada talhão, em casas. */
export const STAYS = YEAR * 2, PLOT = 4;
/** Notícia: quantas árvores tem de ter levado. */
export const TOLL = 40;

export interface Sick { key: number; since: number }
export interface Outbreak { since: number; dead: number; caught: number; /** soma das cores das que morreram, na roda */ x: number; y: number; told: boolean; ax: number; ay: number }
export type Losses = [caught: number, died: number, fromSoil: number];
export interface SavedBlight { rng: [number, number, number, number]; soil: [plot: number, key: number, until: number][]; now: Outbreak | null; year: Losses; last: Losses | null }
export interface Stand { x: number; y: number; dies: number; genes?: readonly number[]; sick?: Sick }

const wheel = (a: number): number => a - Math.floor(a);
/** De 0 a 1, quanto a chave serve nesta cor. */
export const fits = (key: number, hue: number): number => { const d = Math.abs(wheel(key) - wheel(hue)), near = Math.min(d, 1 - d); return Math.max(0, 1 - near / WIDTH); };
export const plotAt = (x: number, y: number): number => Math.floor(y / TILE / PLOT) * TW + Math.floor(x / TILE / PLOT);
/** Quanto se parecem as cores de um grupo: 1 se são todas iguais, perto de 0 se há de todas. */
export const alike = (x: number, y: number, n: number): number => n ? Math.hypot(x, y) / n : 0;

export class Blight {
  rng: Rng; readonly soil = new Map<number, { key: number; until: number }>(); now: Outbreak | null = null; year: Losses = [0, 0, 0]; last: Losses | null = null;
  constructor(seed: number) { this.rng = new Rng(seed ^ 0x3ab81c57); }

  /** Chega de fora a uma árvore, já com a chave dela. */
  arrive(t: Stand, tick: number, hue: number): void { this.fall(t, wheel(t.genes![hue]!), tick); }
  private fall(t: Stand, key: number, tick: number): void {
    t.sick = { key: wheel(key), since: tick }; this.year[0]++; this.now ??= { since: tick, dead: 0, caught: 0, x: 0, y: 0, told: false, ax: t.x, ay: t.y }; this.now.caught++;
  }
  /** Nasceu uma árvore num talhão: apanha o que lá ficou, se a cor servir. */
  born(t: Stand, tick: number, hue: number): void {
    const s = this.soil.get(plotAt(t.x, t.y)); if (!s) return; if (s.until <= tick) { this.soil.delete(plotAt(t.x, t.y)); return; }
    const f = fits(s.key, t.genes![hue]!); if (f && this.rng.chance(f)) { this.fall(t, s.key, tick); this.year[2]++; }
  }
  /** Um dia de fungo. Devolve o surto que acabou hoje, se acabou, e se alguma coisa mudou no mapa. */
  day(trees: readonly Stand[], tick: number, hue: number): { over: Outbreak | null; changed: boolean } {
    const ill = trees.filter((t) => t.sick && t.dies >= tick), { rng } = this; let changed = false;
    for (const s of ill) {
      const { key, since } = s.sick!;
      const pass = (t: Stand, chance: number) => { if (t.sick || t.dies < tick) return; const f = fits(key, t.genes![hue]!); if (f && rng.chance(f * chance)) { this.fall(t, key + (rng.next() * 2 - 1) * SLIP, tick); changed = true; } };
      for (const t of trees) { const dy = t.y - s.y; if (dy > REACH || dy < -REACH) continue; const d = Math.hypot(across(t.x - s.x), dy); if (d < REACH) pass(t, CATCH * (1 - d / REACH)); }
      if (rng.chance(LEAP)) pass(trees[rng.int(trees.length)]!, 1);
      if (tick - since < FIRST * DAY || !rng.chance(1 / (LASTS - FIRST))) continue;
      s.dies = tick - 1; changed = true; this.year[1]++; this.soil.set(plotAt(s.x, s.y), { key, until: tick + STAYS });
      const n = this.now!, a = s.genes![hue]! * 2 * Math.PI; n.dead++; n.x += Math.cos(a); n.y += Math.sin(a);
    }
    if (this.now && !trees.some((t) => t.sick && t.dies >= tick)) { const over = this.now; this.now = null; return { over, changed }; }
    return { over: null, changed };
  }
  save(): SavedBlight { return { rng: [...this.rng.s] as SavedBlight['rng'], soil: [...this.soil].map(([p, s]) => [p, s.key, s.until]), now: this.now && { ...this.now }, year: [...this.year], last: this.last && [...this.last] }; }
  static load(s: SavedBlight): Blight { const b = new Blight(0); b.rng = new Rng([...s.rng]); for (const [p, key, until] of s.soil) b.soil.set(p, { key, until }); b.now = s.now && { ...s.now }; b.year = [...s.year]; b.last = s.last && [...s.last]; return b; }
}
