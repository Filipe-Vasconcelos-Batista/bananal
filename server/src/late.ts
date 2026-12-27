/**
 * Quem chega tarde à terra já não consegue sair do mar? Uma linha de JSON por ilha. Uso: late [semente] [anos] [braço]
 *   braço: «cedo» (a floresta é plantada no fim do ano 2) ou «tarde» (é plantada no fim do ano 12). Antes disso a terra não tem uma única árvore.
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Contam os últimos cinco anos.
 *
 * A vida começa no mar. A floresta que se planta é a mesma nos dois braços, árvore a árvore: a que a ilha teria tido ao nascer. Até ao fim do ano 2 a ilha também é a
 * mesma, bicho a bicho. O que muda é só quanto tempo o mar teve para se encher antes de haver fruta em terra.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { BANANA, DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { World } from './engine/world.ts';

const [what = '2071', years = '25', arm = 'cedo'] = process.argv.slice(2), PLANTED: Record<string, number> = { cedo: 2, tarde: 12 }, LAST = 5, LIMIT = 2.78, PAIRS = 5, ARMS = ['cedo', 'tarde'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!(arm in PLANTED)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2); w.climate = { force: 0.6, years: 0, told: false }; w.weight = w.slips = true; w.swallow(); w.gale(); w.spring();
  const forest = w.trees.splice(0), when = PLANTED[arm]! * YEAR, late = Math.max(when, (years - LAST) * YEAR), t0 = performance.now(), day: Record<string, number[]> = {}, path: number[][] = [], bare: number[] = []; w.treesRev++;
  // Até lá nenhuma semente pega, venha de onde vier: das frutas que já estavam no chão, do Natal ou do motor, que semeia do nada as que faltem.
  const sprout = w.sprout.bind(w); let open = false, split = '', fell = 0, eaten = 0; w.sprout = (...a: Parameters<typeof sprout>) => open && sprout(...a);
  const food = w.addFood.bind(w); w.addFood = (...a: Parameters<typeof food>) => { if (a[0] === BANANA && w.tick >= late) fell++; return food(...a); };
  const eat = w.eat.bind(w); w.eat = (...a: Parameters<typeof eat>) => { if (w.tick >= late && w['fk'][a[1]] === BANANA) eaten++; return eat(...a); };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === PLANTED.cedo! * YEAR + 1) split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')}`;
    if (t === when + 1) { open = true; w.trees.push(...forest.map((x) => ({ ...x, dies: x.dies + when }))); w.treesRev++; }
    w.step(); w.events.length = 0; if (t % (DAY / 8)) continue; if (t <= when) bare.push(w.trees.length);
    const c = w.creatures, dry = c.filter((x) => !w['bathing'](x)), all = c.map((x) => x.genome);
    if (t % YEAR === 0) path.push([neat(dry.length / c.length || 0), c.length, w.trees.length, neat(mean(all.map((g) => g[G.legs]!))), neat(mean(all.map((g) => g[G.aqua]!)))]);
    if (t > late) for (const [k, v] of Object.entries({ terra: c.length ? dry.length / c.length : 0, bichos: c.length, emTerra: dry.length, arvores: w.trees.length, patas: mean(all.map((g) => g[G.legs]!)), nadar: mean(all.map((g) => g[G.aqua]!)), especies: [...w.species.values()].filter((s) => s.recognised && s.count).length })) if (!Number.isNaN(v)) (day[k] ??= []).push(v);
  }
  console.log(JSON.stringify({ seed, arm, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), fruta: fell / LAST, comida: eaten / LAST, tentativas: w.brine!.tries, partida: split, arvoresAntes: Math.max(...bare), anos: path, ms: (performance.now() - t0) / (years * YEAR) }));
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, `antepassado ${r.tentativas}, árvores antes de plantar ${r.arvoresAntes}`, '| em terra/bichos/árvores/patas/nadar por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['terra', 'emTerra', 'bichos', 'arvores', 'fruta', 'comida', 'patas', 'nadar', 'especies', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] != null && p[1] != null), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: cedo ${mean(pairs.map((p) => p[0])).toFixed(3)}, tarde ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => p.map((v) => v.toFixed(3)).join('/')).join(' ')}`);
    if (k === 'terra') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
