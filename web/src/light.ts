/** A luz que as árvores disputam: como chega de cada uma, como se vê a copa, e o que a ficha diz. */

/** O que se sabe das contas de uma árvore, entre 0 e 1: a densidade da copa, a parte da luz que lhe chega, e o que faz com a que apanha. */
export interface Sunlit { crown: number; light: number; trunk: number; leaves: number; fruit: number; seeds: number }
/** Números por árvore, em centésimos. Escrito em server/src/frame.ts. */
export const LIGHT = 6;
/** As contas da árvore número `i`, ou nada nas ilhas em que não se disputa a luz. */
export function readLight(v: readonly number[] | null | undefined, i: number): Sunlit | null {
  const k = i * LIGHT; if (!v || v.length < k + LIGHT) return null;
  return { crown: v[k]! / 100, light: v[k + 1]! / 100, trunk: v[k + 2]! / 100, leaves: v[k + 3]! / 100, fruit: v[k + 4]! / 100, seeds: v[k + 5]! / 100 };
}
/** Folhas de uma copa, em cinco degraus: a do meio tem as oito de sempre. Nenhum é múltiplo de três, para a copa comida se despir por igual. */
const FRONDS = [5, 7, 8, 10, 13] as const;
export const THICK = FRONDS.length;
/** O degrau de uma copa do meio. */
export const MIDDLING = 2;
export const thickness = (crown: number): number => Math.min(THICK - 1, Math.max(0, Math.floor(crown * THICK)));
export const frondsOf = (step: number): number => FRONDS[step] ?? 8;
/** Tamanho da copa no desenho, em vezes a do meio. */
export const spread = (crown: number): number => 0.78 + 0.44 * crown;
/** Tamanho dos cachos, conforme a parte da luz que vai para fruta: nada em quem não dá nenhuma. */
export const laden = (fruit: number): number => fruit < 0.02 ? 0 : Math.min(1.25, Math.sqrt(fruit / 0.3));

const pct = (v: number) => `${Math.round(v * 100)}%`;
/** As contas de uma árvore, em palavras. */
export function budget(tall: number, s: Sunlit): string {
  const high = tall < 0.2 ? 'muito baixa' : tall < 0.4 ? 'baixa' : tall <= 0.6 ? 'de altura média' : tall <= 0.8 ? 'alta' : 'muito alta', thick = s.crown < 0.35 ? 'rala' : s.crown <= 0.65 ? 'média' : 'densa';
  const start = `Árvore ${high} (${Math.round(tall * 100)} em 100), de copa ${thick}. ${s.light > 0.97 ? 'Nenhuma vizinha lhe tapa o sol.' : `Chega-lhe ${pct(s.light)} da luz: o resto tapam-no as vizinhas.`}`;
  if (s.fruit + s.seeds < 0.005) return `${start} Não lhe chega para o tronco e para a copa, por isso agora não dá fruta nem sementes.`;
  const rest = s.seeds < 0.005 ? `${pct(s.fruit)} para fruta` : s.fruit < 0.005 ? `${pct(s.seeds)} para sementes leves, que o vento leva, e nada para fruta` : `${pct(s.fruit)} para fruta e ${pct(s.seeds)} para sementes leves`;
  return `${start} Da luz que apanha, gasta ${pct(s.trunk)} no tronco e ${pct(s.leaves)} na copa. Sobra ${rest}.`;
}
