/** Os mundos lado a lado, década a década. As frases só usam os números que vêm da ilha (server/src/store.ts), e não dizem porquê. */
import { YEAR } from './river.ts';

export interface Decade { de: number; nomes: number; duraram: number; cedo: number; bichos: number | null; especies: number | null }
export interface Decades { agora: number; decadas: Decade[] }
export interface Side { nome: string; porta: number; decadas: Decades | null }
/** Quantas décadas acabadas entram na conta dos tempos mais recentes. */
export const RECENT = 5;
export const comma = (n: number | null): string => n === null ? '–' : String(n).replace('.', ',');
export const finished = (d: Decade, now: number): boolean => now >= (d.de + 10) * YEAR;
/** As décadas de que já se sabe tudo: acabaram, e nenhuma das suas espécies tem nome há menos de cinco anos. */
export const settled = (w: Decades): Decade[] => w.decadas.filter((d) => finished(d, w.agora) && !d.cedo && w.agora >= (d.de + 15) * YEAR);
/** O primeiro ano chama-se 1, como nas outras páginas: a década que começa aos 130 anos de idade vai do ano 131 ao 140. */
export const years = (d: Decade): string => `${d.de + 1} a ${d.de + 10}`;
/** Quantas décadas cabem numa linha: tantas como tem o segundo mundo mais velho. O mais velho continua na linha de baixo, em vez de esmagar os outros. */
export function ruler(worlds: readonly Side[]): number {
  const long = worlds.flatMap((w) => w.decadas ? [w.decadas.decadas.length] : []).sort((a, b) => b - a);
  return Math.min(40, Math.max(10, long[1] ?? long[0] ?? 10));
}
export const rows = (list: readonly Decade[], width: number): Decade[][] => Array.from({ length: Math.ceil(list.length / width) }, (_, i) => list.slice(i * width, (i + 1) * width));
export interface Sum { from: number; to: number; decades: number; named: number; lasted: number }
export function recent(w: Decades): Sum | null {
  const last = settled(w).slice(-RECENT); if (!last.length) return null;
  return { from: last[0]!.de + 1, to: last.at(-1)!.de + 10, decades: last.length, named: last.reduce((n, d) => n + d.nomes, 0), lasted: last.reduce((n, d) => n + d.duraram, 0) };
}
/** Em cada cem, as que duraram. Quando são muito poucas, diz-se com uma casa decimal, para não parecer que foi nenhuma. */
export const share = (s: { named: number; lasted: number }): string => { if (!s.named) return '–'; const n = s.lasted / s.named * 100; return comma(n && n < 10 ? Math.max(0.1, Math.round(n * 10) / 10) : Math.round(n)); };
const species = (n: number): string => `${n} ${n === 1 ? 'espécie' : 'espécies'}`;
/** A frase por baixo de cada gráfico. */
export function sentence(w: Decades): string {
  const s = recent(w); if (!s) return 'Este mundo ainda não tem nenhuma década de que já se saiba tudo.';
  const known = settled(w), top = Math.max(...known.map((d) => d.duraram)), best = known.filter((d) => d.duraram === top);
  const now = s.named ? `Do ano ${s.from} ao ${s.to} ${s.named === 1 ? 'recebeu' : 'receberam'} nome ${species(s.named)} e ${s.lasted === 1 ? 'durou 1' : s.lasted ? `duraram ${s.lasted}` : 'não durou nenhuma'}` : `Do ano ${s.from} ao ${s.to} nenhuma espécie recebeu nome`;
  return top ? `${now}; o máximo numa só década ${top === 1 ? 'foi 1' : `foram ${top}`}, ${best.length > 1 ? 'pela primeira vez ' : ''}do ano ${best[0]!.de + 1} ao ${best[0]!.de + 10}.` : `${now}; nunca durou nenhuma.`;
}
const list = (names: string[]): string => names.length < 2 ? names.join() : `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`;
/** A resposta de cima. Só compara mundos que já tenham cinco décadas contadas, para o tempo ser igual para todos. */
export function answer(worlds: readonly Side[]): string[] {
  const all = worlds.flatMap((w) => { const s = w.decadas && recent(w.decadas); return s && s.decades === RECENT ? [{ name: w.nome, ...s }] : []; }); if (all.length < 2) return [];
  type Named = Sum & { name: string };
  const pick = (by: (s: Sum) => number, end: (...n: number[]) => number, from = all) => { const top = end(...from.map(by)); return from.filter((s) => by(s) === top); };
  const most = pick((s) => s.lasted, Math.max), least = pick((s) => s.lasted, Math.min), some = all.filter((s) => s.named), part = (s: Sum) => s.lasted / s.named, rich = pick(part, Math.max, some), poor = pick(part, Math.min, some);
  const of = (s: Named[]) => list(s.map((x) => `${x.name} (${x.lasted} em ${x.named})`)); if (!some.length || most.length === all.length) return [];
  return [`Ficaram mais espécies em ${of(most)}, e menos em ${of(least)}.`, ...(rich.length < some.length ? [`Em proporção, ficaram mais em ${of(rich)}, e menos em ${of(poor)}.`] : [])];
}
/** O que se lê ao tocar numa década, e o que ouve quem não vê o gráfico. */
export function reading(d: Decade, now: number): string {
  const sure = d.nomes - d.cedo, out = [`Anos ${years(d)}${finished(d, now) ? '' : ', década a meio'}: ${species(d.nomes)} com nome`];
  if (sure || !d.nomes) out.push(`${d.duraram} ${d.duraram === 1 ? 'durou' : 'duraram'} 5 anos ou mais`); if (d.cedo) out.push(`${d.cedo} ainda por saber`);
  return `${out.join(', ')}. Em média, ${comma(d.bichos)} bichos e ${comma(d.especies)} espécies vivas.`;
}
