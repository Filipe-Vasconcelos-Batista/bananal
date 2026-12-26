/**
 * O que fazem os insetos a uma ilha? Uma linha de JSON por ilha. Uso: swarms [semente] [anos] [braço] [ficheiro da mesma semente com insetos]
 *   braço: «insetos»; «baralhado» (há insetos, mas quem vê um enxame sente a opinião que tem de outra família de cores, sorteada todos os
 *   dias: há sinal, com a mesma força, e não diz nada daquela cor); «fruta» (sem insetos, com mais bananas: as que chegam para os bichos
 *   comerem delas a mesma energia que na ilha gémea tiraram dos enxames, estação a estação, já descontadas as picadas); ou «sem».
 * As medidas são da segunda metade dos anos.
 */
import { readFileSync } from 'node:fs';
import { BANANA, DAY, SEASON, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { BUG, CRUMB, FAMILIES, familyOf, pollen, warnings, WARNS, type Swarm } from './engine/insects.ts';
import { Rng } from './engine/rng.ts';
import { wayOf, World } from './engine/world.ts';

const [seed = '971', years = '40', arm = 'insetos', twin = ''] = process.argv.slice(2);
if (!['insetos', 'baralhado', 'fruta', 'sem'].includes(arm)) throw new Error(`braço desconhecido: ${arm}`);
const w = new World(+seed), end = +years * YEAR, LATE = end / 2, bugs = arm === 'insetos' || arm === 'baralhado';
if (bugs) w.hive();
/** Um número de 0 a 5 por bicho e por dia, sempre o mesmo: não gasta a sorte da ilha. */
const turned = (id: number, day: number): number => { let n = Math.imul(id ^ Math.imul(day, 0x27d4eb2f) ^ 0x9e3779b9, 0x85ebca6b); n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); return ((n ^ n >>> 13) >>> 0) % FAMILIES; };
if (arm === 'baralhado') w.feelBug = (c, f) => c.hunch[(f + turned(c.id, Math.floor(w.tick / DAY))) % FAMILIES]!;

const mean = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
const SMALL = 0.3;
/** De cada dia da segunda metade. */
const day = { species: [] as number[], kinds: [] as number[], small: [] as number[], size: [] as number[], pop: [] as number[], all: [] as number[], hunters: [] as number[], swimmers: [] as number[], landers: [] as number[], trees: [] as number[], pollen: [] as number[] };
const path: { especies: number; pequenos: number; pop: number; tam: number; enxames: number; ferrao: number; mel: number; dieta: number; familias: number }[] = [];
/** Variedade que conta: quantas famílias, ou espécies, do mesmo tamanho dariam a mesma variedade (o inverso de Simpson). */
const effective = (v: number[]) => { const t = v.reduce((a, b) => a + b, 0); return t ? t * t / v.reduce((a, b) => a + b * b, 0) : 0; };
const byFamily = (list: Swarm[], of: (s: Swarm) => number) => { const f = new Array<number>(FAMILIES).fill(0); for (const s of list) f[familyOf(s.genes[BUG.colour])]! += of(s); return f; };
const hive = { n: [] as number[], armed: [] as number[], all: [] as number[], tied: [] as number[], sting: [] as number[], hoard: [] as number[], diet: [] as number[], warns: [] as number[], liars: [] as number[] };

// ---------- quem come dos enxames ----------
const gain = Array.from({ length: +years * 4 }, () => 0), loot = { crumbs: 0, honey: 0, sting: 0 }, bySize = [0, 1, 2, 3].map(() => ({ bites: 0, eat: 0, sting: 0 })), sizeDays = [0, 0, 0, 0];
const quarter = (size: number) => Math.min(3, Math.floor(size * 4));
/** Enxames por dia e dentadas, conforme picam ou não e a cor avisa ou não. Os mentirosos, por serem raros (menos de um em dez da família), alguns, ou muitos (mais de três em dez). */
const classes = ['armado que avisa', 'armado sem aviso', 'inofensivo sem aviso', 'mentiroso raro', 'mentiroso', 'mentiroso comum'], tally = classes.map(() => ({ dias: 0, dentadas: 0, perda: 0 }));
let kinds = new Map<number, number>();
const sort = (): void => {
  const f = warnings(w.insects!.swarms); kinds = new Map();
  for (const s of w.insects!.swarms) { const v = s.genes[BUG.sting], k = f[familyOf(s.genes[BUG.colour])]!, few = k.harmless / k.n; if (v >= WARNS.sting) kinds.set(s.id, k.warns ? 0 : 1); else if (v < WARNS.harmless) kinds.set(s.id, !k.warns ? 2 : few < 0.1 ? 3 : few < 0.3 ? 4 : 5); }
  for (const k of kinds.values()) tally[k]!.dias++;
};
w.robbed = (c, s, eat, sting) => {
  gain[Math.min(gain.length - 1, Math.floor(w.tick / SEASON))]! += eat - sting; if (w.tick <= LATE) return;
  if (eat > CRUMB) loot.honey += eat; else loot.crumbs += eat; loot.sting += sting;
  const q = bySize[quarter(c.genome[G.size]!)]!; q.bites++; q.eat += eat; q.sting += sting;
  const k = kinds.get(s.id); if (k !== undefined) { tally[k]!.dentadas++; tally[k]!.perda += eat; }
};

// ---------- a mesma comida, em fruta ----------
const owed: number[] = arm === 'fruta' ? (JSON.parse(readFileSync(twin, 'utf8')) as { dado: number[] }).dado : [];
const dice = new Rng(+seed ^ 0x6a09e667), extra = { dropped: 0, eaten: 0, due: 0 };
// As bananas a mais levam a cor 1, que numa ilha onde a fruta não engana não quer dizer nada, para se saber o que é feito delas.
let fruit = 0, fruitEnergy = 0, dropPerTick = 0;
w.ate = (i, got) => { if (w.fk[i] === BANANA) { if (w.ft[i]) extra.eaten += got; if (w.tick > LATE) { fruit++; fruitEnergy += got; } } };
function ration(): void {
  if (arm !== 'fruta') return;
  const today = Math.max(0, owed[Math.floor(w.tick / SEASON)] ?? 0) / (SEASON / DAY); extra.due += today;
  // Quanto rende cada banana largada, até agora; as dos primeiros dias ainda estão por comer.
  const each = extra.dropped > 200 ? Math.max(4, Math.min(35, extra.eaten / extra.dropped)) : 15;
  dropPerTick = Math.max(0, Math.min(6, (today + (extra.due - today - extra.eaten) * 0.2) / each / DAY));
}
function rain(): void {
  let n = Math.floor(dropPerTick) + (dice.chance(dropPerTick % 1) ? 1 : 0);
  while (n-- > 0 && w.trees.length) { const t = dice.pick(w.trees), a = dice.next() * 6.2832, d = 10 + 45 * dice.next(); w.addFood(BANANA, t.x + Math.cos(a) * d, t.y + Math.sin(a) * d, 0, w.tick, undefined, 1); extra.dropped++; }
}

ration();
const t0 = performance.now();
for (let t = 1; t <= end; t++) {
  w.step(); w.events.length = 0; if (arm === 'fruta') rain();
  if (t % DAY) continue;
  ration(); if (bugs) sort();
  const c = w.creatures, named = [...w.species.values()].filter((s) => s.recognised), swarms = w.insects?.swarms ?? [], small = c.length ? c.filter((x) => x.genome[G.size]! < SMALL).length / c.length : 0;
  if (t % YEAR === 0) path.push({ especies: named.length, pequenos: small, pop: c.length, tam: mean(c.map((x) => x.genome[G.size]!)) ?? 0, enxames: swarms.length, ferrao: mean(swarms.map((s) => s.genes[BUG.sting])) ?? 0, mel: mean(swarms.map((s) => s.genes[BUG.hoard])) ?? 0, dieta: mean(swarms.map((s) => s.genes[BUG.diet])) ?? 0, familias: effective(byFamily(swarms, () => 1)) });
  if (t <= LATE) continue;
  const n = [0, 0, 0]; for (const x of c) { n[wayOf(x.genome)]!++; sizeDays[quarter(x.genome[G.size]!)]!++; }
  const ok = [n[0]! >= 5, n[1]! >= 15, n[2]! >= 15].map(Number) as [number, number, number];
  day.species.push(named.length); day.kinds.push(effective([...w.species.values()].map((s) => s.count))); day.small.push(small); day.size.push(mean(c.map((x) => x.genome[G.size]!)) ?? 0); day.pop.push(c.length);
  day.hunters.push(ok[0]); day.swimmers.push(ok[1]); day.landers.push(ok[2]); day.all.push(ok[0] * ok[1] * ok[2]); day.trees.push(w.trees.length); day.pollen.push(mean(w.trees.map((x) => pollen(x.bees))) ?? 1);
  if (!bugs || !swarms.length) continue;
  const v = swarms.map((s) => s.genes[BUG.sting]), m = mean(v)!, count = byFamily(swarms, () => 1), sums = byFamily(swarms, (s) => s.genes[BUG.sting]), total = v.reduce((a, x) => a + (x - m) ** 2, 0), warns = warnings(swarms);
  hive.n.push(swarms.length); hive.sting.push(m); hive.hoard.push(mean(swarms.map((s) => s.genes[BUG.hoard]))!); hive.diet.push(swarms.filter((s) => s.genes[BUG.diet] > 0.5).length / swarms.length);
  hive.all.push(effective(count)); if (sums.some((x) => x > 0)) hive.armed.push(effective(sums)); if (total > 0) hive.tied.push(count.reduce((a, k, i) => a + (k ? k * (sums[i]! / k - m) ** 2 : 0), 0) / total);
  hive.warns.push(warns.filter((f) => f.warns).length); hive.liars.push(warns.reduce((a, f) => a + (f.warns ? f.harmless : 0), 0));
}
const late = Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), nest = Object.fromEntries(Object.entries(hive).map(([k, v]) => [k, mean(v)]));
console.log(JSON.stringify({
  seed: +seed, years: +years, arm, ms: (performance.now() - t0) / end, ...late, fruta: fruit, frutaEnergia: fruitEnergy, enxames: bugs ? nest : null, saque: loot, porTamanho: bySize, diasPorTamanho: sizeDays,
  classes: Object.fromEntries(classes.map((c, i) => [c, tally[i]])), extra, dado: gain, caminho: path,
}));
