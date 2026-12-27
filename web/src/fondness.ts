/** O que a ficha diz de quem gosta de ter as crias perto. A regra está em server/src/engine/fondness.ts. */
export interface Fond { /** gene `gostar`, de 0 a 1 */ gene: number; /** quantas das suas crias ainda crescem */ kids: number; /** quão perto está a mais próxima, de 0 a 1 */ near: number; /** se o cérebro ainda muda com o que lhe acontece */ open: boolean }
export function dotes(f: Fond): string {
  if (f.gene < 0.02) return '';
  const how = f.gene < 0.15 ? 'um pouco ' : f.gene > 0.5 ? 'muito ' : '', now = !f.kids ? 'Agora não tem nenhuma a crescer.' : f.near > 0 ? 'Tem agora uma por perto.' : 'As que tem andam longe.';
  return `Sabe-lhe ${how}bem ter perto uma cria sua que ainda cresce. ${now} ${f.open ? 'Isso muda o que ele aprende, e mais nada.' : 'Como o cérebro dele já não muda, não lhe serve de nada.'} Custa-lhe um pouco de energia todos os dias.`;
}
