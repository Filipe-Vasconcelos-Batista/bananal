/**
 * O estrume. Até aqui a erva crescia igual onde ninguém vai e onde se come o dia inteiro. Agora cada casa de terra tem um alimento do chão, que começa
 * a 1 em todo o lado e vale o de sempre. Quem come uma planta leva parte dele na barriga, e deixa-o cair mais tarde, onde estiver. A conta é fechada: o
 * que cai num sítio saiu de outro. Só o mar faz diferença: o que cai na água perde-se, e o que se comeu no mar e cai em terra é um ganho.
 *
 * Num chão com mais alimento a erva cresce mais depressa e as árvores dão mais fruta, e num chão gasto é ao contrário. Nenhum bicho sente o estrume: vê a
 * erva, como sempre viu. E tem um preço: onde é fresco há mais carraças.
 *
 * Não se conta o que vai na carne. Quem caça em terra não leva nem devolve nada.
 */
/** Alimento do chão que vai em cada unidade de energia de uma planta. Comer uma casa de erva inteira gasta perto de um vigésimo do que lá há. */
export const MINERAL = 0.0016;
/** De quantos em quantos instantes cada bicho larga, e que parte do que leva: metade cai em menos de um quarto de dia. */
export const ROUND = 40, PART = 0.1;
/** O mais que cabe numa casa. O que já não cabe fica na barriga até ao sítio seguinte. */
export const MOST = 3;
/** Quanto do que falta ou sobra a terra acerta sozinha por dia, com a rocha a desfazer-se e a chuva a lavar. */
export const MENDS = 0.008;
/** O que resta fresco de um dia para o outro, e quanto tem de estar fresco numa casa para as carraças serem o mais que podem. */
export const STALE = 0.5, FOUL = 0.3;
/** Quanto mais depressa crescem as plantas numa casa com `v` de alimento: nada sem ele, o de sempre com 1, e nunca o dobro. */
export const lush = (v: number): number => 2 * v / (1 + v);
/** É notícia um pedaço de terra (8 casas por 8) com pelo menos isto, em média, no fim do ano. */
export const GARDEN = 1.5;

export interface Dung { /** o alimento do chão, por casa */ chem: Float32Array; /** o que caiu há pouco */ fresh: Float32Array; /** o que cada bicho leva, pelo número dele */ guts: Map<number, number>; /** o que se levou da terra, o que voltou a ela, o que se perdeu na água e, do que voltou, o que veio do mar: neste ano e no último completo */ year: Trade; last: Trade | null; told: boolean }
export type Trade = [taken: number, back: number, lost: number, /** entrou nas barrigas a comer no mar */ sea: number];
export type SavedDung = Omit<Dung, 'chem' | 'fresh' | 'guts'> & { chem: string; fresh: string; guts: [number, number][] };
export const noDung = (n: number): Dung => ({ chem: new Float32Array(n).fill(1), fresh: new Float32Array(n), guts: new Map(), year: [0, 0, 0, 0], last: null, told: false });

/** Alguém comeu `raw` de energia de plantas na casa `i`, ou no mar. */
export function swallow(d: Dung, id: number, i: number, raw: number, wet: boolean): void {
  let n = raw * MINERAL; if (wet) d.year[3] += n; else { n = Math.min(n, d.chem[i]!); d.chem[i]! -= n; d.year[0] += n; } d.guts.set(id, (d.guts.get(id) ?? 0) + n);
}
/** Alguém larga na casa `i` a parte `part` do que leva. */
export function drop(d: Dung, id: number, i: number, wet: boolean, part = PART): void {
  const had = d.guts.get(id); if (!had) return; let n = had * part; if (!wet) { n = Math.min(n, MOST - d.chem[i]!); if (n <= 0) return; d.chem[i]! += n; d.fresh[i]! += n; d.year[1] += n; } else d.year[2] += n;
  if (had - n < 1e-6) d.guts.delete(id); else d.guts.set(id, had - n);
}
/** Uma vez por dia: a terra acerta-se devagar, e o que era fresco seca. */
export function mend(d: Dung): void { const { chem, fresh } = d; for (let i = 0; i < chem.length; i++) { chem[i]! += MENDS * (1 - chem[i]!); if (fresh[i]) fresh[i] = fresh[i]! < 0.004 ? 0 : fresh[i]! * STALE; } }
/** Carraças a mais por o chão estar sujo, em vezes as do sítio com mais erva. */
export const foul = (fresh: number): number => Math.min(1, fresh / FOUL);
