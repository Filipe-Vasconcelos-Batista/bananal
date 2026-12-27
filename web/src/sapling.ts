/** As árvores que ainda crescem: como se desenham pequenas, e o que se diz delas e da madeira que têm. */

/** Tamanho do desenho de uma árvore nova, em vezes o que terá quando for grande: um palmo de folhas ao princípio. */
export const shrunk = (size: number): number => 0.2 + 0.8 * Math.max(0, Math.min(1, size));
const pct = (v: number) => `${Math.round(v * 100)}%`;
/** Uma árvore nova, em palavras. `spare` é a parte da luz que apanha que lhe sobra para crescer. */
export function young(size: number, light: number, spare: number): string {
  const sun = light > 0.97 ? 'Nenhuma vizinha lhe tapa o sol.' : `Chega-lhe ${pct(light)} da luz: o resto tapam-no as vizinhas.`;
  return `Árvore nova, com ${pct(size)} do tamanho que há de ter. ${sun} ${spare < 0.005 ? 'Não lhe chega para o que já tem: vive das reservas, e se durar morre.' : `Da luz que apanha, sobra-lhe ${pct(spare)} para crescer.`} Só dá fruta quando for grande.`;
}
/** De que madeira é feita. `gene` é a pressa, de 0 a 1. */
export const timber = (gene: number): string => gene > 0.65 ? 'Tem madeira leve: cresce depressa e dura poucos anos.' : gene < 0.35 ? 'Tem madeira densa: cresce devagar e dura muitos anos.' : 'A madeira dela não é leve nem densa.';
