import { G } from './genome.ts';
import type { Creature, World } from './world.ts';
import { across } from './round.ts';

/**
 * Nascer pronto ou por acabar, e largar as crias ou ficar com elas. São dois genes separados, a zero em todos ao princípio, e nenhum pede o outro.
 *
 * O corpo por acabar. Quem o tem a zero nasce feito, como sempre. Acima disso nasce com menos carne, e a mãe gasta menos nele na mesma medida: meia carne, metade
 * da energia. O que falta não vem do nada. Metade de tudo o que a cria recebe, da boca ou de quem lhe dê, vira corpo em vez de ir para as reservas, até estar feito.
 * O raio é o que essa carne deixa ter, pelos mesmos degraus de childhood.ts. Só tem crias quando o corpo estiver feito.
 * O preço: a comida que vira corpo não serve para viver, um corpo pequeno anda menos, guarda menos e é mais fácil de matar, e as crias próprias esperam por ele.
 *
 * Ficar. Quem tem o gene dá da sua energia à própria cria, pelas contas do cuidado (ver care.ts): só enquanto é cria, está perto e tem mais fome do que quem a gerou.
 * E sente quando a mordem perto dele, e de que lado está quem o faz, tanto mais quanto maior for o gene. O que faz com isso é com o cérebro dele, que nasce sem ligação
 * nenhuma a esses sentidos: pode ir morder, fugir ou não ligar.
 * O preço: a energia que dá, um décimo da qual se perde pelo caminho, e estar atento, que gasta todos os dias, haja crias ou não.
 *
 * A cria sente de que lado está quem a gerou, se viver e estiver perto. Nada a manda segui-lo.
 *
 * Todos pequenos. É uma variante, com nome próprio nas regras: `pequenos`. Que se nasce mais pequeno do que se fica é o que as coisas são, até nos peixes; quão pequeno
 * é que é de cada um. Com ela, quem tem o gene a zero nasce já com `SMALL` da carne, e no máximo com o vigésimo de sempre. O resto das contas é igual.
 * Quem não tem mãe (os primeiros, os que chegam de fora e os que nascem do nada) continua a aparecer feito.
 */
/** Com o gene no máximo nasce-se com um vigésimo da carne, que é pouco mais de um terço do comprimento. */
export const FEWEST = 0.05;
/** Onde todos nascem pequenos, a carne de quem tem o gene a zero: três décimos, que dão uns dois terços do comprimento. */
export const SMALL = 0.3;
/** Que parte da carne de adulto tem quem nasce com este gene, e que parte da energia do costume a mãe lhe dá. */
export const partBorn = (gene: number, /** a de quem tem o gene a zero */ most = 1): number => most - (most - FEWEST) * gene;
/** Do que recebe, a parte que vira corpo enquanto não estiver feito. */
export const BUILT = 0.5;
/** Onde com fome não se cresce (regra `medrar`): abaixo desta parte das reservas não se cresce nada, e só daqui para cima é que se cresce como sempre. */
export const BARE = 0.15, AMPLE = 0.45;
/** A parte do que come que vira corpo, com as reservas assim cheias. */
export const grows = (thrives: boolean, full: number): number => thrives ? BUILT * Math.max(0, Math.min(1, (full - BARE) / (AMPLE - BARE))) : BUILT;
/** Parte do gasto parado que custa estar atento às crias, com o gene no máximo. */
export const HEED = 0.05;
/** Até onde uma cria sente quem a gerou, e quem a gerou sente que a mordem. */
export const NEARBY = 240;
/** Quantos instantes dura o alarme depois de uma dentada. */
export const ALARM = 60;
/** Quando se conta que um bicho nasce por acabar, e que fica com as crias; em quantos bichos, e quantos dias tem de durar para ser notícia. */
export const UNDONE = 0.2, STAYS = 0.25, NURSERY = 12, NURSERY_DAYS = 12;
/** Quem gerou a cria mordida, a cria, quem a mordeu e quando. */
export type Alarm = [parent: number, kid: number, by: number, tick: number];
/** O primeiro de cada par é dos que nascem por acabar, o segundo dos que ficam. */
export interface SavedRaising { told: [boolean, boolean]; days: [number, number]; alarms: Alarm[]; /** só onde todos nascem pequenos */ small?: true; /** só onde com fome não se cresce */ thrives?: true }

export class Raising {
  told: [boolean, boolean] = [false, false]; days: [number, number] = [0, 0];
  /** Só para experiências, e não se guarda: o corpo com que cada um nasce é o que manda o gene de outro bicho ao acaso. */
  readonly astray: boolean;
  /** Se ninguém nasce feito. */
  small = false;
  /** Se com fome não se cresce. */
  thrives = false;
  /** Pela ordem em que aconteceram: a última dentada na cria de cada um. */
  private alarms = new Map<number, Alarm>();
  /** O que sente quem está a pensar: quem o gerou, e quem lhe morde a cria. Quão perto, de que lado e quanto à frente. */
  readonly parent: [near: number, side: number, ahead: number] = [0, 0, 0]; readonly threat: [near: number, side: number, ahead: number] = [0, 0, 0];
  constructor(astray = false) { this.astray = astray; }
  /** Com que parte da carne nasce quem tem este gene, aqui. */
  born(gene: number): number { return partBorn(gene, this.small ? SMALL : 1); }

  /** `by` mordeu `o`. Quem o gerou, se tiver o gene e `o` ainda for cria, fica avisado. */
  bitten(w: World, o: Creature, by: Creature): void {
    const p = w.byId.get(o.parent); if (!p || p === by || !p.genome[G.stay] || !w.suckles(o)) return;
    this.alarms.delete(p.id); this.alarms.set(p.id, [p.id, o.id, by.id, w.tick]); this.forget(w.tick);
  }
  private forget(tick: number): void { for (const [id, a] of this.alarms) { if (tick - a[3] <= ALARM) return; this.alarms.delete(id); } }
  /** Só lê o mundo: escreve no que é de quem está a pensar. */
  feel(w: World, c: Creature): void {
    this.parent.fill(0); this.threat.fill(0);
    if (w.suckles(c)) { const p = w.byId.get(c.parent); if (p && p.health > 0) toward(this.parent, c, p, 1 - Math.hypot(across(p.x - c.x), p.y - c.y) / NEARBY, 1); }
    else if (w.tending && c.genome[G.tend]! > 0) { const o = w.dearest(c); if (o) toward(this.parent, c, o, 1 - Math.hypot(across(o.x - c.x), o.y - c.y) / NEARBY, c.genome[G.tend]!); }
    const a = this.alarms.get(c.id); if (!a || w.tick - a[3] > ALARM) return;
    const kid = w.byId.get(a[1]), by = w.byId.get(a[2]); if (kid && by && by.health > 0) toward(this.threat, c, by, 1 - Math.hypot(across(kid.x - c.x), kid.y - c.y) / NEARBY, c.genome[G.stay]!);
  }
  save(tick: number): SavedRaising { return { told: [...this.told], days: [...this.days], alarms: [...this.alarms.values()].filter((a) => tick - a[3] <= ALARM).map((a) => [...a]), ...(this.small && { small: true as const }), ...(this.thrives && { thrives: true as const }) }; }
  static load(s: SavedRaising): Raising { const r = new Raising(); r.told = [...s.told]; r.days = [...s.days]; r.small = !!s.small; r.thrives = !!s.thrives; for (const a of s.alarms) r.alarms.set(a[0], [...a]); return r; }
}
/** Aponta um sentido para um bicho: quão perto, de que lado e quanto à frente. */
export function toward(out: [number, number, number], c: Creature, o: { x: number; y: number }, near: number, force: number): void {
  if (near <= 0) return; const dx = across(o.x - c.x), dy = o.y - c.y, d = Math.hypot(dx, dy) + 1e-6, cos = Math.cos(c.a), sin = Math.sin(c.a);
  out[0] = near * force; out[1] = (dy * cos - dx * sin) / d * force; out[2] = (dx * cos + dy * sin) / d * force;
}
