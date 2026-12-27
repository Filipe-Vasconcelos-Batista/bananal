/** As mós: o que a ficha diz dos dentes de moer. As contas estão em server/src/engine/mills.ts. */
export interface Molars { /** o gene, de 0 a 1 */ gene: number; /** a parte da rijeza da erva que esta boca sente */ feels: number; /** o que somam ao gasto parado, e a parte da dentada que lhe fica */ upkeep: number; bite: number }
const pct = (v: number): string => `${Math.round(v * 100)}%`;
export const grinds = (m: Molars): string => m.gene < 0.005 ? 'Não tem mós: sente a erva tão rija como ela é.'
  : `Tem ${m.gene < 0.15 ? 'umas mós pequenas' : m.gene < 0.4 ? 'mós' : 'mós grandes'}, e a erva rija parece-lhe ter ${pct(m.feels)} da rijeza que tem. Gasta por elas mais ${(m.upkeep * 100).toFixed(1).replace('.', ',')}% parado, e a dentada noutro bicho faz ${pct(m.bite)} do mal.`;
