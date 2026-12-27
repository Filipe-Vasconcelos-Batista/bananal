import { DAY } from './config.ts';
import { FAMILIES, ROUND, fade, type Hunch } from './insects.ts';

/**
 * A fruta venenosa. Uma árvore pode pôr na fruta uma substância que faz mal a quem a come. É matéria: vai da fruta para o corpo que a comeu, fica lá
 * algum tempo e desfaz-se aos poucos. Enquanto lá está faz mal, conforme a que há para o tamanho do corpo: um grande aguenta mais do que um pequeno. E
 * quem o morder leva parte dela na boca, e quem lhe comer a carne leva o resto. Uma árvore, quem a come e quem caça ficam assim ligados.
 *
 * A árvore tem um gene, `veneno` (ver flora.ts), que começa a zero em todas e se paga em fruta. O bicho tem outro, `figado` (ver genome.ts), que começa a
 * zero e se paga todos os dias: tira a maior parte do mal, mas não tira o veneno do corpo. Quem resiste anda por isso com ele às costas.
 * Não é o veneno das dentadas (ver attacks.ts): esse faz-se na boca de quem morde, e o antídoto contra ele não serve para este.
 *
 * Nada diz a ninguém qual é a fruta que faz mal. Cada um guarda uma opinião sobre as seis cores que distingue, pelo que ganhou e pelo mal que lhe veio, e
 * sente a que tem da fruta mais próxima. A cor da fruta é a da árvore, que é um gene à parte: pode avisar, ou não. De quem se comeu também fica a
 * cor, onde os bichos se lembram uns dos outros. Não há prémio para a árvore nem reação escrita para o bicho.
 */
/** Saúde que tira por instante uma fruta normal toda venenosa a um corpo do meio, enquanto lá está inteira. Um corpo recupera 0,002 se tiver comido. */
export const HARM = 0.0015;
/** Ao fim de quanto tempo resta um terço do que se comeu, e abaixo de quanto já não há nada. */
export const LINGER = DAY / 2, TRACE = 0.001;
/** Parte do mal que o fígado todo tira, e o que ele soma ao que o corpo gasta parado. */
export const SPARES = 0.9, LIVER_KEEP = 0.2;
/** Parte do veneno de um corpo que vai na boca de quem o morder até à morte. O resto fica na carne. */
export const SIP = 0.3;
/** Quanto ensina uma fruta inteira, e a energia que pesa tanto na opinião como a saúde toda. */
export const LESSON = 0.3, DEAR = 200;
/** Notícia: que parte do veneno tinha de ter vindo de outros corpos. */
export const MOSTLY = 0.5;

/** O que aguenta um corpo deste raio, em vezes o do meio. */
export const bulk = (r: number): number => (r / 9) ** 1.5;
/** A saúde que uma quantidade tira por instante. */
export const hurts = (n: number, r: number, liver: number): number => HARM * n / bulk(r) * (1 - SPARES * liver);
/** A que há de tirar ao todo, até se desfazer, se nada o curar. */
export const costs = (n: number, r: number, liver: number): number => hurts(n, r, liver) * LINGER;
/** O que ficou de uma refeição, de −1 a 1: o que alimentou contra o mal que vai fazer. */
export const verdict = (meal: number, harm: number): number => { const good = Math.max(0, meal), bad = harm * DEAR; return good + bad > 0 ? (good - bad) / (good + bad) : 0; };

/** O que um corpo leva: quanto, a parte que veio de outros corpos, e a espécie do último que mordeu e o tinha. */
export type Load = [n: number, flesh: number, from: string];
export interface SavedPoison { told: boolean; loads: [id: number, ...Load][]; views: [id: number, v: Hunch][]; /** o veneno e a cor de cada pedaço de carne, por ordem */ meat: number[] }

export class Poison {
  told = false;
  readonly loads = new Map<number, Load>();
  readonly views = new Map<number, Hunch>();
  /** A opinião que tem da fruta mais próxima o bicho que está a sentir. */
  opinion = 0;
  /** Só para experiências: o veneno de cada fruta é o de outra árvore à sorte, e a cor não diz nada. */
  astray: boolean;
  constructor(astray = false) { this.astray = astray; }

  of(id: number): number { return this.loads.get(id)?.[0] ?? 0; }
  /** Entra no corpo. `flesh` diz se veio de outro corpo, e `from` a espécie dele, se se sabe: da carne no chão não se sabe. */
  take(id: number, n: number, flesh = false, from = ''): void {
    if (n <= 0) return; let l = this.loads.get(id); if (!l) this.loads.set(id, l = [0, 0, '']);
    l[0] += n; if (flesh) l[1] += n; if (from) l[2] = from;
  }
  /** Uma dentada que tirou a parte `lost` da saúde. Devolve o que foi na boca. */
  sip(id: number, lost: number): number { const l = this.loads.get(id); if (!l || lost <= 0) return 0; const part = SIP * Math.min(1, lost), n = l[0] * part; l[0] -= n; l[1] *= 1 - part; return n; }
  /** Um instante: desfaz-se um pouco. Devolve a saúde que tirou. */
  wear(id: number, r: number, liver: number): number {
    const l = this.loads.get(id); if (!l) return 0; const harm = hurts(l[0], r, liver); l[0] *= 1 - 1 / LINGER; l[1] *= 1 - 1 / LINGER; if (l[0] < TRACE) this.loads.delete(id); return harm;
  }
  learn(id: number, family: number, felt: number, part: number): void { let v = this.views.get(id); if (!v) this.views.set(id, v = new Array<number>(FAMILIES).fill(0)); v[family]! += LESSON * part * (felt - v[family]!); }
  view(id: number, family: number): number { return this.views.get(id)?.[family] ?? 0; }
  /** Vai-se esquecendo ao ritmo com que se esquecem os enxames. */
  forget(tick: number): void { if (tick % ROUND === 0) for (const v of this.views.values()) fade(v); }
  /** Morreu: devolve o que tinha no corpo. */
  leave(id: number): Load | undefined { const l = this.loads.get(id); this.loads.delete(id); this.views.delete(id); return l; }

  save(meat: number[]): SavedPoison { return { told: this.told, loads: [...this.loads].map(([id, l]) => [id, ...l]), views: [...this.views].map(([id, v]) => [id, [...v]]), meat }; }
  static load(s: SavedPoison): Poison { const p = new Poison(); p.told = s.told; for (const [id, ...l] of s.loads) p.loads.set(id, l); for (const [id, v] of s.views) p.views.set(id, [...v]); return p; }
}
/** Só para as experiências: um número à sorte que é sempre o mesmo para a mesma fruta, e não gasta a sorte da ilha. */
export function lot(seed: number, born: number, x: number, y: number, n: number): number {
  let h = Math.imul(born ^ seed, 0x9e3779b1) ^ Math.imul(Math.round(x * 64), 0x85ebca6b) ^ Math.imul(Math.round(y * 64), 0xc2b2ae35); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 13, 0x297a2d39); return ((h ^ h >>> 16) >>> 0) % n;
}
