/**
 * Se os bichos escolherem com quem têm crias, há mais espécies vivas?
 *
 * suitors evolui [semente] [anos] [braço]
 *   braço: «escolhe» (a regra toda) ou «neutro» (os genes mudam e herdam-se, mas não fazem nada: a história é a de uma ilha sem a regra, em que
 *   cada um fica com o primeiro da sua espécie que lhe toca). Uma linha de JSON por ilha, com as médias de cada ano.
 * suitors junta [pasta]
 *   Lê uma pasta com um ficheiro por ilha e por braço e responde. A unidade é a ilha, e nada se arredonda antes do fim.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { DAY, YEAR } from './engine/config.ts';
import { G } from './engine/genome.ts';
import { World } from './engine/world.ts';

/** Médias dia a dia, menos as crias: todas, as que têm dois pais, e as que os têm de espécies diferentes. */
interface Year { especies: number; bichos: number; exigencia: number; crias: number; dois: number; cruzadas: number }
interface Isle { seed: number; arm: string; ms: number; noticias: number[]; anos: Year[] }
const ARMS = ['escolhe', 'neutro'] as const;

function evolve(seed: number, years: number, arm: string): void {
  if (!ARMS.includes(arm as never)) throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed), anos: Year[] = [], noticias: number[] = [], t0 = performance.now(), blank = (): Year => ({ especies: 0, bichos: 0, exigencia: 0, crias: 0, dois: 0, cruzadas: 0 });
  w.choose(); w.courtNumb = arm === 'neutro'; let y = blank();
  w.wed = (c, mate) => { y.crias++; if (mate) { y.dois++; if (mate.species !== c.species) y.cruzadas++; } };
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'separam-se') noticias.push(t / YEAR); w.events.length = 0;
    if (t % DAY) continue;
    const n = w.creatures.length, k = DAY / YEAR; y.especies += [...w.species.values()].filter((s) => s.recognised).length * k; y.bichos += n * k; if (n) y.exigencia += w.creatures.reduce((s, c) => s + c.genome[G.choosy]!, 0) / n * k;
    if (t % YEAR === 0) { anos.push(y); y = blank(); }
  }
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / years / YEAR, noticias, anos } satisfies Isle));
}

/** Primeiro ano que conta, e erros-padrão que uma diferença de cinco pares tem de passar. */
const FROM = 16, SURE = 2.78;
const f = (v: number, d = 2) => v.toFixed(d).replace('.', ',').replace('-', '−'), sum = (v: number[]) => v.reduce((a, b) => a + b, 0), mean = (v: number[]) => sum(v) / v.length;
function report(dir: string): void {
  const all = readdirSync(dir).filter((x) => x.endsWith('.json')).map((x) => JSON.parse(readFileSync(`${dir}/${x}`, 'utf8')) as Isle), seeds = [...new Set(all.map((e) => e.seed))].sort(), of = (s: number, a: string) => all.find((e) => e.seed === s && e.arm === a)!;
  const say = (name: string, v: (e: Isle) => number, d = 2, verdict = false) => {
    const [on, off] = ARMS.map((a) => seeds.map((s) => v(of(s, a)))) as [number[], number[]], x = on.map((a, i) => a - off[i]!), m = mean(x), se = Math.sqrt(sum(x.map((g) => (g - m) ** 2)) / (x.length - 1) / x.length), z = m / se;
    console.log(`${name}: ${f(mean(on), d)} e ${f(mean(off), d)}, diferença ${f(m, d)} (ep ${f(se, d)}), ${f(z)} ep${verdict ? ` → ${z > SURE ? 'SIM' : z < -SURE ? 'AO CONTRÁRIO' : 'não sei'}` : ''}   [${on.map((a) => f(a, d)).join(' ')}] [${off.map((a) => f(a, d)).join(' ')}]`);
  };
  const late = (e: Isle) => e.anos.slice(FROM - 1), avg = (k: keyof Year) => (e: Isle) => mean(late(e).map((a) => a[k])), part = (k: 'dois' | 'cruzadas') => (e: Isle) => sum(late(e).map((a) => a[k])) / sum(late(e).map((a) => a.crias)) * 100;
  console.log(`Sementes ${seeds.join(' ')}; anos ${FROM} a ${all[0]!.anos.length}; ${ARMS.join(' e ')}\n`);
  say('ESPÉCIES com nome e vivas', avg('especies'), 2, true);
  console.log('\nSó descrição');
  say('habitantes', avg('bichos'), 0); say('exigência média', avg('exigencia'), 3); say('% das crias com dois pais', part('dois'), 1); say('% das crias entre espécies', part('cruzadas'), 1); say('notícias de separação', (e) => e.noticias.length, 1); say('ms por instante', (e) => e.ms, 3);
  for (const s of seeds) for (const arm of ARMS) { const e = of(s, arm); console.log(`\n${s} ${arm}\n  espécies: ${e.anos.map((a) => f(a.especies, 1)).join(' ')}\n  exigência: ${e.anos.map((a) => Math.round(a.exigencia * 100)).join(' ')}`); }
}

const [what, a, b, c] = process.argv.slice(2);
if (what === 'evolui') evolve(Number(a ?? 1071), Number(b ?? 25), c ?? 'escolhe');
else if (what === 'junta') report(a ?? '.');
else throw new Error('suitors evolui | suitors junta');
