/**
 * Os bichos repartem o dia entre si?
 *
 * owls evolui [semente] [anos] [braço]
 *   braço: «noite» (a regra toda) ou «neutro» (o gene muda e herda-se, mas nem ele, nem o brilho, nem o descanso fazem nada: a história é a de uma
 *   ilha sem a regra). Uma linha de JSON por ilha.
 * owls junta [pasta]
 *   Lê uma pasta com um ficheiro por ilha e por braço e responde. A unidade é a ilha, e nada se arredonda antes do fim.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { isNight } from './engine/night.ts';
import { World } from './engine/world.ts';
import { waysOfLife } from './ways.ts';

/** Um bicho: refeições de noite e ao todo, instantes de noite e ao todo, o gene em milésimos e a espécie. */
type Life = [dark: number, meals: number, night: number, ticks: number, gene: number, species: number];
interface Isle { seed: number; arm: string; ms: number; noticia: number | null; vidas: Life[]; /** médias dos anos que contam */ dia: Record<string, number>; caminho: { gene: number; bichos: number }[] }
const ARMS = ['noite', 'neutro'] as const;
/** Primeiro ano que conta, refeições que um bicho tem de ter feito e dias que tem de ter vivido nesses anos (quem só viu uma tarde não escolheu a hora), e erros-padrão que uma diferença de cinco pares tem de passar. */
const FROM = 16, MEALS = 20, DAYS = 3, SURE = 2.78;
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0), mean = (v: number[]) => sum(v) / v.length;

function evolve(seed: number, years: number, arm: string): void {
  if (!ARMS.includes(arm as never)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed), late = Math.min(FROM - 1, years / 2) * YEAR, all = new Map<number, { life: Life; eaten: number }>(), t0 = performance.now(), day: Record<string, number[]> = {}, note = (k: string, v: number) => { (day[k] ??= []).push(v); }, caminho: Isle['caminho'] = []; let noticia: number | null = null;
  w.darken(); w.nightNumb = arm === 'neutro';
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'noturnos') noticia = t / YEAR; w.events.length = 0;
    const c = w.creatures, dark = isNight(t);
    if (t % YEAR === 0) caminho.push({ gene: mean(c.map((x) => x.genome[G.night]!)), bichos: c.length });
    if (t <= late) continue;
    for (const x of c) {
      let o = all.get(x.id); if (!o) all.set(x.id, o = { life: [0, 0, 0, 0, Math.round(x.genome[G.night]! * 1000), x.species], eaten: x.born === t ? 0 : x.eaten });
      const n = x.eaten - o.eaten; o.eaten = x.eaten; o.life[1] += n; o.life[3]++; if (dark) { o.life[0] += n; o.life[2]++; }
    }
    if (t % (DAY / 8) === 0) { const k = dark ? 'Noite' : 'Dia'; note(`brilho${k}`, mean(c.map((x) => Math.max(0, x.out[4]!)))); note(`andar${k}`, mean(c.map((x) => Math.max(0, x.out[0]!)))); }
    if (t % DAY === 0) { const g = c.map((x) => x.genome[G.night]!), m = mean(g); note('modos', waysOfLife(c)); note('habitantes', c.length); note('especies', [...w.species.values()].filter((s) => s.recognised).length); note('gene', m); note('geneDesvio', Math.sqrt(mean(g.map((v) => (v - m) ** 2)))); }
  }
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / years / YEAR, noticia, vidas: [...all.values()].map((o) => o.life).filter((l) => l[1] >= MEALS), dia: Object.fromEntries(Object.entries(day).map(([k, v]) => [k, mean(v)])), caminho } satisfies Isle));
}

const shares = (v: Life[]) => v.map((l) => l[0] / l[1]), grown = (e: Isle) => e.vidas.filter((l) => l[3] >= DAYS * DAY), variance = (v: number[]) => { const m = mean(v); return sum(v.map((x) => (x - m) ** 2)) / (v.length - 1); };
/** A variância que o acaso daria, se cada refeição de cada bicho calhasse de noite com a mesma sorte para todos. */
const luck = (all: Life[]) => { const p = mean(shares(all)); return mean(all.map((l) => p * (1 - p) / l[1])); };
/** O desvio-padrão que sobra tirando o acaso, em pontos percentuais. Tiram-se as variâncias, que é o que se pode subtrair. Se sobrar menos do que nada, fica negativo. */
const spread = (all: Life[]): number => { const v = variance(shares(all)) - luck(all); return Math.sign(v) * Math.sqrt(Math.abs(v)) * 100; };
const link = (e: Isle): number => { const all = grown(e), a = all.map((l) => l[4]), b = shares(all), x = mean(a), y = mean(b), d = Math.sqrt(sum(a.map((v) => (v - x) ** 2)) * sum(b.map((v) => (v - y) ** 2))); return d ? sum(a.map((v, i) => (v - x) * (b[i]! - y))) / d : 0; };
const f = (v: number, d = 2) => v.toFixed(d).replace('.', ',').replace('-', '−');
function report(dir: string): void {
  const all = readdirSync(dir).filter((x) => x.endsWith('.json')).sort().map((x) => JSON.parse(readFileSync(`${dir}/${x}`, 'utf8')) as Isle), seeds = [...new Set(all.map((e) => e.seed))].sort(), of = (s: number, a: string) => all.find((e) => e.seed === s && e.arm === a)!;
  const say = (name: string, v: (e: Isle) => number, d = 2, verdict = false) => {
    const [on, off] = ARMS.map((a) => seeds.map((s) => v(of(s, a)))) as [number[], number[]], x = on.map((a, i) => a - off[i]!), m = mean(x), se = Math.sqrt(variance(x) / x.length), z = m / se;
    console.log(`${name}: ${f(mean(on), d)} e ${f(mean(off), d)}, diferença ${f(m, d)} (ep ${f(se, d)}), ${f(z)} ep${verdict ? ` → ${z > SURE ? 'SIM' : z < -SURE ? 'AO CONTRÁRIO' : 'não sei'}` : ''}   [${on.map((a) => f(a, d)).join(' ')}] [${off.map((a) => f(a, d)).join(' ')}]`);
  };
  console.log(`Sementes ${seeds.join(' ')}; ${all[0]!.caminho.length} anos; ${ARMS.join(' e ')}\n`);
  say('DESVIO-PADRÃO da parte comida de noite, sem o acaso (pontos)', (e) => spread(grown(e)), 2, true);
  console.log('\nSó descrição');
  say('o mesmo, com o acaso', (e) => Math.sqrt(variance(shares(grown(e)))) * 100); say('o mesmo sem o acaso, com todos os que fizeram 20 refeições', (e) => spread(e.vidas)); say('bichos medidos', (e) => grown(e).length, 0); say('% das refeições feitas de noite', (e) => sum(e.vidas.map((l) => l[0])) / sum(e.vidas.map((l) => l[1])) * 100, 1); say('correlação entre o gene e comer de noite', link);
  for (const [k, d] of [['gene', 3], ['geneDesvio', 3], ['modos', 2], ['habitantes', 0], ['especies', 2], ['brilhoDia', 3], ['brilhoNoite', 3], ['andarDia', 3], ['andarNoite', 3]] as const) say(k, (e) => e.dia[k]!, d); say('ms por instante', (e) => e.ms, 3);
  for (const s of seeds) for (const arm of ARMS) { const e = of(s, arm); console.log(`\n${s} ${arm}${e.noticia ? `, notícia no ano ${f(e.noticia, 1)}` : ''}\n  gene: ${e.caminho.map((a) => Math.round(a.gene * 100)).join(' ')}\n  bichos: ${e.caminho.map((a) => a.bichos).join(' ')}`); }
}

const [what, a, b, c] = process.argv.slice(2);
if (what === 'evolui') evolve(Number(a ?? 1131), Number(b ?? 25), c ?? 'noite');
else if (what === 'junta') report(a ?? '.');
else throw new Error('owls evolui | owls junta');
