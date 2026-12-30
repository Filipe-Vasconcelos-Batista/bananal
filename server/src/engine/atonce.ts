import type { Swarm } from './insects.ts';
import type { Hole } from './burrows.ts';
import type { Buried } from './larder.ts';
import { NO } from './genome.ts';
import type { Creature, World } from './world.ts';
import { across } from './round.ts';

/**
 * Decidir ao mesmo tempo. Sem esta regra os bichos vivem à vez, pela ordem da lista, que é a da idade: quem vem depois já vê o que os primeiros
 * fizeram nesse mesmo instante, e a fruta que os dois alcançavam já lá não está. Com ela, cada instante tem três partes:
 *
 * 1. O corpo de cada um: o veneno, a barriga, o leite e o sono.
 * 2. Todos sentem e decidem sobre o mesmo mundo. Aqui não se mexe em nada que outro possa ver, nem se gasta a sorte da ilha: o que cada um decide
 *    fica guardado à parte, e só passa a valer quando já todos decidiram. É a única parte que se pode repartir por processadores.
 * 3. Todos agem. Primeiro andam todos, depois todos tocam no que está ao alcance, e só no fim se resolve o que mais do que um quis.
 *
 * Ganha quem lá chega primeiro: o caminho que lhe faltava no princípio do instante, a dividir pela velocidade que teve mesmo. Quem já lá estava não
 * tinha caminho nenhum por andar. Num empate certo a fruta e a carne repartem-se, e o que não se reparte tira-se à sorte da ilha. A ordem da lista não conta.
 */
/** O que um bicho fez neste instante, entre andar e tocar nas coisas. Fora desta regra há um só, que passa de uns para os outros. */
export interface Stride {
  /** onde estava antes de andar */ x: number; y: number; air: boolean; ford: boolean; wet: boolean; swim: number; force: number; upkeep: number; saved: number; burying: boolean;
  /** em quem tocou, a temperatura à volta, e com quem pode ter crias */ touching: number; warmers: number; outside: number; near: Creature[] | null; mate: Creature | null; /** se já surpreendeu alguém neste instante */ sprung: boolean;
}
export const stride = (): Stride => ({ x: 0, y: 0, air: false, ford: false, wet: false, swim: 0, force: 0, upkeep: 0, saved: 0, burying: false, touching: 0, warmers: 0, outside: 0, near: null, mate: null, sprung: false });

/** Que parte do instante demorou a chegar: 0 se não lhe faltava caminho nenhum. */
export const arrival = (path: number, speed: number): number => path <= 0 ? 0 : path / Math.max(speed, 1e-9);
/** Um número ao acaso entre 0 e 1 que sai do bicho e da data. É dele: tanto faz por que ordem se pergunta, e não gasta a sorte da ilha. */
export function fate(seed: number, id: number, tick: number, what: number): number {
  let h = Math.imul(seed ^ Math.imul(id, 0x85ebca6b) ^ Math.imul(what + 1, 0x27d4eb2f), 0x9e3779b1) ^ Math.imul(tick, 0xc2b2ae35);
  h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 13, 0x297a2d39); return ((h ^ h >>> 16) >>> 0) / 4294967296;
}

type Want = 'comer' | 'enterrar' | 'enxame' | 'desenterrar';
/** `what` é o número do alimento, o enxame ou o fruto enterrado. */
interface Claim { t: number; c: Creature; want: Want; what: number | Swarm | Buried; lands: boolean; done: boolean }
interface Bite { t: number; c: Creature; o: Creature; grip: number; even: number; inside: boolean; first: boolean; worth: number }
interface Entry { t: number; c: Creature; o: Hole }
interface Milk { p: Creature; c: Creature; give: number; most: number }
type Bag = Record<number | string, number>;

export class AtOnce {
  /** Disputas a sério pelo que não chega para todos, e quantas foram empates certos. Só para medir, e não se guarda. */
  readonly met = { all: 0, ties: 0, /** o que se tirou a mais, por todos juntos quererem mais do que havia */ over: 0 };
  private strides: Stride[] = []; private outs: Float32Array[] = [];
  private claims: Claim[] = []; private bites: Bite[] = []; private entries: Entry[] = []; private catches: { t: number; c: Creature; o: Creature }[] = []; private milk: Milk[] = [];
  private bags: Bag[] = []; private keys: (number | string)[] = []; private sums: number[] = [];

  instant(w: World): void {
    const n = w.creatures.length; while (this.strides.length < n) { this.strides.push(stride()); this.outs.push(new Float32Array(NO)); }
    this.bodies(w, n); this.decide(w, n); this.settle(w, n); this.act(w, n);
  }
  /** O que se passa dentro de cada um, antes de olhar à volta. */
  private bodies(w: World, n: number): void {
    const all = w.creatures;
    for (let i = 0; i < n; i++) { const c = all[i]!; if (c.health > 0 && !(c.dose && w.sicken(c)) && w.stomach) w.digest(c); }
    if (w.care || w.raising) { for (let i = 0; i < n; i++) if (all[i]!.health > 0 && w.suckles(all[i]!)) w.nurse(all[i]!); this.suckle(w); }
    if (w.sleep) for (let i = 0; i < n; i++) if (all[i]!.health > 0) w.slumber(all[i]!, w.sleep);
  }
  /** Só lê o que é de todos. Cada bicho escreve no que é só dele e no seu lugar de `outs`. */
  decide(w: World, n: number): void {
    // Contas que se fazem uma vez por instante e servem a todos: ficam feitas antes.
    w.foresee(); const all = w.creatures;
    for (let i = 0; i < n; i++) { const c = all[i]!; if (c.health > 0 && !c.asleep && w.thinks(c)) w.consider(c, this.outs[i]!); }
  }
  /** Já todos decidiram: passa a valer. */
  private settle(w: World, n: number): void {
    for (let i = 0; i < n; i++) { const c = w.creatures[i]!; if (c.health <= 0) continue; if (c.asleep) c.out.fill(0); else if (w.thinks(c)) c.out.set(this.outs[i]!); }
    w.note();
  }
  private act(w: World, n: number): void {
    const all = w.creatures, s = this.strides, live = (each: (c: Creature, s: Stride) => void) => { for (let i = 0; i < n; i++) if (all[i]!.health > 0) each(all[i]!, s[i]!); };
    live((c, s) => w.move(c, s)); this.pay(); this.settleIn(w);
    live((c, s) => w.act(c, s)); this.pay(); this.serve(w);
    for (const x of this.inTurn(w, this.catches)) if (x.c.plague && !x.o.plague) w.expose(x.c, x.o);
    this.catches.length = 0;
    live((c, s) => w.endure(c, s)); live((c, s) => w.breed(c, s));
    // As dentadas ficam para o fim: quem morre neste instante ainda fez o que tinha decidido, e dois que se mordem mordem-se os dois.
    for (const x of this.inTurn(w, this.bites)) w.wound(x.c, x.o, x.grip, x.even, x.inside, x.first, x.worth);
    this.bites.length = 0;
  }

  /** Quando chegou a este sítio, que alcança a esta distância. */
  private when(c: Creature, s: Stride, x: number, y: number, reach: number): number { return arrival(Math.hypot(across(x - s.x), y - s.y) - reach, Math.hypot(across(c.x - s.x), c.y - s.y)); }
  want(c: Creature, s: Stride, want: Want, what: number | Swarm | Buried, x: number, y: number, reach: number, lands = false): void { this.claims.push({ t: this.when(c, s, x, y, reach), c, want, what, lands, done: false }); }
  bite(c: Creature, s: Stride, o: Creature, grip: number, even: number, inside: boolean, first: boolean, worth: number): void { this.bites.push({ t: this.when(c, s, o.x, o.y, c.r + o.r + 3), c, o, grip, even, inside, first, worth }); }
  touch(c: Creature, s: Stride, o: Creature): void { this.catches.push({ t: this.when(c, s, o.x, o.y, c.r + o.r + 6), c, o }); }
  enter(c: Creature, s: Stride, o: Hole, reach: number): void { this.entries.push({ t: this.when(c, s, o.x, o.y, reach), c, o }); }
  drink(p: Creature, c: Creature, give: number, most: number): void { this.milk.push({ p, c, give, most }); }
  /** Tira uma parte do que é de todos e chega para muitos, como a erva de uma casa. Todos veem o que lá estava, e só no fim se desconta. */
  owe(bag: object, key: number | string, n: number): void { this.bags.push(bag as Bag); this.keys.push(key); this.sums.push(n); }
  private pay(): void {
    const { bags, keys, sums } = this;
    for (let i = 0; i < bags.length; i++) { const b = bags[i]!, k = keys[i]!, left = b[k]! - sums[i]!; if (left < 0) this.met.over -= left; b[k] = left < 0 ? 0 : left; }
    bags.length = keys.length = sums.length = 0;
  }

  /** Por alvo, e em cada alvo por ordem de chegada. Quem chegou ao mesmo tempo é baralhado com a sorte da ilha. */
  private inTurn<T extends { t: number; c: Creature; o: { id: number } }>(w: World, list: T[]): T[] {
    if (list.length < 2) return list; list.sort((a, b) => a.o.id - b.o.id || a.t - b.t || a.c.id - b.c.id);
    for (let i = 0, j = 0; i < list.length; i = j) { for (j = i + 1; j < list.length && list[j]!.o.id === list[i]!.o.id && list[j]!.t === list[i]!.t;) j++; if (j - i > 1) this.shuffle(w, list, i, j); }
    return list;
  }
  private shuffle<T>(w: World, list: T[], from: number, to: number): void { for (let k = to - 1; k > from; k--) { const r = from + w.rng.int(k - from + 1), x = list[k]!; list[k] = list[r]!; list[r] = x; } }
  /** Os lugares que há em cada toca são de quem chega primeiro. */
  private settleIn(w: World): void { for (const { c, o } of this.inTurn(w, this.entries)) w.moveIn(c, o); this.entries.length = 0; }
  /** Várias crias da mesma mãe bebem todas do que ela tinha. Juntas, nunca a deixam mais fraca do que a mais fraca delas. */
  private suckle(w: World): void {
    const by = new Map<Creature, [sum: number, most: number]>(); for (const m of this.milk) { const s = by.get(m.p); if (s) { s[0] += m.give; s[1] = Math.max(s[1], m.most); } else by.set(m.p, [m.give, m.most]); }
    for (const m of this.milk) { const [sum, most] = by.get(m.p)!; w.feed(m.p, m.c, sum > most ? m.give * most / sum : m.give); } this.milk.length = 0;
  }
  /** A fruta, a carne, os enxames e o que está enterrado, por ordem de chegada. Quem já ficou cheio com o que apanhou antes deixa o resto a quem vinha atrás. */
  private serve(w: World): void {
    const q = this.claims; q.sort((a, b) => a.t - b.t || a.c.id - b.c.id); if (!q.length) return;
    const wanted = new Map<Claim['what'], number>(); for (const a of q) wanted.set(a.what, (wanted.get(a.what) ?? 0) + 1); for (const k of wanted.values()) if (k > 1) this.met.all++;
    for (let i = 0; i < q.length; i++) {
      const a = q[i]!; if (a.done) continue; if (wanted.get(a.what) === 1) { w.take(a.c, a.want, a.what, a.lands); continue; }
      const level = [a]; for (let j = i + 1; j < q.length && q[j]!.t === a.t; j++) if (q[j]!.what === a.what) level.push(q[j]!);
      for (const b of level) b.done = true; const able = level.filter((b) => w.able(b.c, b.want, b.what)); if (able.length > 1) this.met.ties++;
      if (able.length > 1 && able.every((b) => b.want === 'comer')) this.share(w, able, a.what as number);
      else { if (able.length > 1) this.shuffle(w, able, 0, able.length); for (const b of able) w.take(b.c, b.want, b.what, b.lands); }
    }
    q.length = 0;
  }
  /** Um empate certo: cada um come a sua parte, e o que não couber a algum fica no chão. */
  private share(w: World, who: Claim[], i: number): void {
    const kind = w.fk[i]!, left = w.fl[i]!; let rest = 0;
    for (const { c, lands } of who) { w.fk[i] = kind; w.fl[i] = left / who.length; w.eat(c, i, lands, 1 / who.length); if (w.fk[i]) rest += w.fl[i]!; }
    if (rest > 0) { w.fk[i] = kind; w.fl[i] = rest; }
  }
}
