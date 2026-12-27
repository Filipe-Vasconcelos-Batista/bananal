import { AREA, CELL, GW, SEASON } from './config.ts';
import type { Flora } from './flora.ts';
import type { Bred } from './pollen.ts';
import type { Part } from './burrows.ts';
import type { Tint } from './taste.ts';

/**
 * Guardar comida para depois. Quem tem o gene `guarda` e já comeu bem enterra a fruta madura em que toca, em vez de a comer ou de a deixar. Debaixo da
 * terra ela dura muito mais, e ninguém a vê. Quem passar por cima de boca aberta e com fome dá com ela, seja quem for. Quem a enterrou lembra-se: sente
 * a que distância e de que lado está a mais próxima das suas, e encontra-a mesmo sem acertar bem no sítio. Ninguém o obriga a lá voltar.
 *
 * O gene começa a 0 em todos e trabalha em linha reta: diz quão longe de cheio se começa a guardar. Um bocadinho dele só guarda o que já não cabia na
 * barriga. Muito dele troca comida de hoje por comida de amanhã. O que ninguém desenterra pode dar uma árvore: quem guarda também semeia.
 */
/** Com o gene no máximo guarda-se a partir de metade da energia; com ele a 0, nunca. */
export const DEPTH = 0.5;
/** A partir de que maturação se guarda. A verde não alimenta, e deixa-se ficar. */
export const RIPE = 0.8;
/** Quanto dura um fruto enterrado. No chão, depois de maduro, dura meia estação. */
export const KEEPS = 1.5 * SEASON;
/** Energia que custa enterrar, num corpo médio, quantos instantes demora, e a parte da velocidade que resta entretanto. */
export const LABOUR = 0.5, SPELL = 20, SLOWED = 0.1;
/** De quantos frutos cada um se lembra, que são os que pode ter, e quantos pode haver em toda a terra. */
export const RECALLS = 10, MOST = 1500 * AREA;
/** Quem o enterrou dá com ele a esta distância além do corpo. Os outros só pelo cheiro, com o meio do corpo quase em cima. */
export const KNOWS = 30, SMELT = 5;
/** A que distância se sente a meio o mais próximo dos seus. */
export const FAR = 150;
/** A parte dos frutos esquecidos que rebenta, em terra boa. É alta porque a maior parte fica à sombra da mãe, onde nenhuma árvore nova pega. */
export const TAKES = 0.3;
/** Notícia: uma espécie com pelo menos tantos bichos que, num inverno, tirou do que tinha guardado esta parte do que comeu. */
export const KEEPERS = 12, PROVIDENT = 0.1;

export interface Buried { x: number; y: number; /** quem o enterrou, e quando */ by: number; at: number; /** a idade que tinha: debaixo da terra não envelhece */ age: number; genes?: Flora; tint?: Tint; tall?: number; crown?: number; /** só onde há pólen: de quem é a semente */ bred?: Bred }
/** Frutos enterrados, desenterrados pelo dono, desenterrados por outro, e árvores que nasceram dos esquecidos. */
export type Count = [buried: number, own: number, stolen: number, sprouted: number];
/** `all` vai do mais antigo para o mais novo. */
export interface Larder { all: Buried[]; year: Count; last: Count | null; told: boolean }
export const noLarder = (): Larder => ({ all: [], year: [0, 0, 0, 0], last: null, told: false });
export const copyLarder = (l: Larder): Larder => ({ all: l.all.map((b) => ({ ...b, ...(b.genes && { genes: [...b.genes] }) })), year: [...l.year], last: l.last && [...l.last], told: l.told });
/** Com que parte da energia cheia começa a guardar. */
export const contentAt = (gene: number): number => 1 - DEPTH * gene;
export const cellAt = (x: number, y: number): number => Math.floor(y / CELL) * GW + Math.floor(x / CELL);
/** Quanto se sente, de 0 a 1, um que está a esta distância. */
export const recalled = (d: number): number => FAR / (FAR + d);
/** O que comeu no inverno: do que tinha guardado, e ao todo. */
export type Winter = Part;
/** Os mesmos frutos arrumados pelo sítio e por quem os enterrou, para não os percorrer todos. Vem do resto: não se guarda. */
export class Shelves {
  private at = new Map<number, Buried[]>(); private of = new Map<number, Buried[]>();
  constructor(all: readonly Buried[]) { for (const b of all) this.add(b); }
  here(cell: number): readonly Buried[] { return this.at.get(cell) ?? []; }
  mine(id: number): readonly Buried[] { return this.of.get(id) ?? []; }
  add(b: Buried): void { put(this.at, cellAt(b.x, b.y), b); put(this.of, b.by, b); }
  drop(b: Buried): void { take(this.at, cellAt(b.x, b.y), b); take(this.of, b.by, b); }
}
function put(m: Map<number, Buried[]>, k: number, b: Buried): void { const l = m.get(k); if (l) l.push(b); else m.set(k, [b]); }
function take(m: Map<number, Buried[]>, k: number, b: Buried): void { const l = m.get(k)!; l.splice(l.indexOf(b), 1); if (!l.length) m.delete(k); }
/** Para o painel Números: os frutos enterrados no último ano completo, e em cada cem dos desenterrados os que o foram por outro. */
export function larderStats(l: Larder | null): { guardados: number | null; roubados: number | null } {
  const v = l?.last; return { guardados: v ? v[0] : null, roubados: v && v[1] + v[2] >= 10 ? Math.round(v[2] / (v[1] + v[2]) * 100) : null };
}
