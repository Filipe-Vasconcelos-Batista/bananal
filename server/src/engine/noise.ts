import { H, W } from './config.ts';
import { BELOW, RUMBLE } from './tunnels.ts';
import type { Creature, World } from './world.ts';
import { across, fromColumn, toColumn } from './round.ts';

/**
 * O barulho. Quem se mexe ouve-se: tanto mais quanto mais pesado for e mais depressa for. Parado é silêncio, e devagarinho quase. Na água é igual,
 * porque o que conta é o que se anda de verdade. No ar não há passos, só asas, e ouve-se muito menos. Dentro de uma toca não se faz barulho cá para fora.
 *
 * Quem ouve sente três coisas: quanto barulho dos outros há, de que lado vem e se vem da frente. Não sabe de quem é, nem quantos são, nem se é
 * perigoso: soma-se tudo. O próprio barulho não se ouve como sendo de outro, mas tapa os outros: para ouvir bem é preciso ir devagar ou parar.
 * Passa pelo mato e pela noite, e perde-se com a distância. Ninguém nasce a saber o que isto é.
 *
 * Para não perguntar a todos por todos, o som arruma-se em casas do tamanho do que se ouve mais longe. Cada uma guarda quanto barulho há lá e o meio
 * dele. Quem ouve vai às nove casas à sua volta. Com um só a fazer barulho numa casa a conta é certa; com vários, ouvem-se como um só, a meio deles.
 * Tudo se refaz no princípio de cada instante com o que se andou no anterior, e por isso não há nada para guardar a não ser que a regra existe.
 */
/** A que distância já nada se ouve. É também o lado de uma casa de som. */
export const EARSHOT = 200;
/** A velocidade de um corpo do meio que conta como um barulho de 1. O dobro da velocidade faz quatro vezes mais. */
export const RUN = 2;
/** O que se ouve de quem voa, em parte do que faria a correr. */
export const WINGBEAT = 0.25;
/** O que há sempre por trás, vento e folhas: um barulho deste tamanho, sozinho e com quem ouve parado, enche metade do ouvido. */
export const HUSH = 0.15;
/** A parte do ouvido que tem de encher para se dizer que se ouve. */
export const NOTICED = 0.1;
/** Só no controlo das experiências: instantes que cada um passa a ouvir o que se ouve ao pé do mesmo estranho. */
export const SPELL = 600;

const COLS = Math.ceil(W / EARSHOT), ROWS = Math.ceil(H / EARSHOT);
/** O barulho que faz um corpo deste raio a esta velocidade. */
export const loudness = (r: number, v: number): number => (r / 9) ** 1.5 * (v / RUN) ** 2;
/** A parte dele que chega a esta distância. */
export const carries = (d: number): number => d >= EARSHOT ? 0 : (1 - d / EARSHOT) ** 2;
/** Quanto enche o ouvido, de 0 a 1, com o que o próprio faz por cima. */
export const fills = (sound: number, own: number): number => sound / (sound + own + HUSH);
/** Até que distância o ouve quem estiver parado. */
export const audible = (own: number): number => { const least = HUSH * NOTICED / (1 - NOTICED); return own <= least ? 0 : EARSHOT * (1 - Math.sqrt(least / own)); };

export class Noise {
  /** Só para experiências: cada um ouve o que se ouve ao pé de outro, que é o mesmo durante algum tempo. */
  astray: boolean;
  /** O que ouve quem está a pensar: quanto, de que lado e se é à frente, já com o que ele faz por cima. */
  readonly heard: [much: number, side: number, ahead: number] = [0, 0, 0];
  private sum = new Float64Array(COLS * ROWS); private east = new Float64Array(COLS * ROWS); private south = new Float64Array(COLS * ROWS);
  /** O que cada um pôs na conta deste instante, para o tirar exatamente quando for ele a ouvir. */
  private made = new Map<Creature, number>();
  private strangers = new Map<number, { id: number; until: number }>();
  constructor(astray = false) { this.astray = astray; }

  /** O barulho que este bicho está a fazer. */
  of(w: World, c: Creature): number { return c.hid && c.hid !== BELOW || c.health <= 0 ? 0 : (c.hid ? RUMBLE : 1) * loudness(c.r, c.v) * (w.wings && w.aloft(c) ? WINGBEAT : 1); }
  gather(w: World): void {
    const { sum, east, south, made } = this; sum.fill(0); east.fill(0); south.fill(0); made.clear();
    for (const c of w.creatures) { const l = this.of(w, c); if (l < 1e-6) continue; made.set(c, l); const k = Math.floor(c.y / EARSHOT) * COLS + Math.floor(c.x / EARSHOT); sum[k]! += l; east[k]! += l * c.x; south[k]! += l * c.y; }
    if (this.astray && w.tick % SPELL === 0) for (const id of this.strangers.keys()) if (!w.byId.has(id)) this.strangers.delete(id);
  }
  /** O que `c` ouve, em `heard`. */
  listen(w: World, c: Creature): void {
    const o = this.astray ? this.stranger(w, c) : c, hers = this.made.get(o) ?? 0, cos = Math.cos(o.a), sin = Math.sin(o.a), cx = Math.floor(o.x / EARSHOT), cy = Math.floor(o.y / EARSHOT); let all = 0, side = 0, ahead = 0;
    for (let gy = Math.max(0, cy - 1); gy <= Math.min(ROWS - 1, cy + 1); gy++) for (let gx = fromColumn(cx - 1); gx <= toColumn(cx + 1, COLS - 1); gx++) {
      const k = gy * COLS + (gx + COLS) % COLS, own = gx === cx && gy === cy ? hers : 0, l = this.sum[k]! - own; if (l < 1e-6) continue;
      const dx = across((this.east[k]! - own * o.x) / l - o.x), dy = (this.south[k]! - own * o.y) / l - o.y, d = Math.hypot(dx, dy) + 1e-6, e = l * carries(d);
      all += e; side += e * (dy * cos - dx * sin) / d; ahead += e * (dx * cos + dy * sin) / d;
    }
    // O chão a tremer ouve-se como qualquer outro barulho, e mais longe.
    const q = w.quakes?.roar(w.tick, o.x, o.y); if (q) { const [e, dx, dy] = q; all += e; side += dy * cos - dx * sin; ahead += dx * cos + dy * sin; }
    const much = fills(all, this.made.get(c) ?? 0), h = this.heard; h[0] = much; h[1] = all ? much * side / all : 0; h[2] = all ? much * ahead / all : 0;
  }
  /** Escolhe-se sem gastar a sorte da ilha. */
  private stranger(w: World, c: Creature): Creature {
    const had = this.strangers.get(c.id), o = had && w.tick < had.until ? w.byId.get(had.id) : undefined; if (o && o.health > 0) return o;
    let h = Math.imul(w.seed ^ Math.imul(c.id, 0x9e3779b1) ^ Math.imul(w.tick, 0x85ebca6b), 0xc2b2ae35); h = Math.imul(h ^ h >>> 15, 0x27d4eb2f); h ^= h >>> 13;
    const n = w.creatures.length, at = (h >>> 0) % n, one = w.creatures[at]!, other = one === c ? w.creatures[(at + 1) % n]! : one; this.strangers.set(c.id, { id: other.id, until: w.tick + SPELL }); return other;
  }
  /** Para a ficha: quanto ouve agora, e até onde o ouve quem estiver parado. */
  look(w: World, c: Creature): { hears: number; side: number; ahead: number; far: number } { this.listen(w, c); const [hears, side, ahead] = this.heard; return { hears, side, ahead, far: audible(this.made.get(c) ?? 0) }; }
}
