/**
 * O fundo do mar dá mais maneiras de viver? Uma linha de JSON por ilha. Uso: abyss [semente] [anos] [braço] [ficheiro da mesma semente com fundo]
 *   braço: «fundo»; «algas» (a mesma ilha com o mar fundo vazio, e com algas a mais no baixio: as que chegam para os bichos tirarem delas a mesma
 *   energia que na ilha gémea tiraram dos cardumes, estação a estação); ou «sem» (a ilha de sempre).
 * Com uma pasta em vez da semente, junta o que lá estiver e compara os braços, semente a semente. Conta do ano 16 em diante.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { ALGA, DAY, SEASON, TILE, TW, YEAR } from './engine/config.ts';
import { seafarer } from './engine/depths.ts';
import { G } from './engine/genome.ts';
import { Rng } from './engine/rng.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

const [what = '1151', years = '25', arm = 'fundo', twin = ''] = process.argv.slice(2), mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
if (Number.isInteger(+what)) run(+what, +years); else table(what);

function run(seed: number, years: number): void {
  if (!['fundo', 'algas', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed); if (arm !== 'sem') w.deepen(arm === 'algas');
  const late = Math.min(15, years / 2) * YEAR, given = new Array<number>(years * 4).fill(0), eaten = { fundo: 0, tudo: 0 }, dead = { fome: 0, velhice: 0, predacao: 0 }, day: Record<string, number[]> = {}, path: Record<string, number>[] = [];
  const at = () => Math.min(given.length - 1, Math.floor(w.tick / SEASON));
  w.netted = (_, gain) => { given[at()]! += gain; if (w.tick > late) { eaten.fundo += gain; eaten.tudo += gain; } };
  // A mesma energia em algas. As que vêm a mais levam a cor 1, que numa alga não quer dizer nada, para se saber o que é feito delas.
  const owed: number[] = arm === 'algas' ? (JSON.parse(readFileSync(twin, 'utf8')) as { dado: number[] }).dado : [], dice = new Rng(seed ^ 0x2b992ddf), extra = { largada: 0, comida: 0, devida: 0 }; let perTick = 0;
  w.ate = (i, _, kept) => { if (w.fk[i] === ALGA && w.ft[i]) extra.comida += kept; if (w.tick > late) eaten.tudo += kept; };
  const ration = () => {
    if (arm !== 'algas') return; const today = (owed[at()] ?? 0) / (SEASON / DAY); extra.devida += today;
    // Quanto rende cada alga largada, até agora; as dos primeiros dias ainda estão por comer.
    const each = extra.largada > 200 ? Math.max(1, Math.min(13, extra.comida / extra.largada)) : 5; perTick = Math.max(0, Math.min(4, (today + (extra.devida - today - extra.comida) * 0.2) / each / DAY));
  };
  const seaweed = () => { let n = Math.floor(perTick) + (dice.chance(perTick % 1) ? 1 : 0); while (n-- > 0) { const t = dice.pick(w.terrain.shallow); w.addFood(ALGA, (t % TW + dice.next()) * TILE, (Math.floor(t / TW) + dice.next()) * TILE, 0, w.tick, undefined, 1); extra.largada++; } };
  ration(); const t0 = performance.now();
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); if (arm === 'algas') seaweed();
    for (const e of w.events) if (e.type === 'ano' && t > late) for (const k of Object.keys(dead) as (keyof typeof dead)[]) dead[k] += +(e.data[k] ?? 0)!;
    w.events.length = 0; if (t % DAY) continue; ration();
    const c = w.creatures, part = (of: (x: typeof c[number]) => boolean) => c.filter(of).length / (c.length || 1), stock = w.depths?.shoals ?? [];
    const now: Record<string, number> = {
      modos: waysOfLife(c), habitantes: c.length, especies: [...w.species.values()].filter((s) => s.recognised).length, nadadores: part((x) => x.genome[G.aqua]! > 0.6), cacadores: part((x) => x.genome[G.diet]! > 0.45), doFundo: part((x) => seafarer(x.haul)),
      mergulho: mean(c.map((x) => x.genome[G.dive]!)) ?? 0, mergulhoMar: mean(c.filter((x) => x.genome[G.aqua]! > 0.6).map((x) => x.genome[G.dive]!)) ?? 0, tamanho: mean(c.map((x) => x.genome[G.size]!)) ?? 0, topo: mean(stock.map((s) => s.top)) ?? 0, baixo: mean(stock.map((s) => s.low)) ?? 0,
    };
    if (t % YEAR === 0) path.push(now); if (t > late) for (const [k, v] of Object.entries(now)) (day[k] ??= []).push(v);
  }
  const span = years - late / YEAR; console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / (years * YEAR), ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), presas: dead.predacao / span, energiaFundo: eaten.fundo / span, energia: eaten.tudo / span, parteFundo: eaten.fundo / eaten.tudo, extra, dado: given, caminho: path }));
}
function table(dir: string): void {
  type Row = Record<string, number | null> & { seed: number; arm: string; extra: { comida: number; devida: number } };
  const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as unknown as Row), of = (s: number, a: string) => rows.find((r) => r.seed === s && r.arm === a), show = (v: number) => v.toFixed(3);
  for (const [one, two] of [['fundo', 'algas'], ['fundo', 'sem']] as const) {
    const seeds = [...new Set(rows.map((r) => r.seed))].filter((s) => of(s, one) && of(s, two)); if (seeds.length < 2) continue;
    for (const k of ['modos', 'habitantes', 'especies', 'nadadores', 'cacadores', 'doFundo', 'mergulho', 'mergulhoMar', 'tamanho', 'presas', 'energiaFundo', 'energia', 'parteFundo', 'topo', 'baixo', 'ms']) {
      const a = seeds.map((s) => of(s, one)![k] ?? 0), b = seeds.map((s) => of(s, two)![k] ?? 0), d = a.map((v, i) => v - b[i]!), m = mean(d)!, se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1) / d.length);
      console.log(`${k}: ${one} ${show(mean(a)!)}, ${two} ${show(mean(b)!)}, diferença ${show(m)} (erro-padrão ${show(se)}, ${(m / se).toFixed(2)}) | ${a.map(show).join(' ')} | ${b.map(show).join(' ')}`);
    }
    console.log('');
  }
  console.log('algas a mais, comidas / devidas:', rows.filter((r) => r.arm === 'algas').map((r) => `${r.seed}: ${show(r.extra.comida / r.extra.devida)}`).join(', '));
}
