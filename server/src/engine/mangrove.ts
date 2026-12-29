/**
 * O mangal. Nas ilhas de sempre uma árvore só pega em terra, e a fruta que cairia sobre a água desaparece: vai com a corrente. Entre o que há para comer em terra e
 * quem vive no mar não há sítio nenhum onde os dois se encontrem.
 *
 * Aqui as árvores têm mais um gene, o `lodo`, que começa a zero: até que fundura aguentam ter as raízes dentro do mar. Uma semente que caia em água baixa pega se a
 * mãe lá aguentasse estar. Viver no sal paga-se em fruta, e paga-o também quem o tem e nasce em terra. Em troca não há nada escrito: há sítios vazios, com sol, e se
 * servem ou não vê-se depois. Se o mar subir ou descer, morre quem deixar de aguentar a fundura em que ficou.
 *
 * E a fruta que cai em água baixa fica a boiar ali. Na funda continua a ir com a corrente. Ninguém é levado a sair da água por isto: quem nada pode comer o que
 * bóia, como come algas, e se dali alguém passa à margem e da margem à terra é com ele.
 */
/** A fundura que aguenta quem tem o gene todo, em altura do relevo. O mar baixo vai até 0,14. */
export const REACH = 0.14;
/** Quanto rende o lodo do mar baixo, na escala da terra: nem boa nem má. */
export const MUD = 0.5;
/** Se uma árvore com este gene aguenta estar a esta fundura. Em seco aguentam todas. */
export const stands = (mud: number, depth: number): boolean => depth <= 0 || depth <= mud * REACH;
/** Notícia: quantas árvores têm de estar no mar para se dizer que há um mangal. */
export const GROVE = 8;
/** Num ano: as que pegaram no mar, a fruta que caiu na água, e a que alguém lá comeu. */
export type Tally = [took: number, fell: number, eaten: number];
/** Notícia: quantas árvores têm de ter pegado no mar, num ano, vindas de barrigas, e que parte delas tem de ser da mesma espécie. Só volta a ser notícia se passar a ser outra, e nunca antes de tantos anos. */
export const GARDEN = 30, OURS = 0.2, AGAIN = 10;
export interface Mangroves { told: boolean; year: Tally; last: Tally | null; /** quantas árvores do mar vieram este ano na barriga de cada espécie */ sowers?: Map<number, number>; /** a última espécie de que se disse que as planta, e em que ano */ gardener?: [species: number, year: number] }
export interface SavedMangroves extends Omit<Mangroves, 'sowers'> { sowers?: [species: number, trees: number][] }
/** Quem mais plantou neste ano, se é de dizer. */
export function gardeners(m: Mangroves, year: number): [species: number, trees: number, all: number] | null {
  const all = [...m.sowers ?? []].sort((a, b) => b[1] - a[1] || a[0] - b[0]), total = all.reduce((n, [, k]) => n + k, 0), top = all[0]; if (!top || total < GARDEN || top[1] < total * OURS) return null;
  return m.gardener && (m.gardener[0] === top[0] || year - m.gardener[1] < AGAIN) ? null : [top[0], top[1], total];
}
export const mangroves = (): Mangroves => ({ told: false, year: [0, 0, 0], last: null });
export const saveMangroves = (m: Mangroves): SavedMangroves => ({ told: m.told, year: [...m.year], last: m.last && [...m.last], ...(m.sowers?.size && { sowers: [...m.sowers] }), ...(m.gardener && { gardener: [...m.gardener] }) });
export const loadMangroves = (m: SavedMangroves): Mangroves => ({ told: m.told, year: [...m.year], last: m.last && [...m.last], ...(m.sowers && { sowers: new Map(m.sowers) }), ...(m.gardener && { gardener: [...m.gardener] }) });
