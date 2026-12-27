/** O que a ficha diz das ligações que nasceram por fechar. A regra está em server/src/engine/tuning.ts. */
export interface Tuned { open: { sense: string; gene: number }[]; /** quanto ainda estão abertas, de 1 a 0 */ left: number; /** quanto mudaram, em parte da força com que nasceram */ changed: number; /** a idade em que acabam de fechar, em dias */ shuts: number }
const ABOUT: Record<string, string> = { corpo: 'o que sente do próprio corpo', comida: 'o que vê da comida', bichos: 'o que vê dos outros bichos', sítio: 'o que sente do sítio onde está', cheiro: 'o que cheira', ouvido: 'o que ouve' };
const list = (a: string[]): string => a.length > 1 ? `${a.slice(0, -1).join(', ')} e ${a.at(-1)}` : a[0]!;
const days = (v: number): string => { const n = Math.round(v * 10) / 10; return n === 1 ? '1 dia' : `${String(n).replace('.', ',')} dias`; };
export function tells(t: Tuned): string {
  if (!t.open.length) return 'Nasceu com o cérebro todo fechado: não muda com o que lhe acontece.';
  const what = list([...t.open].sort((a, b) => b.gene - a.gene).map((x) => ABOUT[x.sense] ?? x.sense)), n = Math.round(t.changed * 100);
  const so = n < 1 ? t.left > 0 ? 'Ainda quase não mudaram.' : 'Fecharam sem quase terem mudado.' : `Desde que nasceu, mudaram em média ${n}% da força que tinham.`;
  return `Nasceu com ligações por fechar: ${what}. ${so} ${t.left > 0 ? `Fecham aos ${days(t.shuts)} de idade, e até lá gastam energia.` : `Fecharam aos ${days(t.shuts)} de idade, e já não mudam.`}`;
}
