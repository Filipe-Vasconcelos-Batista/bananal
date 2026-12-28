/** O que a ficha diz de quem se prende ao fundo. A regra está em server/src/engine/anchor.ts. */
export interface Anchored { /** gene `prender`, de 0 a 1 */ gene: number; /** se está preso agora */ held: boolean }
export const holds = (a: Anchored): string => a.held ? 'Está preso ao fundo, e a corrente passa por ele.' : a.gene < 0.05 ? '' : 'Tem um pé que cola ao fundo do mar baixo. Agora anda à solta.';
