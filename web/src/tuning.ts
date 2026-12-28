/** O que a ficha diz das ligações que nasceram por fechar. A regra está em server/src/engine/tuning.ts. */
export interface Tuned { open: { sense: string; gene: number }[]; /** quanto ainda estão abertas, de 1 a 0 */ left: number; /** quanto mudaram, em parte da força com que nasceram */ changed: number; /** a idade em que acabam de fechar, em dias */ shuts: number; /** onde ter uma cria as pode reabrir: quanto estão abertas por isso, de 0 a 1 */ again?: number; /** onde se aprende com quem nos gerou: o que veio dele, em parte da força com que nasceram, e a parte disso que alguém aprendeu a viver */ handed?: { all: number; lived: number; /** se parte veio de outros da família */ kin?: boolean } }
const ABOUT: Record<string, string> = { corpo: 'o que sente do próprio corpo', comida: 'o que vê da comida', bichos: 'o que vê dos outros bichos', sítio: 'o que sente do sítio onde está', cheiro: 'o que cheira', ouvido: 'o que ouve' };
const list = (a: string[]): string => a.length > 1 ? `${a.slice(0, -1).join(', ')} e ${a.at(-1)}` : a[0]!;
const days = (v: number): string => { const n = Math.round(v * 10) / 10; return n === 1 ? '1 dia' : `${String(n).replace('.', ',')} dias`; };
const part = (v: number): string => v < 0.01 ? 'menos de 1%' : `${Math.round(v * 100)}%`;
function from(h: { all: number; lived: number; kin?: boolean }): string {
  const who = h.kin ? 'de quem o gerou e do resto da família' : 'de quem o gerou';
  if (h.all < 0.005) return ` D${who.slice(1)} não lhe veio quase nada.`;
  return ` Dessa mudança, o que lhe veio ${who} vale ${part(h.all)}: ${h.lived < h.all / 100 ? `eram coisas dos genes ${h.kin ? 'deles' : 'dele'}.` : `cerca de ${part(Math.min(1, h.lived / h.all))} disso não está nos genes, aprendeu-o alguém a viver.`}`;
}
export function tells(t: Tuned): string {
  if (!t.open.length) return 'Nasceu com o cérebro todo fechado: não muda com o que lhe acontece.';
  const what = list([...t.open].sort((a, b) => b.gene - a.gene).map((x) => ABOUT[x.sense] ?? x.sense)), n = Math.round(t.changed * 100);
  const so = n < 1 ? t.left > 0 ? 'Ainda quase não mudaram.' : 'Fecharam sem quase terem mudado.' : `Desde que nasceu, mudaram em média ${n}% da força que tinham.`;
  return `Nasceu com ligações por fechar: ${what}. ${so}${t.handed ? from(t.handed) : ''} ${t.left > 0 ? `Fecham aos ${days(t.shuts)} de idade, e até lá gastam energia.` : t.again ? `Fecharam aos ${days(t.shuts)} de idade, e voltaram a abrir-se quando teve uma cria. Vão fechar-se outra vez, e até lá gastam energia.` : `Fecharam aos ${days(t.shuts)} de idade, e ${t.again === undefined ? 'já' : 'agora'} não mudam.`}`;
}
