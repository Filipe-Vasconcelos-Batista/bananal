import { DAY, TH, TW } from './config.ts';
import { packRelief, unpackRelief } from './geography.ts';
import { eastOf } from './round.ts';

/**
 * Os sais do mar. A luz do sol entra de graça, mas uma alga não se faz só de luz: precisa de azoto, de fósforo e de outros sais que há na água, e onde
 * faltam quase não cresce, por mais sol que haja. É por isso que o meio do oceano é azul e quase vazio.
 *
 * Cada casa de mar tem uma conta de sais, que começa a 1 em todo o lado e vale o crescimento de sempre. As algas tiram-nos para crescer. Quem as come leva-os:
 * metade sai nos dejetos, onde estiver nessa altura, e a outra metade fica no corpo até morrer, e volta à água onde ele morrer. Quem sai para terra leva-os
 * consigo, e o mar perde-os. A corrente mistura casas vizinhas. O que falta volta devagar, dos rios, das rochas e do fundo, e a cinza dos vulcões traz mais.
 *
 * Nenhum bicho sente os sais. Vê algas, ou não as vê.
 */
/** A energia de um pedaço de alga solto. */
export const LOOSE = 13;
/** Os sais que há em cada unidade de energia de alga. */
export const SALT = 0.01;
/** A parte do que se come que fica no corpo até à morte, e a parte do resto que sai de cada vez. */
export const KEPT = 0.5, PART = 0.1;
/** O mais que uma casa segura. */
export const MOST = 4;
/** De quantos em quantos instantes anda a corrente, que parte passa de uma casa para cada vizinha, e quanto do que falta ou sobra se acerta sozinho de cada vez. */
export const STIRS = DAY / 8, DRIFTS = 0.04, MENDS = 0.0006;
/** Os sais que traz uma casa coberta de cinza grossa. */
export const ASH = 1;
/** Quanto mais depressa cresce uma alga com `v` de sais: nada sem eles, o de sempre com 1, e nunca o dobro. */
export const salted = (v: number): number => 2 * v / (1 + v);

export interface SavedSalts { water: string; held: [id: number, gut: number, body: number][]; ashore: number }
export class Salts {
  water: Float32Array; held = new Map<number, [gut: number, body: number]>(); /** o que o mar perdeu para terra */ ashore = 0;
  constructor(n = TW * TH) { this.water = new Float32Array(n).fill(1); }
  /** Cresceram algas que valem `energy` nesta casa. */
  spend(i: number, energy: number): void { this.water[i] = Math.max(0, this.water[i]! - energy * SALT); }
  /** Voltam à água os sais de algas que valiam `energy`. */
  back(i: number, energy: number): void { this.pour(i, energy * SALT); }
  pour(i: number, n: number): void { this.water[i] = Math.min(MOST, this.water[i]! + n); }
  eaten(id: number, energy: number): void { const n = energy * SALT, h = this.held.get(id); if (h) { h[0] += n * (1 - KEPT); h[1] += n * KEPT; } else this.held.set(id, [n * (1 - KEPT), n * KEPT]); }
  /** Alguém larga parte do que traz na barriga. */
  drop(id: number, i: number, wet: boolean): void { const h = this.held.get(id); if (!h || h[0] <= 0) return; const n = h[0] * PART; h[0] -= n; if (wet) this.pour(i, n); else this.ashore += n; }
  /** Alguém morreu aqui: fica tudo. */
  rest(id: number, i: number, wet: boolean): void { const h = this.held.get(id); if (!h) return; this.held.delete(id); if (wet) this.pour(i, h[0] + h[1]); else this.ashore += h[0] + h[1]; }
  /** A corrente. O que sai de uma casa entra noutra: só o acerto cria ou tira. */
  stir(wet: (i: number) => boolean): void {
    const a = this.water, b = a.slice(), n = a.length;
    for (let i = 0; i < n; i++) {
      if (!wet(i)) continue;
      const j = eastOf(i); if (j >= 0 && wet(j)) { const m = DRIFTS * (a[i]! - a[j]!); b[i]! -= m; b[j]! += m; }
      if (i + TW < n && wet(i + TW)) { const m = DRIFTS * (a[i]! - a[i + TW]!); b[i]! -= m; b[i + TW]! += m; }
      b[i]! += MENDS * (1 - a[i]!);
    }
    this.water = b;
  }
  save(): SavedSalts { return { water: packRelief(this.water), held: [...this.held].map(([k, v]) => [k, v[0], v[1]]), ashore: this.ashore }; }
  static load(s: SavedSalts): Salts { const o = new Salts(0); o.water = unpackRelief(s.water); o.held = new Map(s.held.map(([k, a, b]) => [k, [a, b]])); o.ashore = s.ashore; return o; }
}
