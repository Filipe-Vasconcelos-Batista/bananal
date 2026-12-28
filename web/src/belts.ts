/** As faixas do calor: geometria do desenho e o que se diz dele. O tempo corre para a direita, e para cima é mais longe do equador. */
import { YEAR } from './river.ts';
import { bandAt, chillAt, driftAt, warmAt, type Skies } from './tide.ts';

/** [medida, quantos, distância ao equador, calor, no frio, no calor, andado], tudo em centésimos (ver server/src/ranges.ts). */
export type Point = [i: number, count: number, away: number, heat: number, cold: number, hot: number, walked: number];
export interface Line { id: number; name: string; parent: number; born: number; died: number | null; now: number; hue: number; at: Point[] }
export interface BeltsData { now: number; since: number | null; equator: number; eras: number | null; ticks: number[]; lines: Line[] }
/** Acima disto é quente, abaixo do simétrico é frio, e no meio é ameno. O mesmo de server/src/engine/eras.ts. */
export const ZONE = 1 / 3;
const SEASON = YEAR / 4;

export interface Frame { from: number; to: number; w: number; h: number; /** a distância que fica no cimo do desenho */ top: number }
/** Uma história curta deixa espaço vazio à direita. O cimo fica um pouco acima de quem vive mais longe, para não gastar o ecrã com mar. */
export function frame(d: BeltsData, w: number, h: number): Frame {
  const from = d.ticks[0] ?? 0, far = Math.max(0, ...d.lines.flatMap((l) => l.at.map((p) => p[2])));
  return { from, to: Math.max(d.ticks.at(-1) ?? 0, from + YEAR), w, h, top: Math.min(1, Math.max(0.6, far / 100 + 0.08)) };
}
export const across = (f: Frame, tick: number): number => (tick - f.from) / (f.to - f.from) * f.w;
export const up = (f: Frame, away: number): number => f.h - Math.min(1, away / f.top) * f.h;
/** A mancha onde faz pelo menos este calor, do equador para cima. As eras só dependem da data: também se sabe de antes de haver medidas. */
export function warm(f: Frame, d: Pick<BeltsData, 'equator' | 'eras'>, heat: number, /** as cinzas que taparam o sol */ skies?: Skies, /** e o gás que segura o calor */ gas?: readonly (readonly [number, number])[]): string {
  const n = Math.max(2, Math.min(400, Math.round((f.to - f.from) / SEASON))); let s = `M0 ${f.h}`;
  for (let i = 0; i <= n; i++) { const t = f.from + (f.to - f.from) * i / n; s += `L${across(f, t).toFixed(1)} ${up(f, bandAt(heat, driftAt(d.eras, t) - chillAt(skies, t) + warmAt(gas, t), d.equator)).toFixed(1)}`; }
  return `${s}L${f.w} ${f.h}Z`;
}
/** O traço de uma espécie, a sair de onde estava aquela de que descende. */
export function trace(f: Frame, d: BeltsData, l: Line, mother?: Line): string {
  const first = l.at[0]!, near = mother?.at.filter((p) => p[0] <= first[0]).at(-1), all = near && (near[0] < first[0] || near[2] !== first[2]) ? [near, ...l.at] : l.at;
  const p = (q: Point) => `${across(f, d.ticks[q[0]]!).toFixed(1)} ${up(f, q[2] / 100).toFixed(1)}`;
  return all.length === 1 ? `M${p(all[0]!)}h.01` : `M${all.map(p).join('L')}`;
}
/** Quem está mais perto deste ponto do desenho, e em que medida. */
export function nearest(f: Frame, d: BeltsData, x: number, y: number, reach: number): { id: number; k: number } | null {
  let best: { id: number; k: number } | null = null, least = reach * reach;
  for (const l of d.lines) l.at.forEach((p, k) => { const v = (across(f, d.ticks[p[0]]!) - x) ** 2 + (up(f, p[2] / 100) - y) ** 2; if (v < least) { least = v; best = { id: l.id, k }; } });
  return best;
}
/** Onde se escreve o nome das vivas, sem se taparem. Se não couberem todas, ficam as que são mais. */
export function names(f: Frame, d: BeltsData, gap: number): { l: Line; from: number; y: number }[] {
  const all = d.lines.filter((l) => l.died === null && l.at.at(-1)![0] >= d.ticks.length - 2).sort((a, b) => b.now - a.now || a.id - b.id).slice(0, Math.floor(f.h / gap)).map((l) => ({ l, from: up(f, l.at.at(-1)![2] / 100), y: 0 })).sort((a, b) => a.from - b.from || a.l.id - b.l.id);
  all.forEach((n, i) => { n.y = Math.max(n.from, i ? all[i - 1]!.y + gap : gap / 2); });
  for (let i = all.length - 1, limit = f.h - gap / 2; i >= 0; i--, limit -= gap) all[i]!.y = Math.min(all[i]!.y, limit);
  return all;
}
/** Em que faixas vivem, numa frase. */
export function zones([, , , , cold, hot]: Point): string {
  const parts = ([[cold, 'no frio'], [Math.max(0, 100 - cold - hot), 'no ameno'], [hot, 'no quente']] as const).filter(([n]) => n >= 5).sort((a, b) => b[0] - a[0]);
  return parts[0]![0] >= 95 ? `Vivem quase todos ${parts[0]![1]}.` : `Em cada 100, ${parts.map(([n, s]) => `${n} vivem ${s}`).join(', ').replace(/, ([^,]*)$/, ' e $1')}.`;
}
/** Quanto andaram desde o último auge, eles e as mães, ou desde o princípio se ainda não houve nenhum. Só onde há eras é que há auges. */
export function walked([, , , , , , n]: Point, eras: number | null, tick: number): string {
  if (!eras) return ''; const since = tick < eras / 4 * YEAR ? 'Desde o princípio' : 'Desde o último auge do clima';
  return Math.abs(n) < 2 ? `${since} quase não saíram do sítio a andar.` : `${since} andaram ${Math.abs(n)}% desse caminho ${n > 0 ? 'para as pontas' : 'para o equador'}, de mães para crias.`;
}
