/**
 * Caçar em companhia. O mal que vários fazem a morder o mesmo bicho já se soma, com ou sem esta regra. O que falta é saber que alguém parecido
 * comigo anda a morder, e para que lado, e que a carne não seja toda de quem chega primeiro. Dá-se isso, e mais nada: não há bandos, nem papéis,
 * nem prémio por serem dois. Parecido é ter a mesma cor, das seis que os bichos distinguem, e nunca a espécie nem o parentesco.
 */
/** Instantes durante os quais se nota que alguém está a morder: um segundo a 1×. */
export const BITING = 30;
/** Os últimos momentos de uma presa: conta como tendo ajudado quem a mordeu nestes instantes. São dois segundos. */
export const LAST = 60;
/** Instantes em que a carne é só de quem ajudou: cinco segundos, que chegam para dar a volta e voltar. Depois é de quem a apanhar. */
export const FIRST = 150;
/** É notícia, uma só vez, uma presa pelo menos tantas vezes mais comprida do que qualquer dos que a derrubaram, se forem de espécies com nome. No primeiro ano a ilha está só a encher, e não conta. */
export const GIANT = 1.5;

/** Quem mordeu este bicho, e quando foi a última vez, por ordem de chegada. */
export type Bites = [id: number, tick: number][];
/** Toma nota de uma dentada, e esquece as que já não contam. */
export function noteBite(b: Bites, id: number, tick: number): void {
  let j = 0, mine = false; for (const x of b) { if (x[0] === id) { x[1] = tick; mine = true; } if (tick - x[1] < LAST) b[j++] = x; }
  b.length = j; if (!mine) b.push([id, tick]);
}
export const lately = (b: Bites, tick: number): number[] => b.filter((x) => tick - x[1] < LAST).map((x) => x[0]);

/** O que a ilha guarda: de quem é por agora a carne de cada morto, se a notícia já saiu, e as mortes por dentada de um só e de vários, neste ano e no que acabou. */
export interface Company { claims: [dead: number, tick: number, who: number[]][]; told: boolean; kills: [alone: number, shared: number]; last: [number, number] | null }
export const noCompany = (): Company => ({ claims: [], told: false, kills: [0, 0], last: null });
export const copyCompany = (c: Company): Company => ({ claims: c.claims.map(([d, t, who]) => [d, t, [...who]]), told: c.told, kills: [...c.kills], last: c.last && [...c.last] });
/** Percentagem das mortes por dentada do último ano completo em que morderam pelo menos dois. */
export const sharedPart = (c: Company | null): number | null => { const v = c?.last, n = v ? v[0] + v[1] : 0; return n ? Math.round(v![1] / n * 100) : null; };
/** Uma caçada de vários que se vê agora, só para mostrar: a presa, onde está ou onde caiu, e quem a morde. */
export interface Hunt { id: number; x: number; y: number; r: number; tick: number; who: number[] }
/** Quanto tempo uma caçada fica à vista depois da última dentada, e a saúde abaixo da qual a presa corre mesmo perigo: muitos mordiscam-se sem consequência, e isso não se mostra. */
export const SHOWN = 45, PERIL = 0.5;
