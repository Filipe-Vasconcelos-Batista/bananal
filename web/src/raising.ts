/** O que a ficha diz de quem pode nascer por acabar e ficar com as crias. A regra está em server/src/engine/raising.ts. */
export interface Raised { /** a parte da carne de adulto que o gene manda ter ao nascer */ born: number; /** a que tem agora */ made: number; /** o comprimento, em parte do de adulto */ length: number; /** gene de ficar com as crias */ stay: number; /** quantas das suas crias ainda o são */ kids: number; /** se for cria, a que distância está quem a gerou */ away: number | null; /** se sente que lhe mordem uma cria */ alarm: boolean }
const pct = (v: number): string => `${Math.round(v * 100)}%`;
export function raised(r: Raised): string {
  const out: string[] = [];
  if (r.made < 1) out.push(`Nasceu por acabar: tem ${pct(Math.min(0.99, r.made))} da carne e ${pct(r.length)} do comprimento que terá em adulto. Metade do que come vira corpo, e até lá não tem crias.`);
  else out.push(r.born > 0.99 ? 'Tem o corpo feito, e os genes dele são de quem nasce assim.' : `Já tem o corpo feito. Os genes dele são de quem nasce com ${pct(r.born)} da carne.`);
  if (r.away !== null) out.push(r.away < 60 ? 'Quem o gerou está mesmo ao pé.' : r.away < 240 ? 'Quem o gerou anda por perto, e ele sente de que lado.' : 'Quem o gerou está vivo, mas longe demais para ele o sentir.');
  if (r.stay >= 0.02) out.push(`Tem o gene de ficar com as crias (${pct(r.stay)}): dá-lhes da sua energia se estiverem perto e com mais fome do que ele.${r.kids ? ` Tem ${r.kids === 1 ? 'uma cria pequena' : `${r.kids} crias pequenas`}.` : ''}`);
  else if (r.kids) out.push(`Tem ${r.kids === 1 ? 'uma cria pequena' : `${r.kids} crias pequenas`}, e não lhes dá nada.`);
  if (r.alarm) out.push('Sente que estão a morder uma cria sua.');
  return out.join(' ');
}
