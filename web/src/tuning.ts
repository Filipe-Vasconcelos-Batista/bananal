/** O que a ficha diz das ligações que nasceram por fechar. A regra está em server/src/engine/tuning.ts. */
export interface Tuned { open: { sense: string; gene: number }[]; /** quanto ainda estão abertas, de 1 a 0 */ left: number; /** quanto mudaram, em parte da força com que nasceram */ changed: number; /** a idade em que acabam de fechar, em dias */ shuts: number; /** onde se aprende com quem nos gerou: o que veio dele, em parte da força com que nasceram, e a parte disso que alguém aprendeu a viver */ handed?: { all: number; lived: number } }
const ABOUT: Record<string, string> = { corpo: 'o que sente do próprio corpo', comida: 'o que vê da comida', bichos: 'o que vê dos outros bichos', sítio: 'o que sente do sítio onde está', cheiro: 'o que cheira', ouvido: 'o que ouve' };
const list = (a: string[]): string => a.length > 1 ? `${a.slice(0, -1).join(', ')} e ${a.at(-1)}` : a[0]!;
const days = (v: number): string => { const n = Math.round(v * 10) / 10; return n === 1 ? '1 dia' : `${String(n).replace('.', ',')} dias`; };
const part = (v: number): string => v < 0.01 ? 'menos de 1%' : `${Math.round(v * 100)}%`;
function from(h: { all: number; lived: number }): string {
  if (h.all < 0.005) return ' De quem o gerou não lhe veio quase nada.';
  return ` Por crescer perto de quem o gerou, ficaram mais parecidas com as dele: mudaram ${part(h.all)} por causa disso. ${h.lived < h.all / 100 ? 'O que ele aprendeu a viver quase não conta aí: veio tudo dos genes dele.' : `Dessa mudança, ${part(Math.min(1, h.lived / h.all))} é coisa que alguém aprendeu a viver, e não está nos genes de ninguém.`}`;
}
export function tells(t: Tuned): string {
  if (!t.open.length) return 'Nasceu com o cérebro todo fechado: não muda com o que lhe acontece.';
  const what = list([...t.open].sort((a, b) => b.gene - a.gene).map((x) => ABOUT[x.sense] ?? x.sense)), n = Math.round(t.changed * 100);
  const so = n < 1 ? t.left > 0 ? 'Ainda quase não mudaram.' : 'Fecharam sem quase terem mudado.' : `Desde que nasceu, mudaram em média ${n}% da força que tinham.`;
  return `Nasceu com ligações por fechar: ${what}. ${so}${t.handed ? from(t.handed) : ''} ${t.left > 0 ? `Fecham aos ${days(t.shuts)} de idade, e até lá gastam energia.` : `Fecharam aos ${days(t.shuts)} de idade, e já não mudam.`}`;
}
