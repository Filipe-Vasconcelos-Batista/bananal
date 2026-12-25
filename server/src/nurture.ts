/**
 * O cuidado com as crias evolui sozinho? E faz mal à ilha? Uma linha de JSON por ilha.
 * Uso: nurture evolui [semente] [anos] [regra]   regra: «sim», «neutro» (o gene muda e deriva, mas não faz nada)
 *      ou um número: todos nascem com o gene nesse valor e ele não muda, para ver o que faria à ilha se se espalhasse
 *      nurture prova [semente] [anos antes] [gene] [ilhas] [anos de prova]
 * A prova evolui uma ilha sem cuidado e larga noutra 60 bichos com o gene no valor pedido contra 60 com ele a 0,
 * tirados da mesma população. O gene não muda: conta-se que parte dos vivos descende de quem cuida.
 */
import { duel } from './duel.ts';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { World } from './engine/world.ts';

const [mode = 'evolui', seed = '1', years = '30', a = 'sim', b = '4', c = '1'] = process.argv.slice(2);
const w = new World(Number(seed)), end = Number(years) * YEAR, round = (v: number) => Math.round(v * 1000) / 1000;

if (mode === 'prova') {
  w.care = w.careMutates = false;
  for (let t = 0; t < end; t++) { w.step(); w.events.length = 0; }
  const none = w.creatures.map((x) => x.genome.slice()), some = none.map((g) => { const k = g.slice(); k[G.care] = Number(a); return k; });
  for (let i = 0; i < Number(b); i++) {
    // Metade das vezes trocam de lado, para a ordem não favorecer ninguém.
    const [l, r] = i % 2 ? [some, none] : [none, some];
    const n = duel(l, r, 5000 + Number(seed) * 100 + i, Number(seed) * 91 + i, Number(c), undefined, (o) => { o.care = true; o.careMutates = false; });
    const mine = n[i % 2 ? 0 : 1], all = n[0] + n[1];
    console.log(JSON.stringify({ seed: +seed, i, care: +a, mine, all, share: all ? round(mine / all) : null }));
  }
} else {
  w.care = a !== 'neutro';
  if (w.care && a !== 'sim') { const spawn = w.spawn.bind(w), v = Number(a); w.careMutates = false; w.spawn = (g, ...rest) => { g[G.care] = v; return spawn(g, ...rest); }; }
  /** Somas de uma janela de anos: dias, dias em que os três convivem, dias com caçadores, e as contagens. */
  const zero = () => ({ days: 0, all: 0, hunters: 0, swimmers: 0, pop: 0, hunt: 0, swim: 0, species: 0 });
  const early = zero(), late = zero(), gene: number[] = [], spread: number[] = [], fed: number[] = []; let young = 0, got = 0;
  for (let t = 1; t <= end; t++) {
    w.step(); w.events.length = 0;
    if (t % 97 === 0) for (const x of w.creatures) if (t - x.born < 600 && x.parent) { young++; if (x.got === t) got++; }
    if (t % YEAR === 0) {
      const g = w.creatures.map((x) => x.genome[G.care]!), m = g.reduce((s, v) => s + v, 0) / (g.length || 1);
      gene.push(round(m)); spread.push(round(g.filter((v) => v >= 0.25).length / (g.length || 1))); fed.push(round(got / (young || 1))); young = got = 0;
    }
    if (t < 3 * YEAR || t % DAY) continue;
    const h = w.creatures.filter((x) => x.genome[G.diet]! > 0.45).length, s = w.creatures.filter((x) => x.genome[G.aqua]! > 0.6).length, land = w.creatures.length - s;
    const o = t <= 10 * YEAR ? early : late;
    o.days++; o.pop += w.creatures.length; o.hunt += h; o.swim += s; o.species += [...w.species.values()].filter((x) => x.recognised).length;
    if (h >= 5) o.hunters++;
    if (s >= 15) o.swimmers++;
    if (h >= 5 && s >= 15 && land >= 15) o.all++;
  }
  console.log(JSON.stringify({ seed: +seed, rule: a, early, late, gene, spread, fed, gen: w.maxGen }));
}
