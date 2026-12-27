import { AREA, DAY } from './config.ts';
import { Rng } from './rng.ts';

/**
 * O parasita com duas casas. Vive primeiro num bicho qualquer, e só se reproduz na barriga de quem o comer. Dá a volta assim:
 *
 * 1. Um ovo está no chão ou na água, numa casa do mapa. Quem ali comer fruta, erva, folhas ou algas pode engoli-lo com elas.
 * 2. Dentro desse bicho fica uma larva. Cabe uma só. Gasta um pouco da energia dele e não faz mais nada: ali não se reproduz.
 * 3. Se o bicho morrer, a larva aguenta pouco tempo na carne. Se alguém a comer nesse tempo, seja quem o matou ou quem passou por lá, torna-se adulta
 *    dentro dele. Se ninguém a comer, acaba ali.
 * 4. Um adulto também gasta energia de quem o leva, e enquanto vive larga ovos onde ele estiver. Num bicho cabem vários.
 *
 * O parasita tem um gene só, `mexe`, de 0 a 1, que começa a zero: quanto a larva altera o corpo onde está. Rói-lhe a pele
 * e o músculo, e cada dentada que ele leva entra mais fundo. E custa: uma larva que mexe mais gasta mais do hospedeiro, que pode morrer de fome num sítio onde
 * ninguém o come a tempo. Nada aqui diz que um bicho assim é mais comido. Pode ser, ou pode só morrer mais cedo.
 *
 * A primeira versão deixava-o mais lento e com a vista mais curta. Medi-a em duas ilhas, e esses não eram mais caçados: quem mal anda também encontra menos gente.
 *
 * Os bichos não o sentem, nem a larva nem os ovos, e não há gene nenhum que lhe resista. Não é a doença que passa de uns para os outros (ver parasites.ts),
 * nem as carraças (ver cleaning.ts).
 */
/** Quanto a larva soma ao que o corpo gasta parado: só por lá estar, e por mexer o mais que pode. */
export const LARVA = 0.05, MEDDLES = 0.6;
/** Quanto mais fundo entra uma dentada em quem tem a larva que mexe o mais que pode: com 2, faz três vezes o mal de sempre. */
export const SOFTENS = 2;
/** Quanto cada adulto soma ao que o corpo gasta parado, e quantos cabem num bicho. */
export const WORM = 0.05, ROOM = 4;
/** Quanto dura um adulto, um ovo no chão, e uma larva na carne de um morto. */
export const LIVES = DAY * 4, KEEPS = DAY * 3, FRESH = DAY / 12;
/** De quantos em quantos instantes cada adulto larga ovos. */
export const LAYS = 40;
/** Probabilidade de engolir um ovo, por unidade de energia comida onde os há: com uma banana madura é perto de metade. */
export const SWALLOWS = 0.01;
/** De uma geração para a outra, com que probabilidade muda o gene, e quanto. */
export const CHANCE = 0.5, STEP = 0.12;
/** Quantos ovos chegam de fora, e com que probabilidade por dia, depois de se acabar. Vêm todos com o gene a zero. */
export const COME = 80 * AREA, RETURNS = 0.1;
/** Notícia: quanto mexem em média as larvas, e em quantos bichos têm de estar. */
export const MEDDLER = 0.3, HOSTS = 15;

/** Num ano: larvas que entraram num bicho, bichos que morreram com uma, e adultos que vieram da carne deles. */
export type Rounds = [entered: number, died: number, grown: number];
export type Worm = [meddles: number, until: number];
export interface SavedLodgers { rng: [number, number, number, number]; told: boolean; larvae: [id: number, meddles: number][]; worms: [id: number, all: Worm[]][]; eggs: [tile: number, meddles: number, until: number][]; year: Rounds; last: Rounds | null }

export class Lodgers {
  rng: Rng; told = false;
  /** Quem tem uma larva, e quanto ela mexe. */
  readonly larvae = new Map<number, number>();
  /** Quem tem adultos na barriga. */
  readonly worms = new Map<number, Worm[]>();
  /** Os ovos, por casa do mapa. Os que caem por cima de outros tapam-nos. */
  readonly eggs = new Map<number, Worm>();
  year: Rounds = [0, 0, 0]; last: Rounds | null = null;
  /** Só para as experiências: mexer custa o mesmo e não muda nada no corpo; e o gene fica como está. Não se guardam. */
  idle: boolean; frozen = false;
  constructor(seed: number, idle = false) { this.rng = new Rng(seed ^ 0x5bd1e995); this.idle = idle; }

  /** Quantas vezes o mal de sempre lhe faz uma dentada. */
  flesh(id: number): number { return this.idle ? 1 : 1 + SOFTENS * (this.larvae.get(id) ?? 0); }
  /** O que somam ao que o corpo gasta parado, em partes disso. */
  toll(id: number): number { const m = this.larvae.get(id); return (m === undefined ? 0 : LARVA + MEDDLES * m) + WORM * (this.worms.get(id)?.length ?? 0); }

  /** Alguém comeu `raw` de energia de plantas nesta casa. `luck` é um número dele, entre 0 e 1. */
  swallow(id: number, tile: number, raw: number, tick: number, luck: number): void {
    const egg = this.eggs.get(tile); if (!egg || egg[1] <= tick || this.larvae.has(id) || luck >= 1 - Math.exp(-SWALLOWS * raw)) return;
    this.larvae.set(id, egg[0]); this.year[0]++;
  }
  /** Morreu. Devolve quanto mexia a larva que tinha, que fica na carne, ou nada. Os adultos morrem com ele. */
  leave(id: number): number | undefined { const m = this.larvae.get(id); if (m !== undefined) this.year[1]++; this.larvae.delete(id); this.worms.delete(id); return m; }
  /** Alguém comeu carne com uma larva ainda viva. */
  arrive(id: number, meddles: number, tick: number): boolean {
    let all = this.worms.get(id); if (!all) this.worms.set(id, all = []); if (all.length >= ROOM) return false; all.push([meddles, tick + LIVES]); this.year[2]++; return true;
  }
  lay(tile: number, meddles: number, tick: number): void {
    const { rng } = this, m = this.frozen || !rng.chance(CHANCE) ? meddles : Math.max(0, Math.min(1, meddles + rng.gauss() * STEP)); this.eggs.set(tile, [m, tick + KEEPS]);
  }
  /** Um instante. `at` diz em que casa está um bicho. */
  step(tick: number, at: (id: number) => number): void {
    for (const [id, all] of this.worms) {
      if ((tick + id) % LAYS) continue; const left = all.filter((w) => w[1] > tick); if (!left.length) { this.worms.delete(id); continue; } if (left.length < all.length) this.worms.set(id, left);
      // Os ovos de todos caem juntos, e na casa ficam os de um deles, à sorte.
      this.lay(at(id), this.rng.pick(left)[0], tick);
    }
    if (tick % DAY === 0) for (const [k, e] of this.eggs) if (e[1] <= tick) this.eggs.delete(k);
  }
  get gone(): boolean { return !this.larvae.size && !this.worms.size && !this.eggs.size; }
  /** Vêm ovos de fora, nas patas ou nos dejetos de quem passa, e caem nestas casas. */
  scatter(tiles: readonly number[], tick: number): void { for (const t of tiles) this.eggs.set(t, [0, tick + KEEPS]); }
  /** Quanto mexem em média as larvas de agora. */
  mean(): number { let s = 0; for (const m of this.larvae.values()) s += m; return this.larvae.size ? s / this.larvae.size : 0; }

  save(): SavedLodgers { return { rng: [...this.rng.s], told: this.told, larvae: [...this.larvae], worms: [...this.worms].map(([id, all]) => [id, all.map((w): Worm => [...w])]), eggs: [...this.eggs].map(([k, e]) => [k, ...e]), year: [...this.year], last: this.last && [...this.last] }; }
  static load(s: SavedLodgers): Lodgers {
    const l = new Lodgers(0); l.rng = new Rng(s.rng); l.told = s.told; for (const [id, m] of s.larvae) l.larvae.set(id, m); for (const [id, all] of s.worms) l.worms.set(id, all.map((w): Worm => [...w])); for (const [k, m, until] of s.eggs) l.eggs.set(k, [m, until]); l.year = [...s.year]; l.last = s.last && [...s.last]; return l;
  }
}
