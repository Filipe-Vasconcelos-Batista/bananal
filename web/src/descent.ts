/** A árvore da vida: em que linha fica cada espécie, por onde passa o traço e o que se diz dela. Não desenha nada. */
import { GENE_AT, LESS, MORE } from './genes.ts';
import { yearOf } from './river.ts';

/** O que vem do servidor (ver server/src/descent.ts). */
export type Twig = [id: number, mother: number, name: string, born: number, died: number | null, peak: number, heirs: number, medium: number, changed: number[]];
export interface Told { id: number; name: string; born: number; died: number | null; peak: number }
export interface DescentData { now: number; from: number; total: number; living: number; lost: number; families: { root: Told; last: Told; living: number }[]; twigs: Twig[]; hidden: number; under: number }

/**
 * Os quatro meios, pela ordem do mapa das vidas. As cores de lá são chão e aqui têm de se ver num traço fino, por isso são as mesmas mais carregadas:
 * verde em terra, azul claro à tona, azul escuro no fundo. O ar era um terceiro azul que não se distinguia, e ficou com a cor da banana madura.
 */
export const WAYS: readonly { colour: string; now: string; then: string }[] = [
  { colour: '#e39a00', now: 'no ar', then: 'no ar' }, { colour: '#3d7d2c', now: 'em terra', then: 'em terra' }, { colour: '#2aa3c9', now: 'à tona', then: 'à tona' }, { colour: '#1746a2', now: 'no mar fundo', then: 'no mar fundo' },
];

/** Um ramo já no seu lugar. `a` e `b` são o princípio e o fim, de 0 a 1 no tempo que se mostra, e `y` a linha, em unidades. */
export interface Branch { id: number; mother: number; name: string; born: number; died: number | null; peak: number; heirs: number; medium: number; changed: number[]; a: number; b: number; /** até onde vai o traço: uma mãe pode ter acabado antes de a filha dar nas vistas */ reach: number; y: number; half: number; /** se se desenha a ligação à mãe */ joined: boolean }
export interface Layout { branches: Branch[]; by: Map<number, Branch>; top: number; bottom: number }

/**
 * Cada filha sai da mãe no instante em que nasceu e fica por cima ou por baixo dela. As linhas nunca se cruzam porque se arrumam das filhas mais novas
 * para as mais velhas: quando uma filha nasce, as irmãs que ficaram mais perto da mãe ainda não existem, e a ligação passa pelo sítio vazio. De cada
 * família guarda-se o contorno, em cima e em baixo, ao longo do tempo, e a seguinte encosta-se a ele. Uma linha que acabou dá o lugar a outra.
 */
export function layout(twigs: readonly Twig[], from: number, now: number, bins = 480): Layout {
  const long = Math.max(1, now - from), at = (t: number) => Math.max(0, Math.min(1, (t - from) / long));
  const list = twigs.map(([id, mother, name, born, died, peak, heirs, medium, changed]): Branch => ({ id, mother, name, born, died, peak, heirs, medium, changed, a: at(born), b: at(died ?? now), reach: at(died ?? now), y: 0, half: heirs ? 0.7 + Math.min(0.6, Math.sqrt(heirs) * 0.1) : 0.5, joined: false })).sort((p, q) => p.id - q.id);
  const by = new Map(list.map((n) => [n.id, n])), kids = new Map<number, Branch[]>(), roots: Branch[] = [];
  for (const n of list) {
    const m = n.mother < n.id ? by.get(n.mother) : undefined; if (!m) { roots.push(n); continue; }
    n.joined = n.born >= from; m.reach = Math.max(m.reach, n.a); const l = kids.get(m.id); if (l) l.push(n); else kids.set(m.id, [n]);
  }
  /** O contorno de uma família, casa a casa do tempo, a contar da linha da sua mãe. */
  interface Edge { s: number; lo: Float64Array; hi: Float64Array }
  const edges = new Map<number, Edge>(), shift = new Map<number, number>(), bin = (t: number) => Math.min(bins, Math.floor(t * bins));
  const span = (e: Edge) => [Math.min(...e.lo), Math.max(...e.hi)] as const;
  /** Junta `k` a `m`, do lado em que fica melhor, e devolve a que distância ficou. */
  const settle = (m: Edge, k: Edge, near: number): number => {
    let up = -near, down = near;
    for (let i = 0; i < k.lo.length; i++) { const j = k.s + i - m.s, lo = m.lo[j], hi = m.hi[j]; if (lo === undefined || hi === undefined || lo > hi || k.lo[i]! > k.hi[i]!) continue; up = Math.min(up, lo - k.hi[i]!); down = Math.max(down, hi - k.lo[i]!); }
    // Perto da mãe, sem alargar a árvore nem a deixar descair toda para o mesmo lado: só a distância fazia dela uma escada.
    const [a, b] = span(m), [c, d] = span(k), cost = (y: number) => { const lo = Math.min(a, c + y), hi = Math.max(b, d + y); return hi - lo + Math.abs(y) + Math.abs(hi + lo) / 2; }, y = cost(up) < cost(down) ? up : down;
    for (let i = 0; i < k.lo.length; i++) { const j = k.s + i - m.s; if (j < 0 || j >= m.lo.length || k.lo[i]! > k.hi[i]!) continue; m.lo[j] = Math.min(m.lo[j]!, k.lo[i]! + y); m.hi[j] = Math.max(m.hi[j]!, k.hi[i]! + y); }
    return y;
  };
  const last = new Map<number, number>();
  for (let i = list.length - 1; i >= 0; i--) {
    const n = list[i]!, own = (kids.get(n.id) ?? []).sort((p, q) => q.a - p.a || q.id - p.id), s = bin(n.a);
    // Uma casa de folga no fim, para duas linhas seguidas no mesmo lugar não parecerem uma.
    const mine = Math.min(bins, Math.max(s, bin(n.reach)) + 1), end = Math.max(mine, ...own.map((k) => last.get(k.id)!)); last.set(n.id, end);
    const e: Edge = { s, lo: new Float64Array(end - s + 1).fill(Infinity), hi: new Float64Array(end - s + 1).fill(-Infinity) }; for (let j = 0; j <= mine - s; j++) { e.lo[j] = -n.half; e.hi[j] = n.half; }
    for (const k of own) shift.set(k.id, settle(e, edges.get(k.id)!, n.half + k.half)); for (const k of own) edges.delete(k.id);
    edges.set(n.id, e);
  }
  // Os troncos: primeiro o que tem mais espécies vivas, e os outros encostam-se a ele por cima ou por baixo.
  const all: Edge = { s: 0, lo: new Float64Array(bins + 1).fill(Infinity), hi: new Float64Array(bins + 1).fill(-Infinity) };
  for (const n of roots.sort((p, q) => q.heirs - p.heirs || q.reach - q.a - (p.reach - p.a) || p.id - q.id)) n.y = settle(all, edges.get(n.id)!, 0);
  for (const n of list) { const y = shift.get(n.id); if (y !== undefined) n.y = by.get(n.mother)!.y + y; }
  return { branches: list, by, top: list.length ? Math.min(...list.map((n) => n.y - n.half)) : 0, bottom: list.length ? Math.max(...list.map((n) => n.y + n.half)) : 0 };
}

/** Da espécie escolhida até à primeira do seu tronco. */
export function ancestry(by: ReadonlyMap<number, Branch>, id: number): Branch[] {
  const out: Branch[] = []; for (let n = by.get(id); n; n = n.mother < n.id ? by.get(n.mother) : undefined) out.push(n); return out;
}

/** Como o tempo e as linhas passam a píxeis: para a direita, ou para cima como uma árvore. */
export interface Frame { up: boolean; long: number; unit: number; top: number; /** quanto se desce ou se avança para a árvore ficar ao meio */ off: number }
export const frame = (l: Layout, long: number, across: number, up: boolean, most = 15): Frame => { const n = Math.max(1, l.bottom - l.top), unit = Math.min(most, across / n); return { up, long, unit, top: l.top, off: (across - n * unit) / 2 }; };
export const along = (f: Frame, t: number) => f.up ? f.long * (1 - t) : f.long * t;
export const across = (f: Frame, y: number) => f.off + (y - f.top) * f.unit;
const spot = (f: Frame, a: number, c: number) => f.up ? `${c.toFixed(1)} ${(f.long - a).toFixed(1)}` : `${a.toFixed(1)} ${c.toFixed(1)}`;
/** O traço de um ramo: sai da linha da mãe, dobra o canto e segue até `to`, que por omissão é o fim dele. */
export function trace(f: Frame, n: Branch, mother: Branch | undefined, to = n.reach, curve = 9): string {
  const a = n.a * f.long, b = Math.max(a + 1.5, to * f.long), c = across(f, n.y); if (!n.joined || !mother) return `M${spot(f, a, c)}L${spot(f, b, c)}`;
  const m = across(f, mother.y), d = Math.sign(c - m), r = Math.min(curve, Math.abs(c - m), b - a);
  return `M${spot(f, a, m)}L${spot(f, a, c - d * r)}Q${spot(f, a, c)} ${spot(f, a + r, c)}L${spot(f, b, c)}`;
}
/** O caminho do sangue até uma espécie: de cada antepassada, só a parte até nascer a filha por onde a linha segue. */
export const descentPath = (f: Frame, line: readonly Branch[]) => line.map((n, i) => trace(f, n, line[i + 1], i ? line[i - 1]!.a : n.reach)).join('');
/** A espessura conta quantas espécies vivas ainda saem dali: o tronco é grosso e as pontas são finas. */
export const thick = (n: Pick<Branch, 'heirs'>, f: Frame) => Math.max(1.8, Math.min(f.unit * 1.5 + 1, 1.6 + Math.sqrt(n.heirs) * 1.35));

/** O ramo mais perto de um ponto, em píxeis. Entre dois quase à mesma distância ganha o que chega a hoje. */
export function nearest(l: Layout, f: Frame, x: number, y: number, far: number): number {
  const a = f.up ? f.long - y : x, c = f.up ? x : y; let id = 0, best = far;
  for (const n of l.branches) { const d = Math.hypot(Math.max(0, n.a * f.long - a, a - n.reach * f.long), across(f, n.y) - c) - (n.heirs ? 2 : 0); if (d < best) { best = d; id = n.id; } }
  return id;
}
/** Para onde vai uma tecla: a mãe, a filha por onde a vida seguiu, ou o ramo vizinho de um dos lados. */
export function step(l: Layout, id: number, go: 'mother' | 'child' | 'less' | 'more'): number {
  const n = l.by.get(id); if (!n) return id;
  if (go === 'mother') return l.by.has(n.mother) ? n.mother : id;
  if (go === 'child') return l.branches.filter((k) => k.mother === id && k.id > id).sort((p, q) => q.heirs - p.heirs || q.peak - p.peak || p.id - q.id)[0]?.id ?? id;
  const side = go === 'less' ? -1 : 1, off = (k: Branch) => Math.abs(k.y - n.y) + Math.max(0, n.a - k.reach, k.a - n.reach) * 200;
  return l.branches.filter((k) => (k.y - n.y) * side > 1e-6).sort((p, q) => off(p) - off(q) || p.id - q.id)[0]?.id ?? id;
}
/** Afasta nomes que ficariam uns em cima dos outros, mexendo em cada um o menos possível. `want` vem por ordem. */
export function spread(want: readonly number[], gap: number, from: number, to: number): number[] {
  const groups: { sum: number; n: number }[] = [], mid = (g: { sum: number; n: number }) => g.sum / g.n;
  // Cada nome desconta o lugar que ocupam os de antes: assim basta que as médias dos grupos não desçam.
  want.forEach((v, i) => { groups.push({ sum: v - i * gap, n: 1 }); while (groups.length > 1 && mid(groups.at(-2)!) > mid(groups.at(-1)!)) { const g = groups.pop()!, p = groups.at(-1)!; p.sum += g.sum; p.n += g.n; } });
  const top = to - (want.length - 1) * gap; return groups.flatMap((g) => Array<number>(g.n).fill(Math.max(from, Math.min(top, mid(g))))).map((v, i) => v + i * gap);
}

// ---------- as palavras ----------
const COUNT = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'];
const bichos = (n: number) => n === 1 ? '1 bicho' : `${n} bichos`, species = (n: number) => n === 1 ? 'uma espécie' : `${n} espécies`;
const list = (all: string[]) => all.length > 1 ? `${all.slice(0, -1).join(', ')} e ${all.at(-1)}` : all[0] ?? '';
/** Quantas houve, quantas há e quantas se perderam. */
export function tally(d: DescentData): string {
  if (!d.total) return 'Ainda nenhuma espécie juntou bichos que chegassem para ter nome.';
  const now = d.living === 0 ? 'nenhuma vive hoje' : d.living === d.total ? (d.total === 1 ? 'e vive hoje' : 'e todas vivem hoje') : d.living === 1 ? 'só uma vive hoje' : `vivem hoje ${d.living}`;
  const head = d.living && d.living === d.total ? `Houve até agora ${species(d.total)} com nome, ${now}.` : d.total === 1 ? 'Houve uma espécie com nome, e já não vive.' : `Das ${d.total} espécies com nome que já houve, ${now}.`;
  const gone = d.total - d.living; if (!d.lost || !d.living) return head;
  return `${head} ${d.lost === gone ? (gone === 1 ? 'A outra acabou sem deixar ninguém.' : `As outras ${gone} acabaram sem deixar ninguém.`) : `As outras acabaram, e de ${d.lost === 1 ? 'uma' : d.lost} já não descende ninguém.`}`;
}
/** De quem vem tudo o que está vivo. */
export function origin(d: DescentData): string {
  const [f] = d.families; if (!f) return d.total ? 'A árvore existe, mas nenhum ramo chega a hoje.' : '';
  if (d.living === 1) return `Só restam os ${f.last.name}, do ano ${yearOf(f.last.born)}. No auge foram ${bichos(f.last.peak)}.`;
  if (d.families.length > 1) {
    const some = d.families.slice(0, 3), rest = d.families.length - some.length;
    const each = some.map((x) => x.living > 1 ? `os ${x.last.name}, do ano ${yearOf(x.last.born)}, com ${x.living} espécies` : `os ${x.root.name}, do ano ${yearOf(x.root.born)}, com uma só`);
    return `As ${d.living} espécies de hoje vêm de ${COUNT[d.families.length] ?? 'vários'} antepassados sem parentesco conhecido: ${rest ? `${each.join('; ')}; e mais ${COUNT[rest] ?? rest}` : each.length > 1 ? `${each.slice(0, -1).join('; ')}; e ${each.at(-1)}` : each[0]}.`;
  }
  const { last, root, living } = f, still = last.died === null;
  return `Tudo o que vive hoje descende dos ${last.name}, do ano ${yearOf(last.born)}. No auge foram ${bichos(last.peak)}, e ${still ? `ainda cá estão, com ${living === 2 ? 'uma espécie que saiu' : `${living - 1} espécies que saíram`} deles` : `hoje são ${living} espécies`}.${root.id === last.id ? '' : ` O tronco vem de mais longe: dos ${root.name}, do ano ${yearOf(root.born)}.`}`;
}
/** O que não coube no desenho. */
export const missing = (d: DescentData) => !d.hidden ? '' : d.hidden === 1 ? `Não coube uma espécie extinta${d.from ? ' deste período' : ''}, que nunca passou de ${bichos(d.under)}.` : `Não couberam ${d.hidden} espécies extintas${d.from ? ' deste período' : ''}. Nenhuma passou de ${bichos(d.under)}.`;

export const lived = (n: Pick<Branch, 'born' | 'died' | 'peak'>) => `${n.died === null ? `Vivem desde o ano ${yearOf(n.born)}` : yearOf(n.born) === yearOf(n.died) ? `Nasceram e acabaram no ano ${yearOf(n.born)}` : `Viveram do ano ${yearOf(n.born)} ao ano ${yearOf(n.died)}`}. No auge ${n.died === null ? 'foram' : 'eram'} ${bichos(n.peak)}.`;
/** O que mudou em relação à mãe. `which` são os genes que têm efeito nesta ilha (ver genes.ts). */
export function changed(n: Pick<Branch, 'changed'>, mother: string, which: readonly number[]): string {
  if (!mother) return 'Não se lhes conhece antepassado.';
  const said = n.changed.map((c) => [GENE_AT.indexOf(Math.abs(c) - 1), c] as const).filter(([i]) => which.includes(i)).slice(0, 3).map(([i, c]) => (c > 0 ? MORE : LESS)[i]!);
  return `Descendem dos ${mother}. ${said.length ? `Ao pé deles, ${list(said)}.` : 'Nasceram muito parecidos com eles.'}`;
}
export function fate(n: Pick<Branch, 'heirs' | 'died' | 'medium'>): string {
  const where = WAYS[n.medium]!;
  if (n.died === null) return `Vivem ${where.now}.${n.heirs > 1 ? ` Já ${n.heirs === 2 ? 'saiu deles outra espécie que também vive' : `saíram deles outras ${n.heirs - 1} espécies que também vivem`}.` : ''}`;
  return `${n.heirs ? `Hoje ${n.heirs === 1 ? 'vive uma espécie que descende' : `vivem ${n.heirs} espécies que descendem`} deles.` : 'Ninguém de hoje descende deles.'}`;
}
