/** O que a ficha diz de uma boca que coa a água. A regra está em server/src/engine/sieve.ts. */
export interface Sieving { /** gene `coar`, de 0 a 1 */ gene: number; /** quanto plâncton há aqui, de 0 a 1, ou null fora do mar */ soup: number | null }
export function sifts(s: Sieving): string {
  if (s.gene < 0.02) return '';
  const base = `A boca coa ${Math.max(1, Math.round(s.gene * 50))}% do plâncton da água por onde nada.`; if (s.soup === null) return `${base} Fora do mar não lhe serve de nada.`;
  return `${base} ${s.soup < 0.1 ? 'Aqui quase não há nenhum.' : s.soup < 0.5 ? 'Aqui há algum.' : 'Aqui há muito.'}`;
}
