/**
 * As eras. Ninguém as marca: descobrem-se depois, como fazem os geólogos, pelo que ficou guardado. Uma fronteira é um ano a partir do qual muitas
 * medidas do mundo passaram a ser outras ao mesmo tempo, e assim ficaram. Só observa: o mundo nunca sabe em que era vive.
 *
 * Uma linha que anda ao sabor do acaso, e que se lembra do ano anterior, também parece ter fases. Por isso cada fronteira compete com mundos a fingir:
 * têm as mesmas medidas, a mesma inércia e os mesmos anos, com as mudanças de cada ano tiradas à sorte. Só fica se quase nenhum deles tiver uma tão marcada.
 *
 * O nome vem daquilo em que a era foi mais diferente do resto. Só o tem meio século depois de ter acabado, e a partir daí não muda mais. Até lá quem lá vive está na era moderna, como toda a gente em todas as épocas.
 */
import { YEAR } from './engine/config.ts';
import { Rng } from './engine/rng.ts';
import type { Entry } from './chronicle.ts';
import type { SpeciesRow, StatRow, Store } from './store.ts';

/** Anos que se comparam de cada lado de uma fronteira, que é também o mais curto que uma era pode ser, o mínimo nas pontas da história, e há quanto tempo uma era tem de ter acabado para ter nome. */
export const REACH = 10, SHORTEST = 5, SETTLED = 50;
/** O mais que conta uma medida sozinha. */
export const MOST = 9;
/** Mundos a fingir, e em que parte deles se deixava que o acaso inventasse uma fronteira. */
export const FAKES = 300, CHANCE = 0.05;
/** Uma regra que eu juntei até tantos anos antes ou depois da fronteira pode ser a razão dela. */
export const NEAR = 5;

type Row = Partial<Record<keyof StatRow, number | null>>;
interface Measure { key: string; of: (r: Row) => number | null | undefined; /** nome e frase de quem tem mais, e de quem tem menos */ more: [name: string, text: string]; less: [name: string, text: string] }
const plain = (key: keyof StatRow, more: Measure['more'], less: Measure['less']): Measure => ({ key, of: (r) => r[key], more, less });
const part = (key: 'carn' | 'swim', more: Measure['more'], less: Measure['less']): Measure => ({ key, of: (r) => r.pop ? r[key]! / r.pop : null, more, less });
const many = (key: keyof StatRow, more: Measure['more'], less: Measure['less']): Measure => ({ key, of: (r) => r[key] == null ? null : Math.log1p(r[key]!), more, less });
export const MEASURES: Measure[] = [
  many('pop', ['da Abundância', 'havia mais bichos'], ['dos Poucos', 'havia menos bichos']),
  plain('species', ['das Muitas Formas', 'havia mais espécies'], ['das Poucas Formas', 'havia menos espécies']),
  part('carn', ['dos Caçadores', 'eram mais os que puxam para a carne'], ['dos Mansos', 'eram menos os que puxam para a carne']),
  part('swim', ['dos Nadadores', 'eram mais os bons nadadores'], ['dos Maus Nadadores', 'eram menos os bons nadadores']),
  plain('modos', ['dos Muitos Ofícios', 'havia mais maneiras de ganhar a vida'], ['dos Poucos Ofícios', 'havia menos maneiras de ganhar a vida']),
  many('trees', ['da Floresta', 'havia mais árvores'], ['das Clareiras', 'havia menos árvores']),
  plain('polpa', ['da Fruta Gorda', 'a fruta tinha mais polpa'], ['da Fruta Magra', 'a fruta tinha menos polpa']),
  plain('casca', ['das Cascas', 'a casca da fruta era mais grossa'], ['da Fruta Nua', 'a casca da fruta era mais fina']),
  plain('raiz', ['das Raízes', 'as raízes iam mais fundo'], ['das Raízes Curtas', 'as raízes iam menos fundo']),
  plain('altura', ['das Árvores Altas', 'as árvores eram mais altas'], ['das Árvores Baixas', 'as árvores eram mais baixas']),
  plain('densa', ['das Copas Cerradas', 'as copas eram mais cerradas'], ['das Copas Abertas', 'as copas eram mais abertas']),
  plain('perfume', ['dos Perfumes', 'a fruta cheirava mais'], ['da Fruta sem Cheiro', 'a fruta cheirava menos']),
  many('flores', ['dos Enxames', 'havia mais enxames nas flores'], ['das Flores Sozinhas', 'havia menos enxames nas flores']),
  plain('mel', ['do Mel', 'os enxames faziam mais mel'], ['do Pouco Mel', 'os enxames faziam menos mel']),
  plain('ferrao', ['dos Ferrões', 'os enxames picavam mais'], ['dos Enxames Mansos', 'os enxames picavam menos']),
  plain('fundo', ['do Mar Fundo', 'mais comida vinha do mar fundo'], ['da Costa', 'menos comida vinha do mar fundo']),
  plain('erva', ['dos Prados', 'havia mais erva de pé'], ['da Erva Rala', 'havia menos erva de pé']),
  plain('noite', ['da Noite', 'comia-se mais de noite'], ['do Dia', 'comia-se menos de noite']),
  plain('tocas', ['das Tocas', 'dormiam mais em tocas'], ['do Céu Aberto', 'dormiam menos em tocas']),
  plain('pescoco', ['dos Pescoços Compridos', 'os pescoços eram mais compridos'], ['dos Pescoços Curtos', 'os pescoços eram mais curtos']),
  many('guardados', ['das Despensas', 'enterravam mais fruta'], ['das Despensas Vazias', 'enterravam menos fruta']),
];

/** Uma medida por ano, do ano `first` em diante. Onde falta um ano fica o valor do anterior, e antes de se começar a medir, o primeiro que houve. */
interface Series { m: Measure; v: number[] }
export function yearly(rows: Row[], from = 0, to = Infinity): { first: number; series: Series[] } {
  const years = new Map<number, Row[]>(); for (const r of rows) { const y = Math.floor((r.tick! - 1) / YEAR); if (y >= from && y < to) { const l = years.get(y); if (l) l.push(r); else years.set(y, [r]); } }
  if (!years.size) return { first: from, series: [] }; const first = Math.min(...years.keys()), n = Math.max(...years.keys()) - first + 1, series: Series[] = [];
  for (const m of MEASURES) {
    const v: (number | null)[] = Array.from({ length: n }, (_, i) => { const l = (years.get(first + i) ?? []).map(m.of).filter((x): x is number => x != null && Number.isFinite(x)); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : null; });
    const start = v.findIndex((x) => x !== null); if (start < 0 || start > n / 4) continue;
    for (let i = 0, last = v[start]!; i < n; i++) if (v[i] === null) v[i] = last; else last = v[i]!;
    if (Math.max(...v as number[]) - Math.min(...v as number[]) > 1e-9) series.push({ m, v: v as number[] });
  }
  return { first, series };
}
const mean = (v: number[]): number => v.reduce((a, b) => a + b, 0) / (v.length || 1);
function level(v: number[]): number[] { const m = mean(v), s = Math.sqrt(mean(v.map((x) => (x - m) ** 2))) || 1; return v.map((x) => (x - m) / s); }
/**
 * Quanto mudou o mundo em cada ano: a média dos anos a seguir menos a dos anos antes, em cada medida, a dividir pelo que nela é costume mudar neste mundo, que é a mediana: assim o alvoroço dos primeiros anos não esconde o que vem depois.
 * Os quadrados somam-se, e nenhuma medida conta por mais de `MOST`: uma era é muita coisa a mudar, e não uma coisa que mudou muito.
 */
function turns(series: number[][], most = MOST): number[] {
  const n = series[0]!.length, out = new Array<number>(n).fill(0);
  for (const v of series) {
    const sum = [0]; for (const x of v) sum.push(sum.at(-1)! + x); const d = new Array<number>(n).fill(0);
    for (let i = SHORTEST; i <= n - SHORTEST; i++) { const a = Math.max(0, i - REACH), b = Math.min(n, i + REACH); d[i] = (sum[b]! - sum[i]!) / (b - i) - (sum[i]! - sum[a]!) / (i - a); }
    const l = d.slice(SHORTEST, n - SHORTEST + 1).map(Math.abs).sort((a, b) => a - b), usual = l[l.length >> 1]! * 1.48 || Infinity; for (let i = 0; i < n; i++) out[i]! += Math.min(most, (d[i]! / usual) ** 2);
  }
  return out;
}
/** Os anos em que começou outra era, por ordem. A conta de cada ano compete com o pior ano de cada mundo a fingir. */
export function boundaries(series: number[][], seed = 1): number[] {
  const n = series[0]?.length ?? 0; if (n < 3 * REACH) return []; const real = turns(series), size = turns(series, Infinity), rng = new Rng(seed);
  // Medida em poucos anos, a inércia parece sempre menor do que é, e quase o mesmo tanto se acerta aqui. Com 1, uma medida não volta atrás: anda à deriva.
  const z = series.map(level), keeps = z.map((v) => { let a = 0, b = 0; for (let i = 1; i < n; i++) { a += v[i]! * v[i - 1]!; b += v[i - 1]! ** 2; } const k = a / (b || 1); return Math.max(0, Math.min(1, k + (1 + 3 * k) / n)); });
  const steps = Array.from({ length: n - 1 }, (_, i) => z.map((v, k) => v[i + 1]! - keeps[k]! * v[i]!)), worst: number[] = [];
  // Um salto raro não é o costume. Se os mundos a fingir também o pudessem sortear, ficavam com a própria viragem que se procura.
  z.forEach((_, k) => { const l = steps.map((s) => Math.abs(s[k]!)).sort((a, b) => a - b), most = 3 * 1.48 * l[l.length >> 1]!; for (const s of steps) s[k] = Math.max(-most, Math.min(most, s[k]!)); });
  for (let f = 0; f < FAKES; f++) {
    // Os primeiros anos do mundo a fingir não contam: servem para esquecer que começou no zero.
    const now = z.map(() => 0), fake = z.map(() => new Array<number>(n)); for (let i = -40; i < n; i++) { const s = steps[rng.int(steps.length)]!; for (let k = 0; k < z.length; k++) { now[k] = keeps[k]! * now[k]! + s[k]!; if (i >= 0) fake[k]![i] = now[k]!; } }
    worst.push(Math.max(...turns(fake)));
  }
  const bar = worst.sort((a, b) => b - a)[Math.floor(CHANCE * FAKES)]!, out: number[] = [];
  // Numa viragem grande há vários anos seguidos no máximo. Fica aquele em que a mudança foi maior.
  for (const i of real.map((_, i) => i).filter((i) => real[i]! > bar).sort((i, j) => size[j]! - size[i]!)) if (out.every((o) => Math.abs(o - i) >= REACH)) out.push(i);
  return out.sort((a, b) => a - b);
}

export interface Age {
  /** do princípio do primeiro ano ao fim do último, em anos de mundo já passados */ from: number; to: number; /** vazio na que ainda não acabou */ name: string;
  /** em que foi mais diferente do resto, da maior diferença para a menor */ traits: string[]; people: number; kinds: number; /** as espécies mais numerosas que começaram e as que atravessaram */ stars: { id: number; name: string; peak: number }[];
  /** regras minhas chegadas perto do princípio dela */ mine: { year: number; title: string }[]; }
const ORDER = ['', '', 'Segunda', 'Terceira', 'Quarta', 'Quinta', 'Sexta', 'Sétima', 'Oitava', 'Nona', 'Décima'];
/** O que distingue estes anos dos outros todos. */
export function unlike(series: Series[], a: number, b: number): { more: boolean; m: Measure; by: number }[] {
  return series.map(({ m, v }) => { const z = level(v), inside = z.slice(a, b), rest = [...z.slice(0, a), ...z.slice(b)], by = rest.length ? mean(inside) - mean(rest) : 0; return { m, more: by > 0, by: Math.abs(by) }; }).sort((p, q) => q.by - p.by);
}
/** Dá um nome a uma era. Se já houve uma com esse, serve a diferença seguinte, e só se nenhuma servir é que fica a segunda do mesmo nome. */
export function christen(ranked: ReturnType<typeof unlike>, used: string[]): string {
  const names = ranked.filter((r) => r.by >= 0.5).map((r) => `Era ${(r.more ? r.m.more : r.m.less)[0]}`), fresh = names.slice(0, 3).find((n) => !used.some((u) => u.endsWith(n))); if (fresh) return fresh;
  const n = names[0] ?? 'Era sem Marca', k = used.filter((u) => u.endsWith(n)).length + 1; return k < 2 ? n : `${ORDER[k] ?? `${k}.ª`} ${n}`;
}
type Lineage = Omit<SpeciesRow, 'genome'>;
/** As eras que já estavam escritas ficam como estão, e sem `look` não se procuram outras; das que faltam, só se escrevem as que acabaram há bastante. A última é sempre a de agora. */
export function ages(rows: Row[], lineages: Lineage[], rules: { tick: number; title: string }[], now: number, written: Age[] = [], look = true): Age[] {
  const today = Math.floor(now / YEAR), since = written.at(-1)?.to ?? 0, whole = yearly(rows, 0, today);
  const cuts = !look ? [] : boundaries(whole.series.map((s) => s.v), 7).map((c) => c + whole.first).filter((c) => today - c >= SETTLED && (!since || c >= since + REACH)), out = [...written], edges = [since, ...cuts, today];
  for (let i = 0; i + 1 < edges.length; i++) {
    const [from, to] = [edges[i]!, edges[i + 1]!], open = i + 2 === edges.length, ranked = unlike(whole.series, from - whole.first, to - whole.first), years = rows.filter((r) => r.tick! > from * YEAR && r.tick! <= to * YEAR);
    out.push({ from, to, name: open ? '' : from === 0 ? 'O Princípio' : christen(ranked, out.map((a) => a.name)), traits: ranked.filter((r) => r.by >= 0.5).slice(0, 4).map((r) => (r.more ? r.m.more : r.m.less)[1]), people: Math.round(mean(years.map((r) => r.pop ?? 0))), kinds: Math.round(mean(years.map((r) => r.species ?? 0))),
      stars: lineages.filter((l) => l.name && l.recognised < to * YEAR && l.recognised >= from * YEAR).sort((p, q) => q.peak - p.peak).slice(0, 3).map(({ id, name, peak }) => ({ id, name, peak })),
      mine: from ? rules.filter((r) => Math.abs(r.tick / YEAR - from) <= NEAR).map((r) => ({ year: Math.floor(r.tick / YEAR) + 1, title: r.title })) : [] });
  }
  return out;
}

const span = (a: Age): string => { const n = a.to - a.from; return n === 1 ? 'um ano' : `${n} anos`; }, list = (l: string[]): string => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`;
/** A notícia de que uma era acabou. Dá-se com anos de atraso, porque só então se sabe. */
export function farewell(a: Age, tick: number): Entry {
  return { tick, type: 'idade', title: `Já acabou: ${a.name}`, text: `Foi do ano ${a.from + 1} ao ano ${a.to}, e durou ${span(a)}. Foi preciso meio século para se ver que o mundo tinha mudado nessa altura. ${a.traits.length ? `Naquele tempo, comparado com os outros, ${list(a.traits.slice(0, 3))}. ` : ''}A que veio a seguir continua a ser a Era Moderna.`, weight: 3, ref: a.stars[0]?.id ?? 0 };
}
/** Procura eras que tenham acabado e escreve-as. Devolve as notícias; quando se procura pela primeira vez num mundo já velho não há nenhuma, porque não é novidade. */
export function dig(store: Store, tick: number): Entry[] {
  const written = store.ages<Age>(), all = ages(store.allStats(), store.lineages(), store.typed('regra nova'), tick, written), fresh = all.slice(written.length, -1);
  for (const a of fresh) store.addAge(a.from, a); const old = !written.length && all.length > 2; return old ? [] : fresh.map((a) => farewell(a, tick));
}
export function timeline(store: Store, tick: number): Age[] { return ages(store.allStats(), store.lineages(), store.typed('regra nova'), tick, store.ages<Age>(), false); }
