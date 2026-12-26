import { bandAt, latitude } from './eras.ts';

/**
 * Atrás da faixa. Num mundo com equador e eras, a faixa de que uma família gosta anda para as pontas e volta. Aqui só se observa: de um auge
 * ao seguinte, compara-se o sítio onde vivia cada espécie, medido em distância ao equador, com o sítio onde vive agora a descendência dela, e
 * com aquele para onde foi a faixa. É a descendência, e não a espécie, porque quase nenhuma espécie dura de um auge ao outro: vai mudando de nome.
 *
 * Uma família muda de sítio de duas maneiras, e as contas separam-nas sem resto. Cada bicho sabe a que distância do equador estava no auge
 * anterior o seu antepassado desse dia, pela linha das mães. O que vai daí até onde ele está foi andado, por ele, pela mãe, pela avó. O resto é de
 * uns terem deixado mais descendência do que outros: morreu-se mais de um lado e nasceu-se mais do outro, sem ninguém ir a lado nenhum.
 */
/** Quantos são precisos para se dizer onde vive uma espécie, ou uma família. */
export const PACK = 12;
/** Para ser notícia: o que uma família tem de se deslocar, em partes do caminho do equador à ponta, e quantas vezes o erro da própria medida. */
export const CLEAR = 0.12, SURE = 3;

export interface Herd { id: number; n: number; /** distância média ao equador */ at: number; /** quadrado do erro dessa média */ slack: number; /** calor médio dos sítios onde estão */ heat: number }
/** O que se guarda de um auge até ao seguinte. */
export interface Trail { since: number; drift: number; was: (Herd & { name: string })[] }
export const copyTrail = (t: Trail): Trail => ({ ...t, was: t.was.map((h) => ({ ...h })) });
interface Placed { species: number; /** a espécie do antepassado que vivia no último auge, ou 0 se não o tem */ stock: number; x: number; y: number; anchor: number }

/** Se neste instante a era está no auge do calor ou do frio: a um quarto e a três quartos da volta. `season` é quantas estações passaram. */
export const peaks = (period: number, season: number): boolean => season % (2 * period) === period;
/** Onde vive cada grupo com gente que chegue: por espécie, ou por família. */
export function herds<T extends Placed>(all: readonly T[], heat: (x: number, y: number) => number, of: (c: T) => number): Herd[] {
  const sums = new Map<number, [n: number, at: number, square: number, heat: number]>();
  for (const c of all) { const id = of(c); if (!id) continue; let s = sums.get(id); if (!s) sums.set(id, s = [0, 0, 0, 0]); const v = latitude(c.y); s[0]++; s[1] += v; s[2] += v * v; s[3] += heat(c.x, c.y); }
  return [...sums].filter(([, s]) => s[0] >= PACK).map(([id, [n, a, q, h]]) => ({ id, n, at: a / n, slack: Math.max(0, q / n - (a / n) ** 2) / (n - 1), heat: h / n })).sort((a, b) => a.id - b.id);
}
export interface Shift { /** a espécie de que descendem, como se chamava no auge anterior */ id: number; name: string; /** a espécie em que há hoje mais deles */ heir: number; n: number; from: number; to: number; /** onde estava e onde está a faixa em que viviam */ bandFrom: number; bandTo: number; /** a parte da mudança que foi andada, de mães para crias */ walked: number }
/** O que mudou cada família desde o auge anterior. */
export function shifts(t: Trail, all: readonly Placed[], heat: (x: number, y: number) => number, drift: number, equator: number): Shift[] {
  const was = new Map(t.was.map((h) => [h.id, h])), out: (Shift & { sure: boolean })[] = [];
  for (const h of herds(all, heat, (c) => c.stock)) {
    const o = was.get(h.id); if (!o) continue; let home = 0; const kinds = new Map<number, number>(); for (const c of all) if (c.stock === h.id) { home += c.anchor / h.n; kinds.set(c.species, (kinds.get(c.species) ?? 0) + 1); }
    out.push({ id: h.id, name: o.name, heir: [...kinds].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]![0], n: h.n, from: o.at, to: h.at, bandFrom: bandAt(o.heat, t.drift, equator), bandTo: bandAt(o.heat, drift, equator), walked: h.at - home, sure: Math.abs(h.at - o.at) >= SURE * Math.sqrt(h.slack + o.slack) });
  }
  return out.filter((s) => s.sure).map(({ sure: _s, ...s }) => s);
}
/** Quem foi mais longe atrás da sua faixa, se alguém foi: para o mesmo lado, e uma distância que se veja. */
export function follower(all: readonly Shift[]): Shift | null {
  const went = (s: Shift) => (s.to - s.from) * Math.sign(s.bandTo - s.bandFrom);
  return all.filter((s) => Math.abs(s.bandTo - s.bandFrom) >= CLEAR && went(s) >= CLEAR).sort((a, b) => went(b) - went(a) || a.id - b.id)[0] ?? null;
}
