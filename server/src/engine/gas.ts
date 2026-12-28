import { SEASON, SIZE, YEAR } from './config.ts';

/**
 * O ar que guarda calor. Cada erupção deita gás, e esse gás deixa entrar o sol e segura o calor que ia sair. A cinza cai em meses, mas o gás fica muitos anos. Por isso o mesmo vulcão pode
 * arrefecer o mundo primeiro e aquecê-lo depois.
 *
 * Quem o tira é a chuva: gasta a rocha, e a rocha gasta prende o gás, que vai para o fundo do mar. Quanto mais gás há, mais quente está, e mais depressa ela se gasta. Quanto mais terra há fora de água,
 * mais rocha há para gastar. É um termóstato sem ninguém a mandar nele, e na Terra julga-se que foi assim que nunca ferveu nem ficou gelada para sempre.
 *
 * Um mundo com muitas erupções seguidas aquece durante gerações. Um que se cala arrefece devagar. Uma cordilheira nova também o arrefece. Isto soma-se às eras, que vão e voltam com a data: o gás não tem de
 * voltar a lado nenhum.
 */
/** O gás conta-se em vezes o de sempre, que é 1. Anos que a chuva demora a levar a maior parte do que há a mais. */
export const LASTS = 60;
/** O que as fendas do fundo do mar deitam sem ninguém dar por isso: só com isto, o ar acaba com menos de um terço do gás de sempre. */
export const SEEPS = 0.3;
/** O que deita uma erupção, por cada unidade de força. Num mundo maior há mais vulcões, e mais ar onde o gás se espalha. */
export const PUFFS = 0.45 / SIZE;
/** Quanto aquece cada vez que o gás dobra, e o mais que pode aquecer ou arrefecer. */
export const DOUBLES = 0.14, UTMOST = 0.6;
/** O calor muda em degraus deste tamanho, para a página não ter de repintar o chão a toda a hora. */
export const NOTCH = 0.02;
/** Quanto pode a terra que há fazer variar o que a chuva leva. */
export const BARE = 0.5, WIDE = 2;
/** A partir daqui já é notícia, e daqui para dentro já passou. */
export const SHOWS = 0.16, OVER = 0.06;
/** Quantas mudanças de degrau se guardam. */
const KEPT = 400;

export interface SavedGas { amount: number; land: number; path: [tick: number, warm: number][]; state: -1 | 0 | 1; blown: number }
/** Quanto aquece ou arrefece o mundo com este gás no ar. */
export const warmth = (amount: number): number => { const v = Math.max(-UTMOST, Math.min(UTMOST, DOUBLES * Math.log2(Math.max(1e-6, amount)))); return Math.round(v / NOTCH) * NOTCH || 0; };
/** O gás uma estação depois, com esta parte da terra que havia no princípio. */
export function season(amount: number, land: number): number {
  const rock = Math.min(WIDE, BARE + (1 - BARE) * land), step = SEASON / YEAR / LASTS; return Math.max(0.01, amount + step * (SEEPS - amount * rock));
}

export class Gas {
  amount = 1; land: number; path: [number, number][] = []; state: -1 | 0 | 1 = 0; /** o que as erupções deitaram desde que se abriu a conta */ blown = 0;
  constructor(land: number) { this.land = Math.max(1, land); }
  save(): SavedGas { return { amount: this.amount, land: this.land, path: this.path.map(([t, w]) => [t, w]), state: this.state, blown: this.blown }; }
  static load(s: SavedGas): Gas { const g = new Gas(s.land); g.amount = s.amount; g.path = s.path.map(([t, w]) => [t, w]); g.state = s.state; g.blown = s.blown; return g; }
  get warm(): number { return this.path.at(-1)?.[1] ?? 0; }
  puff(force: number): void { this.amount += PUFFS * force; this.blown += PUFFS * force; }
  /** Uma vez por estação. Diz se o mundo aqueceu, arrefeceu ou voltou ao que era de maneira que se note. */
  turn(tick: number, land: number): 'aquece' | 'arrefece' | 'volta' | null {
    this.amount = season(this.amount, land / this.land); const w = warmth(this.amount); if (w !== this.warm) { this.path.push([tick, w]); if (this.path.length > KEPT) this.path.shift(); }
    const now = w >= SHOWS ? 1 : w <= -SHOWS ? -1 : Math.abs(w) <= OVER ? 0 : this.state; if (now === this.state) return null; this.state = now; return now > 0 ? 'aquece' : now < 0 ? 'arrefece' : 'volta';
  }
}
