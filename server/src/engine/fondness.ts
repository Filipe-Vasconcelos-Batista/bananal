import { G } from './genome.ts';
import { NEARBY } from './raising.ts';
import { HOPING } from './tuning.ts';
import type { Creature, World } from './world.ts';

/**
 * Gostar das crias. Até aqui só duas coisas mudavam um cérebro aberto: comer mais do que se esperava sabe bem, e ferir-se dói (ver tuning.ts). O gene `gostar` acrescenta uma
 * terceira, e começa a zero em todos: diz quanto sabe bem ter perto uma cria sua que ainda cresce.
 *
 * Não dá comida, nem vida, nem crias, e não manda ninguém ficar. É só um sinal, somado aos outros dois: as ligações abertas que estavam a trabalhar quando a cria estava perto ficam
 * mais fortes. O que ele vem a fazer com isso é com o cérebro dele. A quem tem o cérebro fechado não muda nada.
 *
 * Como com a comida, conta a diferença para o que já se esperava. A cria que chega sabe bem, a companhia de sempre deixa de se notar, e a que se afasta faz falta. Só conta a mais próxima:
 * ter muitas não sabe melhor. Conta-se a distância, veja-a ou não, como a cria já sente quem a gerou.
 *
 * O preço são duas coisas. Uma está escrita: reconhecer as crias e ligar-lhes é trabalho do cérebro, e o cérebro gasta sempre, servindo ou não. Na maior parte dos animais com espinha, o cérebro
 * todo leva entre 2 e 8 centésimos do que o corpo gasta parado. Isto é um pedaço dele: conta-se um centésimo, com o gene no máximo, haja crias ou não. A outra ninguém a escreveu: quem aprende a
 * querer estar com a cria pode aprender menos bem a procurar comida.
 */
/** Parte do gasto parado que custa ter o gene no máximo. */
export const DOTES = 0.01;
/**
 * Quanto sabe bem, por pensamento, ter a cria encostada, com o gene no máximo. O bom de uma companhia que chega vai-se perdendo à medida que se torna costume, e com este número
 * soma ao todo 1, que é o que vale a melhor das refeições.
 */
export const SWEET = HOPING;
/** Quando se conta que um bicho gosta das crias, em quantos bichos, e quantos dias tem de durar para ser notícia. */
export const FOND = 0.25, FOND_CLAN = 12, FOND_DAYS = 12;
export interface SavedFondness { told: boolean; days: number }

export class Fondness {
  told = false; days = 0;
  /** Só para experiências, e não se guarda: sabe bem na mesma, mas com a cria de outro qualquer, a que estiver mais perto, e nunca com a sua. */
  readonly astray: boolean;
  /** As crias que ainda crescem, por quem as gerou. Refaz-se em cada instante: não se guarda. */
  private broods = new Map<number, Creature[]>(); private at = -1; private of: World | null = null;
  constructor(astray = false) { this.astray = astray; }
  save(): SavedFondness { return { told: this.told, days: this.days }; }
  static load(s: SavedFondness): Fondness { const f = new Fondness(); f.told = s.told; f.days = s.days; return f; }

  /** Quão perto está a cria que conta, de 0 a 1. Só lê o mundo. */
  near(w: World, c: Creature): number {
    if (!this.astray && !c.kids) return 0;
    if (this.at !== w.tick || this.of !== w) { this.at = w.tick; this.of = w; this.broods.clear(); for (const k of w.creatures) if (k.parent && w.suckles(k)) { const l = this.broods.get(k.parent); if (l) l.push(k); else this.broods.set(k.parent, [k]); } }
    let best = 0; const look = (l: readonly Creature[]): void => { for (const k of l) if (k !== c && k.health > 0) best = Math.max(best, 1 - Math.hypot(k.x - c.x, k.y - c.y) / NEARBY); };
    if (this.astray) { for (const [p, l] of this.broods) if (p !== c.id) look(l); } else look(this.broods.get(c.id) ?? []); return best;
  }
  /** O sinal bom deste pensamento. */
  sweet(w: World, c: Creature): number { const g = c.genome[G.fond]!; return g ? SWEET * g * this.near(w, c) : 0; }
}
