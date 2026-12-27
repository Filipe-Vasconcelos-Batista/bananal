/** O que a ficha diz de quem gosta de ter as crias perto, e de quem volta a abrir o cérebro quando as tem. A regra está em server/src/engine/fondness.ts. */
export interface Fond { /** gene `gostar`, de 0 a 1 */ gene: number; /** gene `reabrir`, de 0 a 1 */ reopens: number; /** se nasceu com alguma ligação do cérebro por fechar */ able: boolean; /** quantas das suas crias ainda crescem */ kids: number; /** quão perto está a mais próxima, de 0 a 1 */ near: number; /** se o cérebro muda agora com o que lhe acontece */ open: boolean }
const much = (v: number): string => v < 0.15 ? 'um pouco ' : v > 0.5 ? 'muito ' : '';
export function dotes(f: Fond): string {
  const now = !f.kids ? 'Agora não tem nenhuma a crescer.' : f.near > 0 ? 'Tem agora uma por perto.' : 'As que tem andam longe.', out: string[] = [];
  if (f.gene >= 0.02) out.push(`Sabe-lhe ${much(f.gene)}bem ter perto uma cria sua que ainda cresce. ${now} ${f.open ? 'Isso muda o que ele aprende, e mais nada.' : 'Como o cérebro dele agora não muda, não lhe serve de nada.'} Custa-lhe um pouco de energia todos os dias.`);
  if (f.reopens >= 0.02) out.push(f.able ? `Quando tem uma cria, o cérebro volta a abrir-se-lhe ${much(f.reopens)}por algum tempo.` : 'Tem o gene que reabre o cérebro com as crias, mas nasceu com ele todo fechado e não há nada para abrir.');
  return out.join(' ');
}
