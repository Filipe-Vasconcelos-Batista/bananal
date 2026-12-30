import { H, W } from './config.ts';
import { G } from './genome.ts';
import { FAMILIES, familyOf } from './insects.ts';
import type { Creature, World } from './world.ts';
import { across, fromColumn, toColumn } from './round.ts';

/**
 * O grito. O cérebro sempre teve uma saída, «brilhar», em que só contava o que ficava acima de zero. Aqui o que fica abaixo é a voz: quanto mais para
 * baixo, mais alto se grita. Não se pode brilhar e gritar ao mesmo tempo, e nenhum cérebro ficou maior. Gritar custa energia, e um corpo grande ouve-se mais longe.
 *
 * Um grito não quer dizer nada. Ninguém sabe porque é que o outro grita, nem se deve ir ou fugir. Quem ouve sente três coisas: quanto se grita à sua
 * volta, de que lado, e que parte vem de vozes da sua cor. A voz vai com a cor: parentes soam
 * parecidos, e outros que calhem ter a mesma cor também. Ouve-se muito mais longe do que os passos, passa pelo mato e pela noite, e quem caça também ouve.
 *
 * As contas são as do barulho (ver noise.ts): arruma-se em casas do tamanho do que se ouve mais longe, e quem ouve vai às nove à sua volta.
 */
/** A que distância já nada se ouve, gritado por um corpo do meio com toda a força. */
export const REACH = 600;
/** Quanto custa gritar com toda a força, em vezes o que o corpo gasta a viver. */
export const COST = 0.6;
/** Abaixo disto é só respirar, e não custa nem se ouve. */
export const HOARSE = 0.05;
/** Um grito deste tamanho enche metade do ouvido. */
export const HUSH = 0.25;
/** Só no controlo das experiências: instantes que cada um passa a ouvir o que se ouve ao pé do mesmo estranho. */
export const SPELL = 600;

const COLS = Math.ceil(W / REACH), ROWS = Math.ceil(H / REACH);
/** A força com que este bicho grita agora, de 0 a 1, pelo que o cérebro lhe diz. */
export const voice = (out: number): number => { const v = -out; return v > HOARSE ? v : 0; };
/** O que se ouve dela, conforme o corpo. */
export const loud = (v: number, r: number): number => v * r / 9;
/** A parte que chega a esta distância. */
export const carries = (d: number): number => d >= REACH ? 0 : (1 - d / REACH) ** 2;

export class Shout {
  /** Só para experiências: cada um ouve o que se ouve ao pé de outro, que é o mesmo durante algum tempo. */
  astray: boolean;
  /** O que ouve quem está a pensar: quanto se grita, de que lado, e que parte são vozes da sua cor. */
  readonly heard: [much: number, side: number, kin: number] = [0, 0, 0];
  private sum = new Float64Array(COLS * ROWS * FAMILIES); private east = new Float64Array(COLS * ROWS * FAMILIES); private south = new Float64Array(COLS * ROWS * FAMILIES);
  private strangers = new Map<number, { id: number; until: number }>();
  /** O que cada um gritou neste instante, para não se ouvir a si próprio. */
  private made = new Map<Creature, number>();
  constructor(astray = false) { this.astray = astray; }

  gather(w: World): void {
    const { sum, east, south, made } = this; sum.fill(0); east.fill(0); south.fill(0); made.clear();
    for (const c of w.creatures) { const v = c.health > 0 && !c.asleep ? voice(c.out[4]!) : 0; if (!v) continue; const l = loud(v, c.r), k = (Math.floor(c.y / REACH) * COLS + Math.floor(c.x / REACH)) * FAMILIES + familyOf(c.genome[G.hue]!); made.set(c, l); sum[k]! += l; east[k]! += l * c.x; south[k]! += l * c.y; }
    if (this.astray && w.tick % SPELL === 0) for (const id of this.strangers.keys()) if (!w.byId.has(id)) this.strangers.delete(id);
  }
  listen(w: World, c: Creature): void {
    const o = this.astray ? this.stranger(w, c) : c, own = this.made.get(o) ?? 0, mine = familyOf(c.genome[G.hue]!), his = familyOf(o.genome[G.hue]!), cos = Math.cos(o.a), sin = Math.sin(o.a), cx = Math.floor(o.x / REACH), cy = Math.floor(o.y / REACH); let all = 0, side = 0, kin = 0;
    for (let gy = Math.max(0, cy - 1); gy <= Math.min(ROWS - 1, cy + 1); gy++) for (let gx = fromColumn(cx - 1); gx <= toColumn(cx + 1, COLS - 1); gx++) for (let f = 0, k = (gy * COLS + (gx + COLS) % COLS) * FAMILIES; f < FAMILIES; f++, k++) {
      const self = own && f === his && gx === cx && gy === cy ? own : 0, l = this.sum[k]! - self; if (l < 1e-6) continue;
      const dx = across((this.east[k]! - self * o.x) / l - o.x), dy = (this.south[k]! - self * o.y) / l - o.y, d = Math.hypot(dx, dy) + 1e-6, e = l * carries(d); all += e; side += e * (dy * cos - dx * sin) / d; if (f === mine) kin += e;
    }
    const much = all / (all + HUSH), h = this.heard; h[0] = much; h[1] = all ? much * side / all : 0; h[2] = all ? much * kin / all : 0;
  }
  /** Escolhe-se sem gastar a sorte da ilha. */
  private stranger(w: World, c: Creature): Creature {
    const had = this.strangers.get(c.id), o = had && w.tick < had.until ? w.byId.get(had.id) : undefined; if (o && o.health > 0) return o;
    let h = Math.imul(w.seed ^ Math.imul(c.id, 0x85ebca6b) ^ Math.imul(w.tick, 0x9e3779b1), 0xc2b2ae35); h = Math.imul(h ^ h >>> 15, 0x27d4eb2f); h ^= h >>> 13;
    const n = w.creatures.length, at = (h >>> 0) % n, one = w.creatures[at]!, other = one === c ? w.creatures[(at + 1) % n]! : one; this.strangers.set(c.id, { id: other.id, until: w.tick + SPELL }); return other;
  }
  /** Para a ficha: quanto grita, e quanto ouve gritar. */
  look(w: World, c: Creature): { voice: number; hears: number; side: number; kin: number } { this.listen(w, c); const [hears, side, kin] = this.heard; return { voice: c.asleep ? 0 : voice(c.out[4]!), hears, side, kin }; }
}
