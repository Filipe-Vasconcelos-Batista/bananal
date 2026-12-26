/**
 * Alguém fica a viver na ilha que o vulcão faz? Uma linha de JSON por ilha. Uso: settlers [semente] [anos]
 * São ilhas com o vulcão (que traz a terra que muda e os rios) e com asas. Está povoada se, no fim de algum ano, viverem lá pelo menos `SETTLED` bichos que lá nasceram.
 * Com uma pasta em vez da semente, junta o que lá estiver.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { World, type Creature } from './engine/world.ts';

export const SETTLED = 12;
const [what = '1251', years = '40'] = process.argv.slice(2);
const mean = (v: number[]): number | null => v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 1000) / 1000 : null;
function run(seed: number, last: number): void {
  const w = new World(seed); w.wings = w.wingsMutate = true; w.kindle(); const t0 = performance.now(), path: Record<string, number>[] = [], news: Record<string, unknown>[] = [];
  const look = (all: Creature[]) => ({ n: all.length, tamanho: mean(all.map((c) => c.genome[G.size]!)), asas: mean(all.map((c) => c.genome[G.wings]!)), nadar: mean(all.map((c) => c.genome[G.aqua]!)) });
  let settled: number | null = null, there: Creature[] = [], stayed: Creature[] = [], burnt = 0;
  for (let t = 1; t <= last * YEAR; t++) {
    w.step(); for (const e of w.events) if (['erupção', 'vulcão calado', 'ilha nova', 'ilha levada', 'primeira planta', 'primeiro pé', 'primeira cria', 'espécie de lá'].includes(e.type)) { news.push({ ano: +(t / YEAR).toFixed(2), tipo: e.type, ...e.data }); if (e.type === 'vulcão calado') burnt += +e.data.mortos!; } w.events.length = 0;
    if (t % YEAR) continue; const v = w.volcano!, s = w.settlers()!, year = t / YEAR, trees = w.trees.filter((x) => w.newLand(x.x, x.y)).length;
    path.push({ ano: year, terra: v.land, arvores: trees, la: s.here, nascidos: s.born, habitantes: w.creatures.length }); if (settled === null && s.born >= SETTLED) settled = year;
    there = w.creatures.filter((c) => v.natives.has(c.id) && w.newLand(c.x, c.y)); stayed = w.creatures.filter((c) => !v.natives.has(c.id) && !w.newLand(c.x, c.y));
  }
  console.log(JSON.stringify({ seed, ms: (performance.now() - t0) / (last * YEAR), povoada: settled, queimados: burnt, la: look(there), ca: look(stayed), noticias: news, caminho: path, dia: DAY }));
}
function table(dir: string): void {
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as { seed: number; povoada: number | null; ms: number; queimados: number; la: object; ca: object; noticias: { ano: number; tipo: string; como?: string; casas?: number }[]; caminho: Record<string, number>[] });
  for (const r of rows) {
    const at = (k: string) => { const e = r.noticias.find((x) => x.tipo === k); return e ? `${e.ano}${e.como ? ` (${e.como})` : ''}` : '-'; }, best = Math.max(...r.caminho.map((p) => p.nascidos!));
    console.log(`${r.seed}: povoada ${r.povoada ?? 'nunca'} | erupções ${r.noticias.filter((e) => e.tipo === 'vulcão calado').map((e) => `${e.ano}:${e.casas}`).join(' ')} | ilha ${at('ilha nova')} | planta ${at('primeira planta')} | pé ${at('primeiro pé')} | cria ${at('primeira cria')} | espécie ${at('espécie de lá')} | levada ${at('ilha levada')} | mais nascidos lá num fim de ano ${best} | queimados ${r.queimados} | ${r.ms.toFixed(3)} ms\n   lá ${JSON.stringify(r.la)} cá ${JSON.stringify(r.ca)}\n   terra ${r.caminho.map((p) => p.terra).join(' ')}\n   lá nascidos ${r.caminho.map((p) => p.nascidos).join(' ')}\n   lá todos ${r.caminho.map((p) => p.la).join(' ')}\n   árvores ${r.caminho.map((p) => p.arvores).join(' ')}`);
  }
  console.log(`\npovoadas: ${rows.filter((r) => r.povoada !== null).length} de ${rows.length}`);
}
if (Number.isInteger(+what)) run(+what, +years); else table(what);
