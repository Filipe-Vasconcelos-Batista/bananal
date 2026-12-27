/**
 * Se quem pasta puder responder, a erva fica ainda mais rija? Uma linha de JSON por ilha. Uso: millers [semente] [anos] [braço] [ano da rijeza] [ano das mós]
 *   braço: «moem» (as mós tiram rijeza à erva que se come) ou «cortado» (o gene herda-se, muda e custa o mesmo, mas a erva parece tão rija como sem ele).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente.
 *
 * A manada é artificial, a de bristles.ts: nos dois braços todos nascem com o corpo de quem vive de erva, e as árvores dão um terço da fruta. O resto deles muda como sempre.
 * Há mais uma ajuda, também nos dois: quem a ilha faz nascer do nada, quando há poucos, traz as mós de um dos vivos, à sorte.
 * Até entrarem as mós a ilha é a mesma nos dois braços, bicho a bicho e casa a casa, já com a erva a poder ser rija.
 * A medida: a rijeza média, pesada pela erva que há em cada casa, vista todos os dias dos últimos dez anos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { grazer } from './engine/grass.ts';
import { RAIN } from './engine/rain.ts';
import { toughness } from './engine/tussock.ts';
import { World } from './engine/world.ts';

const [what = '2031', years = '30', arm = 'moem', coarse = '0', ground = '5'] = process.argv.slice(2), LAST = 10, LIMIT = 2.78, PAIRS = 5, SCARCE = 3, ARMS = ['moem', 'cortado'];
const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, neat = (v: number) => Math.round(v * 1e4) / 1e4;
if (Number.isInteger(+what)) run(+what, +years, +coarse * YEAR, +ground * YEAR); else table(what);

function run(seed: number, years: number, stiffens: number, twins: number): void {
  if (!ARMS.includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed, true, 2), t0 = performance.now(); w.climate = { force: 0.6, years: 0, told: false }; w.rain = RAIN; w.weight = w.slips = w.breath = w.breathMutates = true; w.swallow(); w.gale(); w.pasture(); const born = herd(w);
  const late = Math.max(twins, (years - LAST) * YEAR), day: Record<string, number[]> = {}, add = (k: string, v: number) => { (day[k] ??= []).push(v); }, path: number[][] = [], news: string[] = [];
  let split = '', turns = 0, energy = 0, all = 0, year = 0;
  w.munched = (_c, gain) => { year += gain; if (w.tick > late) energy += gain; }; w.dined = (_c, gain) => { if (w.tick > late) all += gain; };
  for (let t = 1; t <= years * YEAR; t++) {
    if (t === stiffens + 1) { w.bristle(); const seedIn = w['seedIn'].bind(w); w['seedIn'] = (g, lawn, i, pace) => { const was = g.tough[i]; seedIn(g, lawn, i, pace); if (w.tick > late && g.tough[i] !== was) turns++; }; }
    if (t === twins + 1) { split = `${w.creatures.length} ${w.nextId} ${w.rng.s.join(' ')} ${toughness(w.grass!.lawn, w.tussock!.tough)}`; w.grind(arm === 'cortado'); }
    if (t === late + 1) born[0] = born[1] = 0;
    w.step(); for (const e of w.events) if (e.type === 'mós') news.push(`${neat(t / YEAR)} ${e.data.nome} ${e.data.gene}`); w.events.length = 0; if (t % DAY) continue;
    const lawn = w.grass!.lawn, tough = w.tussock?.tough, cap = w.lawnCaps(), c = w.creatures, mills = c.length ? mean(c.map((x) => x.genome[G.mill]!)) : 0; let v = 0, room = 0, mild = 0, n = 0;
    cap.forEach((r, i) => { if (!r) return; v += lawn[i]!; room += r; mild += tough?.[i] ?? 0; n++; });
    if (t > late) {
      add('rija', toughness(lawn, tough!)); add('casas', mild / n); add('dePe', v / room); add('bichos', c.length); if (c.length) { add('mos', mills); add('pastam', c.filter((x) => grazer(x.menu)).length / c.length); add('tamanho', mean(c.map((x) => x.genome[G.size]!))); }
      add('especies', [...w.species.values()].filter((s) => s.recognised && s.count).length); add('arvores', w.trees.length);
    }
    if (t % YEAR === 0) { path.push([neat(tough ? toughness(lawn, tough) : 0), neat(mills), neat(v / room), c.length, Math.round(year)]); year = 0; }
  }
  const span = years - late / YEAR;
  console.log(JSON.stringify({ seed, arm, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), daErva: energy / all, energia: energy / span, /** quantas vezes por ano muda a erva de uma casa */ trocas: turns / w.lawnCaps().filter((v) => v > 0).length / span, /** a parte dos que nasceram que veio do nada, com as mós de um vivo à sorte */ doNada: born[0]! / Math.max(1, born[0]! + born[1]!), nascem: (born[0]! + born[1]!) / span, anos: path, noticias: news, partida: split, ms: (performance.now() - t0) / (years * YEAR) }));
}
/**
 * Todos os que nascem são grandes, de terra e de verduras, e só uma em cada três frutas chega a cair. Conta os que vêm do nada e os que têm mãe.
 * Abaixo de 60 a ilha faz nascer bichos do nada, e sem mós: apagava o gene sem ninguém o ter escolhido. Aqui cada um desses traz as mós de um dos vivos, à sorte, nos dois braços. */
function herd(w: World): number[] {
  const spawn = w.spawn.bind(w), bear = w['bear'].bind(w), born = [0, 0]; let n = 0; w['bear'] = (...a: Parameters<typeof bear>) => { if (n++ % SCARCE === 0) bear(...a); };
  w.spawn = (g, x, y, parent, ...rest) => { born[parent ? 1 : 0]!++; g = g.slice(); if (!parent && w.mills && w.creatures.length) g[G.mill] = w.creatures[(Math.imul(w.nextId, 0x9e3779b1) >>> 0) % w.creatures.length]!.genome[G.mill]!; g[G.size] = 0.9; g[G.diet] = 0.05; g[G.aqua] = 0.1; return spawn(g, x, y, parent, ...rest); }; for (const c of w.creatures.splice(0)) w.spawn(c.genome, c.x, c.y, null, 200); return born;
}
function table(dir: string): void {
  type Row = Record<string, number> & { arm: string; partida: string; anos: number[][]; noticias: string[] };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Row), seeds = [...new Set(rows.map((r) => r.seed!))];
  for (const r of rows) console.log(r.seed, r.arm, 'notícias', r.noticias.join('; ') || 'nenhuma', '| rijeza/mós/de pé/bichos/energia pastada por ano', r.anos.map((a) => a.join('/')).join(' '));
  for (const r of rows) if (rows.some((q) => q.seed === r.seed && q.partida !== r.partida)) throw new Error(`os dois braços de ${r.seed} não partiram da mesma ilha`);
  for (const k of ['rija', 'casas', 'mos', 'dePe', 'daErva', 'energia', 'trocas', 'pastam', 'bichos', 'nascem', 'doNada', 'tamanho', 'especies', 'arvores', 'ms']) {
    const pairs = seeds.map((s) => ARMS.map((a) => rows.find((r) => r.seed === s && r.arm === a)?.[k])).filter((p): p is [number, number] => p[0] !== undefined && p[1] !== undefined), d = pairs.map(([a, b]) => a - b); if (!d.length) continue;
    const m = mean(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), z = m / se;
    console.log(`${k}: moem ${mean(pairs.map((p) => p[0])).toFixed(3)}, cortado ${mean(pairs.map((p) => p[1])).toFixed(3)}, diferença ${m.toFixed(3)} (erro-padrão ${se.toFixed(3)}, ${z.toFixed(2)}) por semente ${pairs.map((p) => `${p[0].toFixed(3)}/${p[1].toFixed(3)}`).join(' ')}`);
    if (k === 'rija') console.log(`  → ${d.length} pares: ${d.length < PAIRS ? 'são poucos' : z > LIMIT ? 'sim' : z < -LIMIT ? 'ao contrário' : 'não sei'}`);
  }
}
