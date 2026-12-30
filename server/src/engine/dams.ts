import { DAY, TH, TW } from './config.ts';
import { G } from './genome.ts';
import { SPRING, type Waters } from './rivers.ts';
import { edged, FULLEST, type Fresh } from './thirst.ts';
import type { Creature, Tree, World } from './world.ts';
import { column, fromColumn, toColumn } from './round.ts';

/**
 * As represas. Há um gene novo nos bichos, `obra`, que começa a zero em todos. Quem o tem, quando está acordado e parado à beira de um rio de boca fechada,
 * vai largando paus na água. É a mesma parte do dia em que se bebe e em que se escava: ninguém decide fazer uma represa, tal como ninguém decide fazer uma toca.
 *
 * Os paus vêm do que há ali: do mato da casa e das do lado, ou de uma árvore que lhe faça sombra, que os paga em fruta. Onde não há lenha não há paus. Cada
 * pau custa energia a quem o põe. Prende-se nos que já lá estiverem, e quem os larga num charco vê-os ir ter à represa que o segura.
 *
 * Uma represa é um monte de paus num sítio do rio. Por trás dela a água sobe até uma altura que cresce com os paus, e tapa a terra que ali escorre e está abaixo
 * disso: num vale largo dá um charco, numa encosta quase nada. Um charco é como um lago: não seca com a estação, tem algas, bebe-se e nada-se nele, e serve a
 * quem lá chegar, tenha ou não posto um pau. As árvores e as tocas que lá estavam perdem-se.
 *
 * Os paus apodrecem todos os dias. Sem quem os renove a água desce, e o rio volta ao leito. Se o rio mudar de sítio, ficam em seco a apodrecer.
 *
 * A geografia não se refaz: os rios e o relevo ficam como estavam, e o charco é uma camada por cima deles. Só se conta outra vez a água à vista, e só quando
 * um charco muda de tamanho.
 */
/** De quantos em quantos instantes se vê o que apodreceu e até onde chega a água. */
export const LOOK = DAY / 10;
/** Instantes que leva a fazer uma represa inteira quem tem o gene todo e está mesmo parado. */
export const WORK = 600;
/** A energia que custa, o mato que gasta, em casas cheias, ou a fruta que a árvore fica a dever. */
export const TOIL = 30, WOOD = 2, FRUIT = 12;
/** Mato com menos do que isto já não dá paus, e a dívida de uma árvore a que já não se tiram mais ramos. */
export const TWIGS = 0.02, STRIPPED = 6;
/** O que fica dos paus de um dia para o outro. */
export const LASTS = 0.85;
/** A altura, em elevação, a que a água sobe atrás de uma represa inteira, e o mais que um charco pode ter, em casas. */
export const HIGH = 0.04, MOST = 16;
/** Com menos paus do que isto a água passa por entre eles. */
export const LEAST = 0.02;
/** Notícia: o primeiro charco com tantas casas. */
export const NOTABLE = 6;

/** Paus postos num ano, em represas inteiras, e casas de charco, somadas a cada volta. */
export type Works = [laid: number, wet: number];
export interface SavedDams { heaps: [at: number, sticks: number, held: number][]; year: Works; last: Works | null; told: boolean }

/** Se nesta casa alguma vez corre um rio, na estação mais cheia. */
export const bed = (b: Waters, i: number): boolean => b.down[i]! >= 0 && b.fresh[i] !== 2 && b.flow[i]! * FULLEST >= SPRING;
/** As casas que ficam debaixo de água atrás de uma represa em `at` com esta altura: as que escorrem para ela, a começar pela mais baixa. */
export function pool(b: Waters, at: number, height: number): number[] {
  if (!bed(b, at)) return []; const out = [at], front: number[] = [], top = b.level[at]! + height;
  const climb = (i: number) => { const x = i % TW, y = i / TW | 0; for (let v = Math.max(0, y - 1); v <= Math.min(TH - 1, y + 1); v++) for (let u = fromColumn(x - 1); u <= toColumn(x + 1, TW - 1); u++) { const j = v * TW + column(u); if (b.down[j] === i && b.fresh[j] !== 2 && b.level[j]! <= top) front.push(j); } };
  climb(at);
  while (front.length && out.length < MOST) { let k = 0; for (let n = 1; n < front.length; n++) if (b.level[front[n]!]! < b.level[front[k]!]! || b.level[front[n]!] === b.level[front[k]!] && front[n]! < front[k]!) k = n; const i = front.splice(k, 1)[0]!; out.push(i); climb(i); }
  return out;
}

export class Dams {
  /** Paus em cada casa, de 0 a 1, e a altura de paus até onde a água já chegou. Numa seca não sobe mais, mas também não se vai embora. */
  heap: Float32Array; held: Float32Array;
  /** Só para experiências: os paus custam e contam-se na mesma, mas a corrente leva-os e não represam nada. */
  adrift: boolean;
  year: Works = [0, 0]; last: Works | null = null; told = false;
  /** De que represa é a água de cada casa de charco, e as casas de cada uma. Sai do resto, e não se guarda. */
  readonly of = new Map<number, number>(); readonly pools = new Map<number, number[]>();
  /** Quem pôs paus há pouco, e quando. Só para se ver. */
  readonly hands = new Map<number, number>();
  /** Os rios desta estação sem as represas. */
  private plain: Fresh | null = null; private shown = '';
  constructor(size: number, adrift = false) { this.heap = new Float32Array(size); this.held = new Float32Array(size); this.adrift = adrift; }

  save(): SavedDams { const heaps: SavedDams['heaps'] = []; this.heap.forEach((v, i) => { if (v > 0) heaps.push([i, v, this.held[i]!]); }); return { heaps, year: [...this.year], last: this.last && [...this.last], told: this.told }; }
  static load(s: SavedDams, size: number): Dams { const d = new Dams(size); for (const [i, v, held] of s.heaps) { d.heap[i] = v; d.held[i] = held; } d.year = [...s.year]; d.last = s.last && [...s.last]; d.told = s.told; return d; }

  /** A água à vista: a dos rios desta estação, com os charcos por cima. */
  over(plain: Fresh, b: Waters, elevation: Float32Array, sea: number): Fresh {
    this.plain = plain; this.survey(b); if (!this.of.size) return plain;
    const fresh = plain.fresh.slice(); for (const i of this.of.keys()) fresh[i] = 2; return edged(fresh, elevation, sea);
  }
  /** Até onde chega a água de cada represa. Onde duas se tocam, a casa é da que tem mais paus. */
  private survey(b: Waters): void {
    const all: number[] = []; this.held.forEach((v, i) => { if (v >= LEAST) all.push(i); }); all.sort((i, j) => this.held[j]! - this.held[i]! || i - j); this.of.clear(); this.pools.clear();
    for (const d of all) { const own = pool(b, d, HIGH * this.held[d]!).filter((i) => !this.of.has(i)); if (!own.length) continue; for (const i of own) this.of.set(i, d); this.pools.set(d, own); }
    this.shown = [...this.of.keys()].sort((i, j) => i - j).join();
  }
  /** De vez em quando: os paus apodrecem, e a água sobe ou desce com eles. Diz se mudou o que está debaixo de água. */
  settle(b: Waters): boolean {
    const { heap, held, plain } = this, rot = LASTS ** (LOOK / DAY);
    for (let i = 0; i < heap.length; i++) { if (!heap[i]) continue; const v = Math.min(1, heap[i]!) * rot; heap[i] = v < LEAST / 2 ? 0 : v; held[i] = this.adrift || !bed(b, i) ? 0 : plain!.fresh[i] === 1 ? heap[i]! : Math.min(held[i]!, heap[i]!); }
    const was = this.shown; this.survey(b); this.year[1] += this.of.size; this.hands.clear(); return this.shown !== was;
  }
  /** Onde vai parar um pau largado aqui, ou −1 se não há rio ao alcance: à represa deste charco, ou ao sítio do rio, dos que estão ao lado, com mais paus. Sem nenhum, fica onde passa mais água. */
  private snag(b: Waters, at: number): number {
    let best = -1; const x = at % TW, y = at / TW | 0, own = this.of.get(at); if (own !== undefined) return own;
    for (let v = Math.max(0, y - 1); v <= Math.min(TH - 1, y + 1); v++) for (let u = fromColumn(x - 1); u <= toColumn(x + 1, TW - 1); u++) {
      const j = v * TW + column(u), i = this.of.get(j) ?? (this.plain!.fresh[j] === 1 ? j : -1); if (i < 0) continue;
      const more = best < 0 ? 1 : this.heap[i]! - this.heap[best]! || b.flow[i]! - b.flow[best]!; if (more > 0) best = i;
    }
    return best;
  }
  /** Um instante à beira da água. `rest` é a parte do tempo em que está mesmo parado. */
  lay(w: World, c: Creature, at: number, rest: number, tree: (i: number) => Tree | undefined): void {
    const effort = c.genome[G.dam]! * rest * c.tempo / WORK; if (effort <= 0) return; const d = this.snag(w.waters!, at); if (d < 0 || this.heap[d]! >= 1) return;
    let n = Math.min(effort, 1 - this.heap[d]!), from = -1, over: Tree | undefined; const x = at % TW, y = at / TW | 0, wood = w.brush?.wood;
    for (let v = Math.max(0, y - 1); v <= Math.min(TH - 1, y + 1); v++) for (let u = fromColumn(x - 1); u <= toColumn(x + 1, TW - 1); u++) { const i = v * TW + column(u); if (wood && wood[i]! >= TWIGS && (from < 0 || wood[i]! > wood[from]!)) from = i; if (!over) { const t = tree(i); if (t && (t.owes ?? 0) < STRIPPED) over = t; } }
    if (from >= 0) { n = Math.min(n, wood![from]! / WOOD); this.take(w, wood!, from, n * WOOD); } else if (over) { over.owes ??= 0; this.take(w, over, 'owes', -n * FRUIT); } else return;
    this.take(w, this.heap, d, -n); c.energy -= n * TOIL; this.year[0] += n; this.hands.set(c.id, w.tick);
  }
  /** Tira daqui, ou põe, se for menos do que nada. Onde todos agem ao mesmo tempo só se acerta no fim do instante. */
  private take(w: World, bag: object, key: number | string, n: number): void { if (w.atOnce) w.atOnce.owe(bag, key, n); else (bag as Record<number | string, number>)[key]! -= n; }
}
