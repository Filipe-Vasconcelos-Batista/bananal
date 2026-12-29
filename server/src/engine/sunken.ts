import { DAY, YEAR } from './config.ts';

/**
 * As florestas afogadas. Quando o mar sobe, ou a terra desce, as árvores que ficam debaixo de água morrem, mas a madeira não desaparece. Os troncos ficam de pé ou caídos no fundo durante
 * muitos anos, como nas albufeiras e nas costas que o mar tapou no fim da última era gelada.
 *
 * Entre eles cabe um bicho pequeno, e uma boca grande não lhe chega, tal como nas rochas (ver rocks.ts e reef.ts). Ninguém sente que ali há abrigo, nem lho dizemos.
 *
 * Não é de graça. Quem pagou a madeira foi a árvore, com o sol que apanhou em vida. E ela apodrece: gasta o ar da água, e só depois lhe devolve adubo (ver seaair.ts). Uma floresta
 * inteira afogada de uma vez pode deixar um bocado de mar sem ar. Se o mar voltar a descer, o que restar dos troncos seca e desfaz-se.
 */
/** Anos que a madeira debaixo de água demora a perder a maior parte. */
export const LASTS = 25;
/** A madeira da árvore mais pequena e o que a altura lhe junta, e o mais que cabe numa casa. */
export const STUMP = 0.4, TRUNK = 0.9, MOST = 3;
/** A partir de quanta madeira há abrigo, e abaixo de quanta já não há nada. */
export const SHELTERS = 0.25, GONE = 0.03;
/** O que apodrece na água por cada madeira que se desfaz, na conta de seaair.ts. */
export const PULP = 0.1;
/** Notícia: quantas árvores o mar tem de tapar numa estação para ser uma floresta. */
export const FOREST = 20;

export interface SavedSunken { wood: [tile: number, much: number][]; all: number; told: boolean }
export class Sunken {
  wood = new Map<number, number>(); /** quantas árvores o mar já tapou */ all = 0; told = false;
  /** Muda sempre que muda o sítio onde há abrigo. Não se guarda. */
  rev = 0;
  save(): SavedSunken { return { wood: [...this.wood], all: this.all, told: this.told }; }
  static load(s: SavedSunken): Sunken { const v = new Sunken(); v.wood = new Map(s.wood); v.all = s.all; v.told = s.told; return v; }
  stands(i: number): boolean { return (this.wood.get(i) ?? 0) >= SHELTERS; }
  trunks(): number[] { return [...this.wood].flatMap(([i, v]) => v >= SHELTERS ? [i] : []); }
  /** O mar tapou uma árvore nesta casa. `tall` vai de 0 a 1, e `size` é a parte do corpo que já tinha crescido. */
  sink(i: number, tall: number, size = 1): void { const had = this.stands(i); this.all++; this.wood.set(i, Math.min(MOST, (this.wood.get(i) ?? 0) + (STUMP + TRUNK * tall) * size)); if (this.stands(i) !== had) this.rev++; }
  /** Um dia debaixo de água. O que se desfez vai para `rots`, e o que ficou em seco perde-se. */
  wear(wet: (i: number) => boolean, rots: (i: number, much: number) => void): void {
    const keep = 1 - DAY / YEAR / LASTS;
    for (const [i, v] of this.wood) { const had = v >= SHELTERS; if (!wet(i)) { this.wood.delete(i); if (had) this.rev++; continue; } const left = v * keep; rots(i, (v - left) * PULP); if (left < GONE) this.wood.delete(i); else this.wood.set(i, left); if (had !== left >= SHELTERS) this.rev++; }
  }
}
