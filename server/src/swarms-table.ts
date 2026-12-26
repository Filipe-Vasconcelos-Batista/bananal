/** Junta o que `swarms.ts` escreveu, um ficheiro por ilha e por braço, e responde à pergunta. Uso: swarms-table [ficheiros] */
import { readFileSync } from 'node:fs';

type Row = { seed: number; arm: string; enxames: Record<string, number | null> | null; classes: Record<string, { dias: number; perda: number }>; dado: number[]; extra: { due: number; eaten: number } } & Record<string, unknown>;
const rows = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')) as Row), pick = (arm: string) => rows.filter((r) => r.arm === arm).sort((a, b) => a.seed - b.seed), bugs = pick('insetos'), fruit = pick('fruta');
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length, se = (v: number[]) => { const m = mean(v); return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1) / v.length); };
/** Insetos menos a mesma comida em fruta, semente a semente. Nada se arredonda antes daqui. */
function compare(name: string, key: string): void {
  const a = bugs.map((r) => r[key] as number), b = bugs.map((r) => fruit.find((f) => f.seed === r.seed)![key] as number), d = a.map((v, i) => v - b[i]!);
  console.log(`${name}\n  insetos ${mean(a).toFixed(3)}: ${a.map((v) => v.toFixed(2)).join(' ')}\n  fruta   ${mean(b).toFixed(3)}: ${b.map((v) => v.toFixed(2)).join(' ')}\n  diferença ${mean(d).toFixed(3)} (erro-padrão ${se(d).toFixed(3)}), ${(mean(d) / se(d)).toFixed(2)} erros-padrão, ${d.length} pares`);
}
console.log('=== A PERGUNTA ==='); compare('Espécies com nome', 'species'); compare('Parte de bichos pequenos (tamanho abaixo de 0,3)', 'small');
console.log('\n=== SÓ DESCRIÇÃO ===');
for (const [k, n] of [['kinds', 'Espécies que contam (inverso de Simpson)'], ['size', 'Tamanho médio'], ['pop', 'Habitantes'], ['all', 'Convivem os três modos de vida'], ['hunters', 'Com caçadores'], ['swimmers', 'Com nadadores'], ['landers', 'Com terrestres'], ['trees', 'Bananeiras'], ['pollen', 'Fruta por árvore, em vezes a de sempre'], ['ms', 'Milissegundos por instante']] as const) compare(n, k);
console.log('Fruta a mais: comida / devida', fruit.map((r) => `${r.seed}: ${(r.extra.eaten / r.extra.due).toFixed(2)}`).join(', ')); console.log('Energia tirada dos enxames, por ano, sem as picadas', bugs.map((r) => Math.round(mean(r.dado) * 4)).join(' '));
for (const [k, n] of [['n', 'enxames'], ['diet', 'parte que vive dos restos'], ['sting', 'ferrão médio'], ['hoard', 'mel médio'], ['all', 'famílias de cores que contam'], ['armed', 'o mesmo, pesadas pelo ferrão'], ['warns', 'famílias que avisam'], ['liars', 'mentirosos']] as const) console.log(`${n}: ${bugs.map((r) => r.enxames?.[k]?.toFixed(2) ?? '-').join(' ')}`);
for (const k of Object.keys(bugs[0]!.classes)) { const d = bugs.reduce((s, r) => s + r.classes[k]!.dias, 0), l = bugs.reduce((s, r) => s + r.classes[k]!.perda, 0); console.log(`${k}: ${d} dias-enxame, ${d ? (l / d).toFixed(2) : '-'} de energia comida por dia`); }
