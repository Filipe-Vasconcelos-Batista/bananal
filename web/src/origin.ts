/** Uma espécie do princípio, quando nasceu, e quantas das vivas descendem dela. */
export interface Root { name: string; born: number; n: number }
const YEAR = 14400, FEW = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
/** De quantos bichos descendem todas as espécies vivas. Só se conta a linha das mães, e só há o que contar com pelo menos duas espécies. */
export function origin(roots: Root[]): string {
  const all = roots.reduce((s, r) => s + r.n, 0), first = roots[0]; if (!first || all < 2) return '';
  const year = (r: Root) => Math.floor(r.born / YEAR) + 1;
  if (roots.length === 1) return `As ${all} espécies vivas descendem todas de um só bicho, o primeiro dos ${first.name}, do ano ${year(first)}.`;
  if (first.n === 1) return `As ${all} espécies vivas ainda não têm nenhum antepassado em comum, pela linha das mães.`;
  return `As ${all} espécies vivas descendem de ${FEW[roots.length] ?? roots.length} bichos. A maior família tem ${first.n} espécies e vem do primeiro dos ${first.name}, do ano ${year(first)}.`;
}
