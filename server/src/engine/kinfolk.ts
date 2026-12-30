import { G } from './genome.ts';
import { follow, handed } from './parents.ts';
import { NEARBY } from './raising.ts';
import type { Creature, World } from './world.ts';
import { across } from './round.ts';

/**
 * Aprender com a família. Uma cria aprende com quem a gerou (ver parents.ts), e se ele morre ou se afasta a lição pára. Com esta regra pode continuar com outro da família que esteja
 * por perto. O gene `familia`, a zero em todos ao princípio, diz quanto se deixa aprender com ele, em parte do que aprenderia com quem a gerou. Quem a gerou está sempre primeiro.
 *
 * Quem é da família: a avó, os irmãos e as tias, já adultos. A avó é quem gerou quem a gerou; um irmão saiu de quem a gerou; uma tia saiu da avó. Conta só a linha das mães, porque é a única
 * que a ilha guarda. Não serve a espécie, que é um nome posto a genes parecidos e junta desconhecidos, nem a casa, que vem da última Eva e com o tempo é a mesma para todos.
 *
 * Não custa mais nada. Ter o cérebro aberto já se paga (ver tuning.ts), e um tio tem menos genes em comum: o que lhe serve a ele pode não servir a este corpo. Ninguém é mandado cuidar de
 * ninguém nem ficar perto, e quem ensina não dá por isso.
 */
export type Tie = 'avó' | 'irmão' | 'tia';
/** É notícia a primeira cria a quem isto trouxe esta parte da força das ligações abertas, em coisas que alguém aprendeu a viver. */
export const TOLD_AT = 0.02;
export interface Kinfolk { told: boolean }

/** O que `o` é a `c`, ou null se não é da família ou é quem a gerou. */
export function tie(c: Creature, o: Creature): Tie | null {
  if (o === c || !c.parent || o.id === c.parent) return null;
  return o.parent === c.parent ? 'irmão' : !c.granny ? null : o.id === c.granny ? 'avó' : o.parent === c.granny ? 'tia' : null;
}
/** Quão perto está, de 0 a 1: a mesma conta com que uma cria sente quem a gerou. */
export const nearness = (c: Creature, o: Creature): number => Math.max(0, 1 - Math.hypot(across(o.x - c.x), o.y - c.y) / NEARBY);
/** Se quem a gerou lhe pode ensinar alguma coisa agora. */
export function parentNear(w: World, c: Creature): boolean { const p = w.byId.get(c.parent); return !!p && p.health > 0 && !w.suckles(p) && nearness(c, p) > 0; }
/** O adulto da família mais próximo, se houver algum por perto. */
export function elder(w: World, c: Creature): { by: Creature; tie: Tie; near: number } | null {
  let best: { by: Creature; tie: Tie; near: number } | null = null;
  for (const o of w.creatures) { const t = tie(c, o); if (!t || o.health <= 0 || w.suckles(o)) continue; const near = nearness(c, o); if (near > (best?.near ?? 0)) best = { by: o, tie: t, near }; }
  return best;
}
/** Uma lição de quem não a gerou. `open` é quanto o cérebro dela ainda está aberto. */
export function learnFromKin(w: World, k: Kinfolk, c: Creature, open: number): void {
  const e = elder(w, c); if (!e || !c.tuned) return; const was = handed(c.tuned, c.genome).lived;
  follow(c.tuned, c.genome, e.by, e.near * open * c.genome[G.clan]!); c.lessons = (c.lessons ?? 0) + handed(c.tuned, c.genome).lived - was;
  if (!k.told && c.lessons >= TOLD_AT) { k.told = true; w.tellKin(c, e.by, e.tie); }
}
