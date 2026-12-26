import { TILE, TW, YEAR } from './engine/config.ts';
import { coastOf } from './engine/brine.ts';
import type { Genome } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { World } from './engine/world.ts';

export const TEAM = 60;
/** Larga duas equipas do mesmo tamanho numa ilha nova, sem geração espontânea, e conta os descendentes de cada uma. */
export function duel(a: Genome[], b: Genome[], island: number, draw: number, years: number, progress?: (counts: [number, number], done: number) => void, rules?: (w: World) => void, /** Em que sítios se largam; sem isto, em toda a terra. */ near?: (x: number, y: number) => boolean): [number, number] {
  const w = new World(island), rng = new Rng(draw), team = new Map<number, 0 | 1>(), ticks = Math.round(years * YEAR);
  const count = (): [number, number] => { const n: [number, number] = [0, 0]; for (const c of w.creatures) n[team.get(c.id)!]!++; return n; };
  // Também sem epidemias: atacam pela cor, que nada diz sobre saber viver, e decidiam o duelo pela sorte de quem adoece primeiro.
  w.spontaneous = w.parasites = false;
  rules?.(w);
  // Onde a vida começa no mar largam-se à beira de água, que serve a quem tem patas e a quem não as tem.
  const land = w.brine ? coastOf(w.terrain.shallow, w.terrain.elevation) : near ? w.terrain.land.filter((t) => near((t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE)) : w.terrain.land;
  for (let i = 0; i < TEAM * 2; i++) {
    const side = (i % 2) as 0 | 1, t = rng.pick(land);
    team.set(w.spawn(rng.pick(side ? b : a).slice(), (t % TW + 0.5) * TILE, (Math.floor(t / TW) + 0.5) * TILE, null, 80).id, side);
  }
  let seen = w.nextId;
  for (let t = 1; t <= ticks; t++) {
    w.step(); w.events.length = 0;
    if (w.nextId > seen) { for (const c of w.creatures) if (c.id >= seen) team.set(c.id, team.get(c.parent)!); seen = w.nextId; }
    if (progress && t % 600 === 0) progress(count(), t / ticks);
  }
  return count();
}
