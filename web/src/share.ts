/** O que a ficha diz de quem reparte. A regra está em server/src/engine/share.ts. */
export interface Giving { /** gene `repartir`, de 0 a 1 */ gene: number; /** gene `aosSeus`, de 0 a 1 */ own: number; /** o que já deu e recebeu, em partes das suas reservas cheias */ gave: number; got: number; /** onde se lembra de quem deu: o gene, de quantos se lembra, e com quantos deu e recebeu */ repay?: number; knows?: number; both?: number }
const part = (v: number): string => v >= 1.5 ? `${v.toFixed(1).replace('.', ',')} vezes as suas reservas` : `${Math.max(1, Math.round(v * 100))}% das suas reservas`;
export function shares(s: Giving): string {
  const say: string[] = []; if (s.gene >= 0.02) say.push(`Dá da sua energia a quem está encostado a ele e mais vazio${s.own < 0.05 ? ', seja quem for' : s.own < 0.2 ? ', se não for muito diferente dele' : ', mas só a quem é muito parecido com ele'}.`);
  if (s.gave >= 0.005) say.push(`Já deu o que vale ${part(s.gave)}.`); if (s.got >= 0.005) say.push(`Outros já lhe deram ${part(s.got)}.`); if ((s.repay ?? 0) >= 0.02 && s.knows) say.push(`Lembra-se de ${s.knows === 1 ? 'um' : s.knows} com quem houve comida a passar${s.both ? `, e com ${s.both === 1 ? 'um' : s.both} foi para os dois lados` : ''}. A quem só leva vai dando menos.`); return say.join(' ');
}
