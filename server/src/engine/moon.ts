import { fate } from './atonce.ts';
import { DAY, TH, TILE, TW } from './config.ts';
import { REACH, SPRING, swell } from './ebb.ts';
import { packRelief, unpackRelief } from './geography.ts';
import type { World } from './world.ts';
import { westOf, eastOf } from './round.ts';

/**
 * A lua e as poças. A altura das marés vem da lua e do sol, que puxam a água cada um para seu lado. Quando se juntam, na lua nova e na lua cheia, a água vai mais longe e recua
 * mais: são as marés vivas. Quando se contrariam, nos quartos, quase não se mexe: são as marés mortas. A conta está em `swell`, no ebb.ts, e só depende do instante.
 *
 * O chão da praia não é liso. Há covas maiores, que já vêm no relevo, e há as pequenas, que o mapa de casas de 20 não mostra: cada casa está um nada acima ou abaixo do que ele
 * diz, sempre o mesmo. Quando a água sobe enche-as todas. Quando desce fica nelas, até à altura do sítio mais baixo por onde pode fugir para o mar. Depois seca, mais depressa
 * onde faz calor e numa seca. As da parte baixa da praia enchem-se outra vez na maré seguinte. As de cima só nas marés vivas, e pelo meio ficam em seco.
 *
 * Uma poça é água do mar para quem lá está dentro ou a tem à frente: conta para o andar, o nadar e os sentidos da água, como a maré. Enquanto tiver água crescem lá
 * algas, com as regras do mar baixo, e quando seca morrem. As árvores e os rios seguem o mar médio, como sempre. Ninguém sabe que uma poça vai secar.
 */
/** De quantos em quantos instantes se faz a conta. Cabe um número certo de vezes numa maré, e por isso nunca se perde a hora em que a água está mais alta. */
export const EVERY = DAY / 24;
/** Quanto uma casa da praia pode estar acima ou abaixo do que o mapa diz: dois terços do que sobe uma maré do meio. Dá poças em perto de uma casa em cada dez da faixa que o mar cobre e descobre. */
export const ROUGH = REACH * 2 / 3;
/** A água que uma poça perde num dia, ao calor do meio. Uma cova com esta altura de água seca em três dias. Com mais uma unidade de calor é o dobro, e numa seca vez e meia. */
export const DRIES = ROUGH / 3, DROUGHT = 1.5;
/** Com menos água do que isto quando cheia não é uma poça, é areia molhada. */
export const FILM = ROUGH / 12;

export interface SavedMoon { at: string; deep: string }

export class Moon {
  /** Por casa, a água que lá ficou. Onde a maré está agora por cima é a que ali cabe. */
  deep = new Float32Array(TW * TH);
  /** Só para experiências, e não se guarda: a água fica nas covas na mesma, mas para quem lá passa é como se não estivesse. */
  hollow = false;
  /** As casas com covas e a água que cabe em cada uma. Vêm do relevo: não se guardam. */
  cells: number[] = []; private holds: number[] = []; private key = '';

  save(): SavedMoon { const at: number[] = []; this.deep.forEach((v, i) => { if (v > 0) at.push(i); }); return { at: packRelief(Float32Array.from(at)), deep: packRelief(Float32Array.from(at, (i) => this.deep[i]!)) }; }
  static load(s: SavedMoon): Moon { const m = new Moon(), deep = unpackRelief(s.deep); unpackRelief(s.at).forEach((i, k) => { m.deep[i] = deep[k]!; }); return m; }

  /** Procura as covas entre a maré viva mais baixa e a mais alta. Só se refaz quando a terra, o mar ou os rios mudam. */
  private chart(w: World): void {
    const key = `${w.landRev} ${w.riversRev} ${w.sea}`; if (key === this.key) return; this.key = key;
    const e = w.terrain.elevation, fresh = w.now?.fresh, reach = REACH * SPRING, low = w.sea - reach, high = w.sea + reach, beach: number[] = [], was = this.deep;
    // Até onde sobe a água em cada casa antes de achar por onde fugir. O mar e os rios levam-na, e a terra mais alta segura-a.
    const floor = new Float32Array(e.length), level = new Float32Array(e.length).fill(Infinity);
    for (let i = 0; i < e.length; i++) if (e[i]! <= low) level[i] = low; else if (fresh?.[i]) level[i] = e[i]!; else if (e[i]! <= high) { beach.push(i); floor[i] = e[i]! + (fate(w.seed, i, 0, 40) * 2 - 1) * ROUGH; }
    const settle = (i: number): boolean => {
      const out = Math.max(floor[i]!, Math.min(level[westOf(i)] ?? low, level[eastOf(i)] ?? low, i >= TW ? level[i - TW]! : low, i + TW < e.length ? level[i + TW]! : low));
      if (out >= level[i]!) return false; level[i] = out; return true;
    };
    for (let moved = true; moved;) { moved = false; for (const i of beach) if (settle(i)) moved = true; for (let k = beach.length; k--;) if (settle(beach[k]!)) moved = true; }
    this.cells = []; this.holds = []; this.deep = new Float32Array(e.length);
    for (const i of beach) { const most = Math.min(level[i]!, high) - floor[i]!; if (most < FILM) continue; this.cells.push(i); this.holds.push(most); this.deep[i] = Math.min(was[i]!, most); }
  }
  step(w: World): void {
    if (w.tick % EVERY) return; this.chart(w); const { cells, holds, deep } = this, e = w.terrain.elevation, level = w.sea + swell(w.tick, true), dries = DRIES * EVERY / DAY * (w.weather === 'seca' ? DROUGHT : 1);
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k]!; if (e[i]! <= level) deep[i] = holds[k]!;
      else if (deep[i]! > 0) deep[i] = Math.max(0, deep[i]! - dries * (w.climate ? 2 ** w.heat((i % TW + 0.5) * TILE, (Math.floor(i / TW) + 0.5) * TILE) : 1));
    }
  }
}
