/**
 * Junta o que `race` escreveu e responde às três perguntas. Uso: race-table [pasta com os ficheiros] — um ficheiro por ilha, por braço e por prova.
 * A unidade é a ilha. Nada se arredonda antes do fim, e uma ilha que não se pode medir diz-se e fica de fora.
 */
import { readdirSync, readFileSync } from 'node:fs';

type Row = (number | null)[];
interface Evolved { seed: number; arm: string; carapaca: Row; carapacaPresas: Row; carapacaCacadores: Row; dentesPresas: Row; dentesCacadores: Row; mutacao: Row; tamanhoPresas: Row; presas: number[]; prova?: { carapaca: number | null; dentes: number | null }; noticia: Record<string, number>; equilibrio: Record<string, number> }
interface Trial { seed: number; arm: string; mode: string; anos: number[]; quantos: [number, number][]; presas: (number[] | null)[][] }
const dir = process.argv[2] ?? '.', files = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Evolved | Trial);
const evolved = files.filter((f): f is Evolved => !('mode' in f)), trials = files.filter((f): f is Trial => 'mode' in f), seeds = [...new Set(evolved.map((f) => f.seed))].sort();
/** Erros-padrão que uma diferença tem de passar, bichos que tem de haver de cada lado num ano da prova, e o mínimo de presas por caçador e por dia. */
const SURE = 2.3, ENOUGH = 5, SOME = 0.05;
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length, f = (v: number, d = 3) => v.toFixed(d).replace('.', ',');
function say(name: string, pairs: (number | null)[]): void {
  const v = pairs.filter((x): x is number => x !== null && Number.isFinite(x)); if (v.length < 3) { console.log(`${name}: só ${v.length} ilhas`); return; }
  const m = mean(v), se = Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1) / v.length), z = m / se;
  console.log(`${name}: ${f(m)} (ep ${f(se)}), ${f(z, 2)} ep, ${v.length} ilhas, ${v.filter((x) => x > 0).length} para cima → ${z > SURE ? 'SIM' : z < -SURE ? 'AO CONTRÁRIO' : 'não sei'}   [${pairs.map((x) => x === null ? '—' : f(x, 2)).join(' ')}]`);
}
const of = (seed: number, arm: string) => evolved.find((e) => e.seed === seed && e.arm === arm);
/** Média dos anos 21 a 30, sem os anos em que não havia ninguém para medir. */
const late = (e: Evolved | undefined, k: 'carapaca' | 'carapacaPresas' | 'carapacaCacadores' | 'dentesPresas' | 'dentesCacadores' | 'mutacao' | 'tamanhoPresas') => { const v = e?.[k].slice(20).filter((x): x is number => x !== null) ?? []; return v.length ? mean(v) : null; };
const minus = (a: number | null, b: number | null) => a === null || b === null ? null : a - b;
const arms = (k: Parameters<typeof late>[1]) => { for (const a of ['ligado', 'neutro']) { const v = seeds.map((s) => late(of(s, a), k)); console.log(`  ${a} ${k}: ${f(mean(v.filter((x): x is number => x !== null)))}  [${v.map((x) => x === null ? '—' : f(x, 2)).join(' ')}]`); } };
const paired = (k: Parameters<typeof late>[1]) => seeds.map((s) => minus(late(of(s, 'ligado'), k), late(of(s, 'neutro'), k)));

console.log(`Sementes ${seeds.join(' ')}\n\n1. Os genes sobem acima do acaso? (anos 21 a 30, ligado − neutro)`);
arms('carapaca'); arms('dentesCacadores'); say('CARAPAÇA, todos', paired('carapaca')); say('DENTES, caçadores', paired('dentesCacadores'));
const lot = (arm: string, k: 'carapaca' | 'dentes') => seeds.map((s) => minus(of(s, arm)?.prova?.[k] ?? null, 0.5));
say('PROVA DIRETA, carapaça a meio contra nenhuma (parte dos descendentes, menos metade)', lot('ligado', 'carapaca')); say('PROVA DIRETA, dentes a meio contra nenhuns, caçadores', lot('ligado', 'dentes'));
console.log('  só descrição:'); say('  prova nas ilhas que nunca os conheceram, carapaça', lot('neutro', 'carapaca')); say('  prova nas ilhas que nunca os conheceram, dentes', lot('neutro', 'dentes')); say('  carapaça das presas', paired('carapacaPresas')); say('  carapaça dos caçadores', paired('carapacaCacadores')); say('  dentes das presas', paired('dentesPresas')); say('  tamanho das presas', paired('tamanhoPresas'));

/** De −1 a 1: quanto o primeiro é maior do que o segundo, em relação à soma dos dois. Uma ilha com muita caça não pesa mais do que as outras. */
const index = (a: number, b: number) => (a - b) / (a + b);
/** Uma ilha numa prova: quanto menos presas do último ano morrem do que do primeiro, e quanto mais caçam os caçadores do último do que os do primeiro. */
function race(seed: number, arm: string, mode: string): { prey: number; hunters: number; cells: number[][] } | null {
  const t = trials.find((x) => x.seed === seed && x.arm === arm && x.mode === mode); if (!t || t.quantos.some(([p, h]) => p < ENOUGH || h < ENOUGH)) return null;
  const cells = t.presas.map((r) => r.map((c) => mean(c!))), all = mean(cells.flat()), last = cells.length - 1; if (all < SOME) return null;
  return { prey: index(mean(cells[0]!), mean(cells[last]!)), hunters: index(mean(cells.map((r) => r[last]!)), mean(cells.map((r) => r[0]!))), cells: cells.map((r) => r.map((x) => x / all)) };
}
console.log('\n2. A corrida no tempo (presas mortas por caçador e por dia, do ano 10 para o 30: diferença a dividir pela soma, de −1 a 1)');
const get = (arm: string, mode: string) => seeds.map((s) => race(s, arm, mode));
const on = get('ligado', 'ligado'), dull = get('ligado', 'dormente'), none = get('neutro', 'dormente'), side = (v: ReturnType<typeof get>, k: 'prey' | 'hunters') => v.map((x) => x && x[k]);
say('PRESAS defendem-se melhor', side(on, 'prey')); say('CAÇADORES caçam mais', side(on, 'hunters'));
say('PRESAS, o que se deve à carapaça e aos dentes', side(on, 'prey').map((x, i) => minus(x, side(dull, 'prey')[i]!))); say('CAÇADORES, o que se deve à carapaça e aos dentes', side(on, 'hunters').map((x, i) => minus(x, side(dull, 'hunters')[i]!)));
console.log('  só descrição:'); say('  presas, com os genes dormentes', side(dull, 'prey')); say('  caçadores, com os genes dormentes', side(dull, 'hunters')); say('  presas, ilhas neutras', side(none, 'prey')); say('  caçadores, ilhas neutras', side(none, 'hunters'));
for (const [name, v] of [['ligado', on], ['ligado, dormente', dull], ['neutro, dormente', none]] as const) {
  const ok = v.filter((x) => !!x); if (!ok.length) continue;
  console.log(`  ${name}, ${ok.length} ilhas; linhas: presas de cada ano, colunas: caçadores de cada ano, em vezes a média da ilha`);
  for (let p = 0; p < ok[0]!.cells.length; p++) console.log(`    ${ok[0]!.cells.map((_, h) => f(mean(ok.map((x) => x!.cells[p]![h]!)), 2)).join('  ')}`);
}

console.log('\n3. O gene da mutação trava menos? (anos 21 a 30, ligado − neutro)'); arms('mutacao'); say('MUTAÇÃO', paired('mutacao'));
console.log('\nO equilíbrio, anos 4 a 30, só descrição');
for (const k of Object.keys(evolved[0]?.equilibrio ?? {})) { const v = (a: string) => mean(seeds.map((s) => of(s, a)).filter((x) => !!x).map((x) => x!.equilibrio[k]!)); console.log(`  ${k}: ${f(v('ligado'), 2)} e ${f(v('neutro'), 2)}`); say('  ', seeds.map((s) => minus(of(s, 'ligado')?.equilibrio[k] ?? null, of(s, 'neutro')?.equilibrio[k] ?? null))); }
for (const a of ['ligado', 'neutro']) console.log(`  presas por ano, ${a}: ${f(mean(evolved.filter((e) => e.arm === a).map((e) => mean(e.presas.slice(3)))), 0)}`);
console.log('  notícias:', evolved.filter((e) => e.arm === 'ligado').map((e) => `${e.seed} ${JSON.stringify(e.noticia)}`).join(' '));
