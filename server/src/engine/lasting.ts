import { fate } from './atonce.ts';
import { G } from './genome.ts';
import type { Creature, World } from './world.ts';

/**
 * Durar. Um corpo estraga-se todos os dias, e o que o mantém de pé é refazer-se. Até aqui todos os do mesmo tamanho o faziam na mesma medida, e por isso duravam o mesmo.
 * O gene `durar` diz quanto trabalho a mais cada um põe nisso. Começa a zero em todos, que é a vida de sempre, sem custo nenhum.
 *
 * O gene tem dois lados, de −1 a 1. Abaixo de zero é a troca ao contrário: um corpo que se repara menos vive no mínimo metade, e gasta parado menos um décimo. É a vida de quem quase nunca chega a
 * velho e não ganha nada em pagar por isso.
 *
 * Quem se repara mais aguenta mais anos antes de morrer de velho, e gasta mais parado, todos os dias, desde que nasce. Paga mesmo que morra de fome em novo e nunca chegue a usar
 * os anos que comprou. Mais nada muda: não é mais forte, não sara mais depressa, e não chega a adulto nem mais cedo nem mais tarde.
 *
 * Os números. Num mamífero em descanso, desfazer e refazer as proteínas do corpo leva à volta de um quinto da energia: é essa a parte que aqui conta como reparar, e já está dentro do
 * que cada um gasta. Quem dura o dobro repara o dobro, e paga outro quinto. Na natureza a diferença entre bichos do mesmo peso é bem maior, mas chega para se ver.
 * Cada passo igual do gene aumenta a vida na mesma proporção, e o custo é sempre um quinto do que a vida cresceu.
 *
 * O ritmo (ver pace.ts) também estica a vida, mas de outra maneira: quem vive devagar gasta menos por dia e faz tudo mais devagar, e na vida inteira gasta o mesmo. Quem dura gasta mais por dia e mais
 * na vida inteira, e tem mais tempo para tudo. São contas separadas e multiplicam-se: com os dois genes no máximo vive-se quatro vezes mais, a gastar por dia seis décimos.
 *
 * A idade em que se fecham as ligações do cérebro (ver tuning.ts) é uma parte da vida de cada um, e por isso estica com ela, como já acontecia com o ritmo.
 */
/** Quantas vezes a vida de sempre dura quem tem o gene no máximo. */
export const LONGEST = 2;
/** A parte do gasto parado que já hoje vai para reparar o corpo. */
export const REPAIR = 0.2;
/** Quantas vezes a vida de sempre dura quem tem este gene: de metade, a −1, ao dobro, a 1. A zero dá 1, sem erro nenhum. */
export const lastsOf = (gene: number): number => LONGEST ** gene;
/** Quantas vezes o de sempre gasta parado. */
export const keepOf = (gene: number): number => 1 + REPAIR * (lastsOf(gene) - 1);

/**
 * Quando é notícia. Uma espécie com nome e pelo menos `MANY` bichos em que nove em cada dez podem viver mais `MUCH` vezes do que a média dos outros do mesmo tamanho, e por causa deste gene.
 * Os outros são todos os bichos das outras espécies que não fogem mais do que `NEARLY` do tamanho médio dela, e também têm de ser `MANY`. Tem de durar `DAYS` dias.
 */
export const MANY = 12, MUCH = 1.25, NEARLY = 0.1, WHOLE = 0.9, DAYS = 12;
export interface SavedLasting { told: boolean; days: number }
export interface Durable { species: number; total: number; /** quantos duram assim tanto */ long: number; /** quanto pode viver cada um em média, em instantes, e quanto podem os outros */ lives: number; others: number }

export class Lasting {
  told = false; days = 0;
  /** Só para experiências, e não se guarda: a vida e o gasto de cada um são os que manda o gene de outro bicho vivo, tirado ao acaso quando nasceu, e sempre o mesmo. */
  readonly astray: boolean; private lent = new WeakMap<Creature, number>();
  constructor(astray = false) { this.astray = astray; }
  save(): SavedLasting { return { told: this.told, days: this.days }; }
  static load(s: SavedLasting): Lasting { const l = new Lasting(); l.told = s.told; l.days = s.days; return l; }
  /** O gene que manda na vida e no gasto deste corpo. Não gasta a sorte da ilha. */
  of(w: World, c: Creature): number {
    if (!this.astray) return c.genome[G.last]!; let v = this.lent.get(c);
    if (v === undefined) { const all = w.creatures; this.lent.set(c, v = (all.length ? all[Math.floor(fate(w.seed, c.id, c.born, 0x30000000) * all.length)]! : c).genome[G.last]!); }
    return v;
  }
  /** A espécie que dura muito mais do que as outras do seu tamanho, ou null. Se houver várias, a que mais se afasta. Só olha. */
  longest(w: World): Durable | null {
    const kin = new Map<number, Creature[]>(); for (const c of w.creatures) { const k = kin.get(c.species); if (k) k.push(c); else kin.set(c.species, [c]); }
    let best: Durable | null = null;
    for (const [id, all] of kin) {
      if (all.length < MANY || !w.species.get(id)?.recognised || !all.some((c) => c.genome[G.last]! > 0)) continue;
      const size = all.reduce((t, c) => t + w.adult(c.genome), 0) / all.length; let n = 0, lives = 0, gene = 0;
      for (const c of w.creatures) if (c.species !== id && Math.abs(w.adult(c.genome) - size) <= NEARLY) { n++; lives += c.life; gene += lastsOf(this.of(w, c)); }
      if (n < MANY) continue; lives /= n; gene /= n;
      const long = all.filter((c) => c.life >= MUCH * lives && lastsOf(this.of(w, c)) >= MUCH * gene).length; if (long < WHOLE * all.length) continue;
      const own = all.reduce((t, c) => t + c.life, 0) / all.length; if (!best || own / lives > best.lives / best.others) best = { species: id, total: all.length, long, lives: own, others: lives };
    }
    return best;
  }
}
