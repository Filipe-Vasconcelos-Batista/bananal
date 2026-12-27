/**
 * Compensa a uma árvore pagar a quem a guarde? Uma linha de JSON por ilha. Uso: patrons [semente] [anos] [braço] [ano da seiva] [ferrões]
 *   braço: «picam» (quem rói pode ser picado) ou «cortado» (a seiva, o que custa, os enxames e o que gastam a picar são iguais, mas quem rói não sente a picada nem aprende nada com ela).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * A ilha é muito ajudada, e igual nos dois braços. Todos os bichos nascem com o corpo de quem rói (grandes, de terra, de verduras, com algum pescoço), só cai um terço da fruta e não há erva,
 * nem o peso do corpo, nem o cansaço. Todos os enxames vivem de néctar e picam a meia força: o ferrão deles não muda. Com «livres» em vez de «presos» muda, só para afinar.
 * Até entrar a regra a ilha é a mesma nos dois braços, bicho a bicho e enxame a enxame, já com enxames e com folhas que se comem.
 * A medida: a média do gene da seiva nas árvores, vista todos os dias dos últimos dez anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { F } from './engine/flora.ts';
import { G } from './engine/genome.ts';
import { crowd } from './engine/guards.ts';
import { BUG, nectarSkill } from './engine/insects.ts';
import { RAIN } from './engine/rain.ts';
import { tileAt } from './engine/terrain.ts';
import { World } from './engine/world.ts';

const [what = '2041', years = '30', arm = 'picam', enters = '1', stings = 'presos'] = process.argv.slice(2), LAST = 10, LIMIT = 2.78, PAIRS = 5, SCARCE = 3, NECK = 0.4, STING = 0.5, ARMS = ['picam', 'cortado'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years, +enters * YEAR); else table(what);

function run(seed: number, years: number, twins: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.slips = true; w.swallow(); w.gale(); w.hive(); w.leaf(); herd(w);
  const late = Math.max(twins, (years - LAST) * YEAR), day: Record<string, number[]> = {}, add = (k: string, v: number) => { day[k] ??= []; if (!Number.isNaN(v)) day[k]!.push(v); }, path: number[][] = [], news: string[] = [];
  // Folhas comidas, em copas inteiras, e instantes a roer: em árvores com operárias (uma ou mais) e nas outras. E quantas árvores de cada havia, dia a dia.
  const eaten = [0, 0], bites = [0, 0], stood = [0, 0]; let split = '', stings = 0, hurt = 0, year = 0, drunk = 0, all = 0, leafy = 0;
  const browse = w['browse'].bind(w); w['browse'] = (...a: Parameters<typeof browse>) => {
    const c = a[0], had = c.browsed, t = w['canopy']()[tileAt(c.x, c.y)], v = t?.leaves ?? 0, ok = browse(...a); if (!ok || !t || c.browsed === had) return ok;
    const took = v - t.leaves!; year += took; if (w.tick > late) { const k = crowd(t) >= 1 ? 0 : 1; eaten[k]! += took; bites[k]!++; } return ok;
  };
  w.pricked = (_c, _t, _s, h) => { if (w.tick > late) { stings++; hurt += h; } }; w.dined = (_c, gain) => { if (w.tick > late) all += gain; };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === twins + 1) { split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')} ${w.insects!.rng.join(' ')} ${w.trees.length} ${w.insects!.swarms.reduce((a, s) => a + s.size, 0)}`; w.seep(arm === 'cortado'); }
    const fodder = w.leaves!.year[0], drank = w.guards?.year[0] ?? 0; w.step(); if (t > late) { leafy += Math.max(0, w.leaves!.year[0] - fodder); drunk += Math.max(0, (w.guards?.year[0] ?? 0) - drank); }
    for (const e of w.events) if (e.type === 'seiva') news.push(`${neat(t / YEAR)} ${e.data.nome} ${e.data.gene}`); w.events.length = 0; if (t % DAY) continue;
    const trees = w.trees, gene = trees.map((x) => x.genes![F.sap] ?? 0), sap = mean(gene), bugs = w.insects!.swarms, c = w.creatures;
    if (t > late) {
      add('seiva', sap); add('folhas', mean(trees.map((x) => x.leaves!))); add('operarias', mean(trees.map(crowd))); add('enxames', bugs.length); add('ferrao', mean(bugs.map((s) => s.genes[BUG.sting]))); add('doNectar', bugs.filter((s) => s.genes[BUG.diet] < 0.5).length);
      const weight = bugs.map((s) => nectarSkill(s.genes) * s.size), sum = weight.reduce((a, b) => a + b, 0); if (sum) add('ferraoNectar', bugs.reduce((a, s, i) => a + s.genes[BUG.sting] * weight[i]!, 0) / sum);
      const mid = [...gene].sort((a, b) => a - b)[Math.floor(gene.length / 2)]!, more = trees.filter((_, i) => gene[i]! > mid), less = trees.filter((_, i) => gene[i]! <= mid); add('folhasMuita', mean(more.map((x) => x.leaves!))); add('folhasPouca', mean(less.map((x) => x.leaves!))); add('operariasMuita', mean(more.map(crowd))); add('operariasPouca', mean(less.map(crowd)));
      for (const x of trees) stood[crowd(x) >= 1 ? 0 : 1]!++;
      add('bichos', c.length); add('arvores', trees.length); add('especies', [...w.species.values()].filter((s) => s.recognised && s.count).length); if (c.length) add('tamanho', mean(c.map((x) => x.genome[G.size]!)));
    }
    if (t % YEAR === 0) { path.push([neat(sap || 0), c.length, trees.length, bugs.length, neat(mean(bugs.map((s) => s.genes[BUG.sting]))), Math.round(year)]); year = 0; }
  }
  const span = years - late / YEAR, per = (k: number) => eaten[k]! / Math.max(1, stood[k]! * DAY / YEAR);
  console.log(JSON.stringify({ seed, arm, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), /** copas inteiras comidas por árvore e por ano */ comidasCom: per(0), comidasSem: per(1), roer: (bites[0]! + bites[1]!) / span, picadas: stings / span, dor: hurt / span, bebida: drunk / span, dasFolhas: leafy / all, energiaFolhas: leafy / span, anos: path, noticias: news, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
/** Os corpos e os enxames presos, e só uma em cada três frutas chega a cair. */
function herd(w: World): void {
  const spawn = w.spawn.bind(w), bear = w['bear'].bind(w); let n = 0; w['bear'] = (...a: Parameters<typeof bear>) => { if (n++ % SCARCE === 0) bear(...a); };
  w.spawn = (g, ...rest) => { g = g.slice(); g[G.size] = 0.9; g[G.diet] = 0.05; g[G.aqua] = 0.1; g[G.neck] = NECK; return spawn(g, ...rest); }; for (const c of w.creatures.splice(0)) w.spawn(c.genome, c.x, c.y, null, 200);
  const bend = () => { for (const s of w.insects!.swarms) { s.genes[BUG.diet] = 0; if (stings === 'presos') s.genes[BUG.sting] = STING; } }, round = w['stepBugs'].bind(w); w['stepBugs'] = (b) => { round(b); bend(); }; bend();
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][]; noticias: string[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'notícias', r.noticias.join('; ') || 'nenhuma', '| seiva/bichos/árvores/enxames/ferrão/copas comidas por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['seiva', 'folhas', 'comidasCom', 'comidasSem', 'folhasMuita', 'folhasPouca', 'operarias', 'operariasMuita', 'operariasPouca', 'roer', 'picadas', 'dor', 'bebida', 'energiaFolhas', 'dasFolhas', 'ferrao', 'ferraoNectar', 'enxames', 'doNectar', 'bichos', 'arvores', 'especies', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] != null && p[1] != null), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: picam ${mean(pairs.map((p) => p[0])).toFixed(3)}, cortado ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'seiva') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
