/**
 * Com vários ataques e várias resistências, a pergunta continua a mudar?
 *
 * turnover evolui [semente] [anos] [braço]
 *   braço: «ligado» (a regra toda) ou «neutro» (os genes mudam e herdam-se, mas não fazem nada nem custam nada, e por isso a história é a de
 *   uma ilha sem a regra). Uma linha de JSON por ilha, com a parte da boca dos caçadores que vai para cada ataque, ano a ano.
 * turnover junta [pasta]
 *   Lê uma pasta com um ficheiro por ilha e por braço e responde. A unidade é a ilha, e nada se arredonda antes do fim.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { ATTACKS, kitOf } from './engine/attacks.ts';
import { DAY, SEASON, YEAR } from './engine/config.ts';
import { G, type Genome } from './engine/genome.ts';
import { World } from './engine/world.ts';

const hunts = (g: Genome) => g[G.diet]! > 0.45, mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
type Mix = [number, number, number];
interface Year { boca: Mix | null; resistem: Mix | null; mortes: number[] | null; presas: number; bichos: number; cacadores: number; especies: number; tamCacadores: number | null; tamPresas: number | null; tresModos: number }
interface Isle { seed: number; arm: string; ms: number; noticia: number | null; anos: Year[] }

function evolve(seed: number, years: number, arm: string): void {
  if (arm !== 'ligado' && arm !== 'neutro') throw new Error(`braço desconhecido: ${arm}`);
  const w = new World(seed), anos: Year[] = [], t0 = performance.now(); let noticia: number | null = null;
  w.attacks = w.attacksMutate = true; w.attacksNumb = arm === 'neutro';
  let mouths: Mix[] = [], bodies: Mix[] = [], hs: number[] = [], ps: number[] = [], day = { n: 0, all: 0, pop: 0, hunt: 0, species: 0 }, presas = 0;
  const mix = (v: Mix[]): Mix | null => v.length ? [0, 1, 2].map((i) => mean(v.map((x) => x[i]!))) as Mix : null, avg = (v: number[]) => v.length ? mean(v) : null;
  for (let t = 1; t <= years * YEAR; t++) {
    w.step(); for (const e of w.events) if (e.type === 'ano') presas = +e.data.predacao!; else if (e.type === 'veneno') noticia = t / YEAR; w.events.length = 0;
    if (t % DAY === 0) {
      const h = w.creatures.filter((c) => hunts(c.genome)).length, s = w.creatures.filter((c) => c.genome[G.aqua]! > 0.6).length;
      day.n++; day.pop += w.creatures.length; day.hunt += h; day.species += [...w.species.values()].filter((x) => x.recognised).length; if (h >= 5 && s >= 15 && w.creatures.length - s >= 15) day.all++;
    }
    if (t % SEASON) continue;
    // Juntam-se os bichos das quatro medidas do ano, e só depois se faz a média.
    for (const c of w.creatures) { const k = kitOf(c.genome), size = c.genome[G.size]!; bodies.push([...k.body]); if (hunts(c.genome)) { mouths.push([...k.mouth]); hs.push(size); } else ps.push(size); }
    if (t % YEAR) continue;
    anos.push({ boca: mix(mouths), resistem: mix(bodies), mortes: w.foes.last && [...w.foes.last], presas, bichos: day.pop / day.n, cacadores: day.hunt / day.n, especies: day.species / day.n, tamCacadores: avg(hs), tamPresas: avg(ps), tresModos: day.all / day.n });
    mouths = []; bodies = []; hs = []; ps = []; day = { n: 0, all: 0, pop: 0, hunt: 0, species: 0 };
  }
  console.log(JSON.stringify({ seed, arm, ms: (performance.now() - t0) / years / YEAR, noticia, anos } satisfies Isle));
}

/** Primeiro ano que conta, anos com caçadores que uma ilha tem de ter para contar, e erros-padrão que uma diferença de cinco pares tem de passar. */
const FROM = 6, ENOUGH = 10, SURE = 2.78;
const f = (v: number, d = 3) => v.toFixed(d).replace('.', ',').replace('-', '−'), gap = (a: Mix, b: Mix) => a.reduce((s, v, i) => s + Math.abs(v - b[i]!), 0) / 2;
/** Quanto a mistura andou de um ano para o outro, menos o que ficou andado do primeiro ano ao último: o que foi e voltou. */
function turning(e: Isle): number { const v = e.anos.slice(FROM - 1).map((a) => a.boca).filter((x): x is Mix => !!x); return v.length < ENOUGH ? NaN : v.slice(1).reduce((s, x, i) => s + gap(x, v[i]!), 0) - gap(v[0]!, v.at(-1)!); }
/** Quantas vezes outro ataque passou para a frente, por pelo menos dez pontos. */
function leads(e: Isle): number { let top = 0, n = 0; for (const { boca } of e.anos) if (boca) for (let i = 0; i < 3; i++) if (boca[i]! > boca[top]! + 0.1) { top = i; n++; } return n; }
function report(dir: string): void {
  const all = readdirSync(dir).filter((x) => x.endsWith('.json')).map((x) => JSON.parse(readFileSync(`${dir}/${x}`, 'utf8')) as Isle), seeds = [...new Set(all.map((e) => e.seed))].sort(), of = (s: number, a: string) => all.find((e) => e.seed === s && e.arm === a)!;
  const say = (name: string, v: (e: Isle) => number, d = 3, verdict = false) => {
    const on = seeds.map((s) => v(of(s, 'ligado'))), off = seeds.map((s) => v(of(s, 'neutro'))), x = on.map((a, i) => a - off[i]!).filter(Number.isFinite), m = mean(x), se = Math.sqrt(x.reduce((s, y) => s + (y - m) ** 2, 0) / (x.length - 1) / x.length), z = m / se;
    const both = (v: number[]) => mean(v.filter((_, i) => Number.isFinite(on[i]! - off[i]!)));
    console.log(`${name}${x.length < seeds.length ? ` (só ${x.length} pares)` : ''}: ${f(both(on), d)} e ${f(both(off), d)}, diferença ${f(m, d)} (ep ${f(se, d)}), ${f(z, 2)} ep${verdict ? ` → ${z > SURE ? 'SIM' : z < -SURE ? 'AO CONTRÁRIO' : 'não sei'}` : ''}   [${on.map((a) => f(a, d)).join(' ')}] [${off.map((a) => f(a, d)).join(' ')}]`);
  };
  const late = (k: (a: Year) => number) => (e: Isle) => mean(e.anos.slice(FROM - 1).map(k));
  console.log(`Sementes ${seeds.join(' ')}; anos ${FROM} a ${all[0]!.anos.length}; ligado e neutro\n`);
  say('IDA E VOLTA da mistura de ataques', turning, 3, true);
  console.log('\nSó descrição');
  say('trocas de ataque à frente', leads, 1); say('mortes por dentada por ano', late((a) => a.presas), 0); say('caçadores', late((a) => a.cacadores), 0); say('bichos', late((a) => a.bichos), 0); say('espécies', late((a) => a.especies), 1); say('tempo com os três modos de vida', late((a) => a.tresModos), 2);
  say('tamanho das presas', late((a) => a.tamPresas ?? 0), 2); say('ms por instante', (e) => e.ms, 3);
  for (const s of seeds) for (const arm of ['ligado', 'neutro']) {
    const e = of(s, arm), pc = (m: Mix | null) => m ? m.map((v) => String(Math.round(v * 100)).padStart(2)).join('/') : '—';
    console.log(`\n${s} ${arm}${e.noticia ? `, venenosos no ano ${f(e.noticia, 1)}` : ''}\n  boca (${ATTACKS.join('/')}): ${e.anos.map((a) => pc(a.boca)).join(' ')}\n  resistem (pele/escorrega/antídoto): ${e.anos.map((a) => pc(a.resistem)).join(' ')}\n  mortes por ataque: ${e.anos.map((a) => a.mortes?.map(Math.round).join('/')).join(' ')}\n  caçadores: ${e.anos.map((a) => Math.round(a.cacadores)).join(' ')}`);
  }
}

const [what, a, b, c] = process.argv.slice(2);
if (what === 'evolui') evolve(Number(a ?? 1011), Number(b ?? 25), c ?? 'ligado');
else if (what === 'junta') report(a ?? '.');
else throw new Error('turnover evolui | turnover junta');
