/** O que a ficha diz de uma cria sem quem a gerou e do que aprende com o resto da família. A regra está em server/src/engine/kinfolk.ts. */
export interface Kin { /** gene `familia`, de 0 a 1 */ gene: number; /** se ainda é cria e quem a gerou já morreu */ orphan: boolean; /** de quem está agora a aprender, se não é de quem a gerou */ from: { name: string; tie: string } | null; /** o que alguém aprendeu a viver e lhe chegou por quem não a gerou, em parte da força das ligações */ got: number }
const WHO: Record<string, string> = { avó: 'com a avó', irmão: 'com um irmão já adulto', tia: 'com uma tia' };
export function minds(k: Kin): string {
  const say: string[] = []; if (k.orphan) say.push('É uma cria órfã: quem a gerou já morreu.');
  if (k.from) say.push(`Está a aprender ${WHO[k.from.tie] ?? 'com alguém da família'}, ${k.from.name}.`); else if (k.orphan) say.push('Agora não aprende com ninguém da família.');
  if (k.got >= 0.005) say.push(`De quem não o gerou veio-lhe ${Math.max(1, Math.round(k.got * 100))}% da força dessas ligações, em coisas que alguém aprendeu a viver.`);
  return say.join(' ');
}
