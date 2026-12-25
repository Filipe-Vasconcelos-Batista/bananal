/**
 * Porque é que quem chega de jangada não fica? Uso: raft [base de dados] [chegadas] [anos] [primeira]
 *
 * Parte de uma ilha guardada e larga na costa oito bichos do último modo de vida terrestre que lá prosperou, como faz a jangada.
 * Cada chegada repete-se com outra sorte e em dois mundos: tal como está, e sem os caçadores que lá viviam nesse dia.
 */
import { Store } from './store.ts';
import { TILE, TW, YEAR } from './engine/config.ts';
import { decodeGenome, G, mutate } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { wayOf, World } from './engine/world.ts';

const [file, tries, years, first] = [process.argv[2]!, Number(process.argv[3] ?? 10), Number(process.argv[4] ?? 1), Number(process.argv[5] ?? 0)];
const saved = new Store(file).restore()!;
for (let k = first; k < first + tries; k++) for (const hunted of [true, false]) {
  const w = World.load(structuredClone(saved)), rng = new Rng(7000 + k), genome = decodeGenome(w.ways[2]!.genome), dead = { fome: 0, velhice: 0, 'predação': 0 } as Record<string, number>, by = { companheiros: 0, 'caçadores': 0, outros: 0 };
  w.rng = new Rng(9000 + k); w.spontaneous = false;
  // Tira-se quem caça e quem já vive em terra: só contam os que chegam.
  for (const c of [...w.creatures]) if (wayOf(c.genome) === 2 || !hunted && wayOf(c.genome) === 0) { w.byId.delete(c.id); w.creatures.splice(w.creatures.indexOf(c), 1); w.species.get(c.species)!.count--; }
  const start = w.creatures.length, mine = new Set<number>(), t = rng.pick(w.terrain.shallow), x = (t % TW + 0.5) * TILE, y = (Math.floor(t / TW) + 0.5) * TILE;
  for (let i = 0; i < 8; i++) mine.add(w.spawn(i ? mutate(genome, rng) : genome.slice(), x + rng.range(-40, 40), y + rng.range(-40, 40), null, 120).id);
  const die = w['die'].bind(w); w['die'] = (c, cause) => { if (mine.has(c.id)) {
      dead[cause] = (dead[cause] ?? 0) + 1; const a = w.byId.get(c.attacker);
      if (cause === 'predação') by[mine.has(c.attacker) ? 'companheiros' : a && wayOf(a.genome) === 0 ? 'caçadores' : 'outros']++;
    }
    die(c, cause);
  };
  let gone = 0; for (let n = 1; n <= years * YEAR; n++) {
    w.step(); w.events.length = 0;
    for (let i = w.creatures.length - 1; i >= 0 && w.creatures[i]!.born === w.tick; i--) if (mine.has(w.creatures[i]!.parent)) mine.add(w.creatures[i]!.id);
    if (!gone && !w.creatures.some((c) => mine.has(c.id))) { gone = n; break; }
  }
  const left = w.creatures.filter((c) => mine.has(c.id));
  console.log(JSON.stringify({ chegada: k, cacadores: hunted, ilha: start, ficaram: left.length, de_terra: left.filter((c) => wayOf(c.genome) === 2).length, nasceram: mine.size - 8, mortes: dead, mordidos_por: by, acabaram_ano: gone ? +(gone / YEAR).toFixed(2) : null, dieta: +genome[G.diet]!.toFixed(2), agua: +genome[G.aqua]!.toFixed(2) }));
}
