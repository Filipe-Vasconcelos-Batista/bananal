/** O que a ficha diz de quanto um corpo pode durar. A regra está em server/src/engine/lasting.ts. */
export interface Lasts { /** gene `durar`, de 0 a 1 */ gene: number; /** anos que pode viver */ lives: number; /** os que podia viver sem o gene */ usual: number; /** o que gasta a mais parado por se reparar, em parte do que gastava sem isso */ costs: number }
const pt = (v: number): string => v.toFixed(1).replace('.', ',');
export const endures = (l: Lasts): string => l.gene < 0.005 ? `Se nada o matar antes, morre de velho perto dos ${pt(l.lives)} anos.`
  : `O corpo dele repara-se mais do que o costume: se nada o matar antes, pode chegar aos ${pt(l.lives)} anos, em vez de ${pt(l.usual)}. Paga-o todos os dias, com mais ${Math.max(1, Math.round(l.costs * 100))}% do que gasta parado.`;
