import { barred } from './rocks.ts';

/**
 * Os recifes. Quem vive preso ao fundo (ver anchor.ts) faz concha enquanto lá está, e a concha fica depois de ele morrer. Onde vivem muitos, ano após ano, as
 * conchas juntam-se e fazem pedra. É assim que se fazem os recifes de coral e os bancos de ostras.
 *
 * Essa pedra é igual à outra (ver rocks.ts): tem fendas onde o peixe se esconde, e à sombra dela crescem menos algas. Numa fenda também cabe um bicho pequeno, e
 * uma boca grande não lhe chega. E a pedra agarra melhor do que a areia, por isso quem lá se prende solta-se com menos facilidade.
 *
 * O preço é de quem a faz: a concha custa energia, e o abrigo serve a toda a gente, até a quem não ajudou. O mar desfaz a pedra devagar. Um recife só dura se
 * continuar a haver quem lá viva.
 */
/** A concha que um corpo de raio 10 faz num ano preso, onde 1 já é pedra; o mais que cabe numa casa; e a parte que o mar desfaz por ano. */
export const SHELL = 2.5, MOST = 3, WORN = 0.04;
/** De quanto em quanto tempo se conta o que cada um fez. */
export const LAYS = 60;
/** O que a concha custa, em parte do gasto parado, e quanto melhor a pedra agarra. */
export const LIME = 0.1, GRIP = 1.5;
/** Notícia: um recife com tantas casas de pedra de concha perto umas das outras. */
export const BIG = 6, NEAR = 3;
export interface SavedReef { told: boolean; shells: [tile: number, lime: number][] }

export class Reef {
  told = false; /** muda quando aparece ou desaparece pedra */ rev = 0; readonly shells = new Map<number, number>();
  /** Um corpo de raio `r` esteve aqui preso `part` de um ano. */
  lay(i: number, r: number, part: number): void { const was = this.shells.get(i) ?? 0, now = Math.min(MOST, was + SHELL * part * (r / 10) ** 2); this.shells.set(i, now); if (was < 1 && now >= 1) this.rev++; }
  /** O mar leva um pouco, durante `part` de um ano. */
  wear(part: number): void { const keep = (1 - WORN) ** part; for (const [i, was] of this.shells) { const now = was * keep; if (now < 0.01) this.shells.delete(i); else this.shells.set(i, now); if (was >= 1 && now < 1) this.rev++; } }
  /** As casas que já são pedra. */
  stone(): number[] { const out: number[] = []; for (const [i, v] of this.shells) if (v >= 1) out.push(i); return out.sort((a, b) => a - b); }
  /** O sítio com mais pedra de concha à volta, e quanta. */
  best(tw: number): [tile: number, n: number] { const all = this.stone(); let top: [number, number] = [-1, 0]; for (const i of all) { let n = 0; for (const k of all) if (Math.abs(k % tw - i % tw) <= NEAR && Math.abs(Math.floor(k / tw) - Math.floor(i / tw)) <= NEAR) n++; if (n > top[1]) top = [i, n]; } return top; }
  save(): SavedReef { return { told: this.told, shells: [...this.shells].map(([i, v]) => [i, v]) }; }
  static load(s: SavedReef): Reef { const r = new Reef(); r.told = s.told; for (const [i, v] of s.shells) r.shells.set(i, v); return r; }
}
/** A parte de um corpo de raio `small`, metido na pedra, a que uma boca de raio `big` chega. */
export const reaches = (small: number, big: number): number => 1 - barred(big) * (1 - barred(small));
