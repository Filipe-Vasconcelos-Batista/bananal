/**
 * A Gazeta: uma página de jornal por década completa, escrita a partir do que ficou guardado. Só observa.
 *
 * Cada história possível é uma notícia com um peso. A de maior peso faz a manchete e as seguintes ficam mais pequenas.
 * Nenhuma diz porquê: a base sabe quando e quantos, não sabe causas. O que falta na base não se escreve.
 */
import { worldly, type Entry } from './chronicle.ts';
import { DAY, SEASON, SEASONS, SIZE, YEAR } from './engine/config.ts';
import type { World } from './engine/world.ts';
import { motherOf, portrait, type Fossil } from './museum.ts';
import type { SpeciesRow, StatRow, Store } from './store.ts';

type Row = Omit<SpeciesRow, 'genome'>;
export interface News { kind: string; title: string; /** conta a história sozinha */ lead: string; /** pormenores, só para a manchete */ more: string[]; /** espécie do retrato, 0 se a notícia não é de nenhuma */ who: number; weight: number }
export interface Portrait { id: number; name: string; look: Fossil['look']; /** quando a manchete não é sobre ela, diz porque aparece */ caption: string }
export interface Obituary { id: number; name: string; /** 2 se já houve outra com este nome, 3 se houve duas… */ nth: number; years: string; year: number; peak: number; heirs: string; look: Fossil['look'] }
export interface Edition {
  number: number; from: number; to: number; head: News; portrait: Portrait | null; news: News[];
  obituaries: Obituary[]; /** as que não couberam, só com nome e duração */ also: string[];
  /** habitantes em média em cada ano, ou null se faltam medidas */ people: { years: number[]; mean: number; before: number | null } | null;
  weather: string; living: string[];
}
export interface Gazette { decade: number; last: number; edition: Edition | null }

const TEN = 10 * YEAR, UNITS = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'];
const words = (n: number, she = false): string => she && n === 1 ? 'uma' : she && n === 2 ? 'duas' : UNITS[n] ?? String(n);
const cap = (s: string): string => s[0]!.toUpperCase() + s.slice(1);
export const join = (a: string[]): string => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a.at(-1)}`;
/** Uma lista que não cresce sem fim. Duas espécies vivas podem ter o mesmo nome: diz-se uma vez, com a conta. */
const some = (all: string[], most = 3): string => {
  const a = [...new Set(all)].map((x) => { const k = all.filter((y) => y === x).length; return k > 1 ? `${x} (${words(k, true)} espécies)` : x; });
  return a.length > most ? `${a.slice(0, most).join(', ')} e mais ${words(a.length - most, true)}` : join(a);
};
const yearOf = (tick: number): number => Math.floor(tick / YEAR) + 1;
const inYears = (ys: number[]): string => { const u = [...new Set(ys)]; return u.length === 1 ? `no ano ${u[0]}` : `nos anos ${join(u.map(String))}`; };
export function lasting(ticks: number, digits = false): string {
  const say = digits ? String : words, y = ticks / YEAR, d = Math.max(1, Math.round(ticks / DAY));
  return y < 1 ? d === 1 ? 'um dia' : `${say(d)} dias` : y < 1.5 ? 'pouco mais de um ano' : `${say(Math.round(y))} anos`;
}

/** O nome e a conta da espécie da frente, como o cronista os escreveu no balanço do ano. */
export function leaderIn(text: string): { name: string; count: number } | null {
  const m = /Os mais numerosos são os (.+?), (\d+) ao todo/.exec(text) ?? /mais numeroso do que os (.+?), que são (\d+)/.exec(text) ?? /À frente vão os (.+?), com (\d+)\./.exec(text) ?? /Só têm nome os (.+?), que são (\d+)\./.exec(text);
  return m ? { name: m[1]!, count: +m[2]! } : null;
}
export const totalIn = (text: string): number | null => { const m = /(\d+) habitantes?\b/.exec(text); return m ? +m[1]! : null; };
export const raftIn = (text: string): string | null => /quase não se viam (\S+)(?: que não caçam)? na ilha/.exec(text)?.[1] ?? null;

/** Quem ia à frente no fim de cada ano. `id` é 0 quando não se sabe ao certo. */
interface Turn { year: number; id: number; count: number; total: number | null; flows: Map<number, number> | null }
function turns(store: Store, rows: Row[], to: number): Map<number, Turn> {
  const named = new Map<string, Row[]>(); for (const r of rows) named.set(r.name, [...named.get(r.name) ?? [], r]);
  return new Map(store.yearEnds(to).map(({ tick, text, flows }): [number, Turn] => {
    const year = tick / YEAR, told = text === null ? null : leaderIn(text);
    if (flows) {
      const best = flows.filter(([id]) => id).reduce<[number, number] | null>((a, f) => a && a[1] >= f[1] ? a : f, null);
      return [year, { year, id: best?.[0] ?? 0, count: best?.[1] ?? 0, total: flows.reduce((n, f) => n + f[1], 0), flows: new Map(flows) }];
    }
    // O balanço só diz o nome. Se duas espécies vivas o usavam, só conta a que alguma vez chegou a tantos; se ambas chegaram, não se adivinha.
    const who = told ? (named.get(told.name) ?? []).filter((r) => r.recognised <= tick && (r.died === null || r.died >= tick && r.peak >= told.count)) : [];
    return [year, { year, id: who.length === 1 ? who[0]!.id : 0, count: told?.count ?? 0, total: text === null ? null : totalIn(text), flows: null }];
  }));
}

/** `asked` a 0 dá a última edição. */
export function gazette(store: Store, w: World, asked = 0): Gazette {
  const last = Math.floor(w.tick / TEN), decade = asked ? Math.min(asked, last) : last;
  return { decade, last, edition: decade ? edition(store, w, decade) : null };
}

function edition(store: Store, w: World, n: number): Edition {
  const a = (n - 1) * TEN, b = n * TEN, rows = store.lineages(), by = new Map(rows.map((r) => [r.id, r])), up = motherOf(by, w);
  const entries = store.between(a, b), ends = turns(store, rows, b), at = (year: number) => ends.get(year);
  const now = at(n * 10), then = at((n - 1) * 10), decade = Array.from({ length: 10 }, (_, i) => at((n - 1) * 10 + i + 1));
  const pick = (...o: string[]): string => o[n % o.length]!;
  const os = (id: number) => `os ${by.get(id)!.name}`, Os = (id: number) => `Os ${by.get(id)!.name}`, dos = (id: number) => `dos ${by.get(id)!.name}`;
  const life = (r: Row) => (r.died ?? b) - r.born;

  // Descendência no último dia da década, e não hoje: uma edição antiga conta o que se via então.
  const living = rows.filter((r) => r.recognised < b && (r.died === null || r.died >= b));
  const unnamed = [...rows.filter((r) => r.born < b && r.recognised >= b).map((r) => r.id), ...[...w.species.values()].filter((s) => !s.recognised && s.born < b).map((s) => s.id)];
  const size = (id: number) => now?.flows?.get(id) ?? (now?.id === id ? now.count : 0);
  living.sort((x, y) => size(y.id) - size(x.id) || x.id - y.id);
  const above = (id: number): number[] => { const line: number[] = []; for (let p = up(id); p && p < id; id = p, p = up(id)) line.push(p); return line; };
  const heirs = new Map<number, { names: string[]; unnamed: number }>();
  const of = (id: number) => { let h = heirs.get(id); if (!h) heirs.set(id, h = { names: [], unnamed: 0 }); return h; };
  for (const r of living) for (const p of above(r.id)) of(p).names.push(r.name);
  const had = new Set(rows.filter((r) => r.recognised < b).flatMap((r) => above(r.id)));
  for (const id of unnamed) for (const p of above(id)) of(p).unnamed++;
  const from = (child: number, old: number) => above(child).includes(old);
  const kin = (x: number, y: number) => { const line = new Set(above(x)); return above(y).find((id) => line.has(id) && by.has(id)) ?? 0; };
  /** O que se sabe da família de quem acabou. Das espécies sem nome que já desapareceram não ficou registo. */
  const legacy = (id: number): string => {
    const h = heirs.get(id);
    return h?.names.length ? `Descendem deles os ${some(h.names.map((x) => x === by.get(id)!.name ? `outros ${x}` : x))}` : h?.unnamed ? 'Os descendentes que deixaram ainda não têm nome' : had.has(id) ? 'Os descendentes com nome que tiveram também já acabaram' : 'Não deixaram descendentes com nome';
  };

  const dead = rows.filter((r): r is Row & { died: number } => r.died !== null && r.died >= a && r.died < b), fresh = rows.filter((r) => r.recognised >= a && r.recognised < b);
  const deadBefore = rows.filter((r) => r.died !== null && r.died >= a - TEN && r.died < a).length;
  const longer = (r: Row) => !rows.some((o) => o.died !== null && o.died < r.died! && life(o) >= life(r));
  const P = then?.id ?? 0, L = now?.id ?? 0, news: News[] = [];
  const add = (kind: string, weight: number, who: number, title: string, lead: string, ...more: (string | false | 0)[]) => { news.push({ kind, weight, who, title, lead, more: more.filter((m): m is string => !!m) }); };
  const headcount = L && now ? `No fim do ano ${now.year} contavam-se ${now.count} ${by.get(L)!.name}${now.total ? ` em ${now.total} habitantes` : ''}.` : '';
  /** Desde que ano estão à frente sem interrupção, pelo que se sabe. */
  let since = n * 10; while (L && at(since - 1)?.id === L) since--;

  // ---------- o princípio ----------
  if (n === 1) {
    const first = rows.filter((r) => !r.parent && r.recognised < YEAR), gone = first.filter((r) => r.died !== null && r.died < b);
    const roots = first.filter((r) => living.some((l) => l.id !== r.id && from(l.id, r.id)));
    if (first.length >= 3 && living.length) {
      const all = gone.length === first.length, left = first.length - gone.length;
      add('princípio', 90, [...roots].sort((x, y) => y.peak - x.peak)[0]?.id ?? first[0]!.id, all ? roots.length ? `Das ${words(first.length, true)} primeiras espécies, só ${words(roots.length, true)} ${roots.length === 1 ? 'tem' : 'têm'} hoje descendentes` : `Das ${words(first.length, true)} primeiras espécies já não resta nenhuma` : `Das ${words(first.length, true)} primeiras espécies ${left === 1 ? 'resta uma' : `restam ${words(left, true)}`}`,
        `No primeiro ano apareceram na ilha ${words(first.length, true)} espécies com nome, sem antepassados conhecidos. Dez anos depois ${all ? 'todas acabaram' : left === 1 ? 'só uma continua' : `${words(left, true)} continuam`}${roots.length ? `, mas ${roots.length === 1 ? `os ${roots[0]!.name} têm` : `${words(roots.length, true)} têm`} descendentes com nome` : ''}.`,
        roots.length > 1 && `São ${join(roots.map((r) => os(r.id)))}.${living.every((l) => roots.some((r) => r.id === l.id || from(l.id, r.id))) ? ` Todas as espécies com nome que vivem agora na ilha descendem ${roots.length === 2 ? 'de uns ou de outros' : 'deles'}.` : ''}`,
        L && `À frente vão ${os(L)}.`, headcount);
    }
  }

  // ---------- quem vai à frente ----------
  const old = by.get(P), ended = old?.died != null && old.died < b, chain = [then, ...decade], changes = chain.slice(1).filter((t, i) => t?.id && chain[i]?.id && t.id !== chain[i]!.id).length;
  const between = [...new Set(decade.map((t) => t?.id ?? 0))].filter((id) => id && id !== P && id !== L);
  const passing = between.length > 0 && `Pelo meio também estiveram à frente ${join(between.map(os))}.`;
  const passed = (id: number) => [...ends.values()].filter((t) => t.id === id && t.year < (n - 1) * 10).at(-1)?.year;
  if (P && old && ended) {
    const heir = !!L && from(L, P), cousin = L && !heir ? kin(L, P) : 0, left = heirs.get(P);
    add('sucessão', 75 + Math.min(20, life(old) / YEAR / 3) + (longer(old) ? 5 : 0), P,
      heir ? pick(`Acabam ${os(P)}, mas a ilha fica na família`, `${Os(P)} deixam a ilha aos descendentes`, 'Os mais numerosos acabaram, e a família deles continua à frente', `Fim ${dos(P)}: à frente ficam os descendentes`, `Os descendentes ${dos(P)} ficaram com o primeiro lugar`)
        : left?.names.length || left?.unnamed ? pick(`Fim ${dos(P)}, que deixam descendentes`, `Acabam ${os(P)}, mas não a família`)
          : pick(`Os mais numerosos da ilha desapareceram`, `A ilha perdeu ${os(P)}`, `Já não há ${old.name}`),
      `${Os(P)}, que no fim do ano ${then!.year} eram os mais numerosos, acabaram no ano ${yearOf(old.died!)}, ao fim de ${lasting(life(old))}. ${heir ? `${Os(L)}, que estão agora à frente, descendem deles.` : `${legacy(P)}.${L ? ` À frente estão agora ${os(L)}.` : ''}`}`,
      longer(old) && 'Nenhuma das espécies que acabaram antes tinha durado tanto.', `No melhor dia chegaram a ser ${old.peak}.`,
      cousin > 0 && `${Os(L)} são da mesma família: uns e outros descendem ${dos(cousin)}.`, headcount, passing);
  } else if (P && L && changes >= 3) {
    const all = [...new Set(chain.map((t) => t?.id ?? 0))].filter(Boolean), pair = all.length === 2, other = all.find((id) => id !== L)!, [x, y] = from(other, L) ? [other, L] : [L, other], theirs = now?.flows?.get(other), once = P !== L && passed(L);
    add('disputa', 70, L, pair ? pick('Duas espécies disputam o primeiro lugar', `${Os(other)} e ${os(L)}, taco a taco`) : pick('O primeiro lugar não para quieto', `O primeiro lugar mudou ${words(changes, true)} vezes`),
      `${pair ? `${Os(other)} e ${os(L)} trocaram de lugar` : 'A espécie mais numerosa mudou'} ${words(changes, true)} vezes, segundo as contas do fim de cada ano. ${pair && from(x, y) ? `${Os(x)} descendem ${dos(y)}. ` : ''}A década fecha com ${os(L)} à frente.`,
      headcount, theirs !== undefined && `${Os(other)} eram ${theirs}.`, !!once && `${Os(L)} já tinham sido os mais numerosos, pela última vez no ano ${once}.`);
  } else if (P && L && P !== L) {
    const again = passed(L) !== undefined, young = by.get(L)!.born >= a, heir = from(L, P), theirs = now?.flows?.get(P);
    add('nova-frente', young ? 73 : 68, L,
      again ? pick(`${Os(L)} voltam à frente`, `O regresso ${dos(L)} ao primeiro lugar`)
        : young ? pick(`Ainda há dez anos não existiam, e já são os mais numerosos`, `${Os(L)}, novos na ilha, já estão à frente`)
          : heir ? pick(`${Os(L)} já são mais do que os seus antepassados`, `Os descendentes passam à frente ${dos(P)}`)
            : pick(`${Os(L)} passam para a frente`, `O primeiro lugar mudou de dono`),
      `${since === n * 10 ? `Nas contas do fim do ano ${since}` : `Desde o fim do ano ${since}`}, ${os(L)}${young ? `, que nasceram no ano ${yearOf(by.get(L)!.born)},` : ''} ${since === n * 10 ? 'apareceram como' : 'são'} os mais numerosos da ilha. Há dez anos eram ${os(P)}, que continuam vivos${heir ? ' e de quem eles descendem' : ''}.`,
      headcount, theirs !== undefined && `${Os(P)} eram ${theirs}.`, !heir && kin(L, P) > 0 && `As duas espécies são parentes: descendem ${dos(kin(L, P))}.`, passing);
  } else if (L && P === L) {
    const share = (ts: (Turn | undefined)[]) => { const ok = ts.filter((t) => t?.id === L && t.total); return ok.length >= 8 ? ok.reduce((s, t) => s + t!.count / t!.total!, 0) / ok.length : 0; };
    const part = share(decade), before = share(Array.from({ length: 10 }, (_, i) => at((n - 2) * 10 + i + 1))), pct = (v: number) => Math.round(v * 100);
    const story = `${Os(L)} são os mais numerosos desde o fim do ano ${since}`;
    if (before && part >= before * 1.25) add('domínio', part >= 0.5 ? 66 : 60, L, part >= 0.5 && Math.round(part * 10) > Math.round(before * 10) ? pick(`${cap(words(Math.round(part * 10)))} em cada dez bichos são da mesma espécie`, `${cap(words(Math.round(part * 10)))} em cada dez bichos são ${by.get(L)!.name}`) : `${Os(L)} são cada vez mais`,
      `Nas contas do fim de cada ano, ${pct(part)} em cada cem habitantes eram ${by.get(L)!.name}, em média. Na década anterior tinham sido ${pct(before)}.`, `${story}.`, headcount);
    else if (decade.every((t) => t?.id === L)) add('mesma-frente', 40, L, pick('No primeiro lugar, nada de novo', `${Os(L)} continuam à frente`, 'Mais dez anos com os mesmos à frente'), `${story}, e nunca perderam o lugar em toda a década.`, headcount);
    else if (changes === 2) add('ida-e-volta', 50, L, `${Os(L)} perderam o primeiro lugar e recuperaram-no`, `${Os(L)} abriram e fecharam a década como os mais numerosos. Pelo meio passaram-lhes à frente ${join(between.map(os)) || 'outros'}.`, headcount);
  }

  // ---------- quem acabou ----------
  const elder = dead.filter((r) => r.id !== P).sort((x, y) => life(y) - life(x))[0];
  if (elder && (life(elder) >= 25 * YEAR || life(elder) >= 15 * YEAR && longer(elder))) {
    const long = lasting(life(elder)), heir = !!L && from(L, elder.id), h = heirs.get(elder.id), others = dead.filter((r) => r !== elder && r.id !== P && life(r) >= 25 * YEAR);
    add('longa-vida', 50 + Math.min(35, life(elder) / YEAR * 0.6) + (longer(elder) ? 8 : 0) - (life(elder) < 25 * YEAR ? 15 : 0), elder.id,
      h?.names.length || h?.unnamed ? pick(`Ao fim de ${long}, acabam ${os(elder.id)}, mas não a família`, longer(elder) ? 'Acabou a espécie que mais tempo durou, e deixa descendentes' : `${Os(elder.id)} acabaram; os descendentes ficam`) : pick(`Acabam ${os(elder.id)}, ao fim de ${long}`, `A ilha despede-se ${dos(elder.id)}`),
      `${Os(elder.id)} acabaram no ano ${yearOf(elder.died)}, ao fim de ${long}. ${heir ? `${Os(L)}, hoje os mais numerosos da ilha, descendem deles.` : `${legacy(elder.id)}.`}`,
      longer(elder) && 'Nenhuma das espécies que acabaram antes tinha durado tanto.', `No melhor dia chegaram a ser ${elder.peak}.`,
      others.length > 0 && `Na mesma década acabaram também ${join(others.map((r) => `os ${r.name} (${lasting(life(r))})`))}.`);
  }
  if (n > 1 && dead.length >= 6 && dead.length >= deadBefore * 1.5) add('muitos-fins', 48 + Math.min(12, dead.length), 0, `${cap(words(dead.length, true))} espécies acabaram em dez anos`, `Na década anterior ${deadBefore === 0 ? 'não tinha acabado nenhuma' : deadBefore === 1 ? 'tinha acabado uma' : `tinham acabado ${words(deadBefore, true)}`}. ${!living.length ? 'Não fica nenhuma com nome' : living.length === 1 ? 'Fica uma só espécie com nome' : `Ficam ${words(living.length, true)} com nome`}.`);
  const alive = rows.filter((r) => r.recognised < a && (r.died === null || r.died >= a)).length, gap = living.length - alive;
  if (n > 1 && alive && living.length && Math.abs(gap) >= 3 && Math.abs(gap) >= alive * 0.4 && !news.some((x) => x.kind === 'muitos-fins')) add('variedade', 44, 0, gap > 0 ? 'Há mais espécies na ilha' : 'A ilha está menos variada', `${living.length === 1 ? 'Vive na ilha uma só espécie com nome' : `Vivem na ilha ${words(living.length, true)} espécies com nome`}. Há dez anos ${alive === 1 ? 'era uma' : `eram ${words(alive, true)}`}.`);
  const stayed = living.filter((r) => r.recognised < a);
  if (n > 1 && !dead.length && stayed.length) add('sem-fins', deadBefore >= 2 ? 63 : 45, stayed[0]!.id, pick('Dez anos sem perder nenhuma espécie', 'Ninguém ficou pelo caminho', 'Uma década sem despedidas'),
    `${stayed.length === 1 ? `${Os(stayed[0]!.id)}, a única espécie com nome que cá estava, continuam vivos` : `As ${words(stayed.length, true)} espécies com nome que cá estavam há dez anos continuam vivas`}.${deadBefore ? ` Na década anterior ${deadBefore === 1 ? 'tinha acabado uma' : `tinham acabado ${words(deadBefore, true)}`}.` : ''}`);

  // ---------- quem chegou ----------
  const rafts = new Map<string, number[]>(), prior = new Map<string, number[]>();
  for (const [list, map] of [[entries, rafts], [store.between(a - TEN, a), prior]] as const) for (const e of list) { const way = e.type === 'jangada' ? raftIn(e.text) : null; if (way) map.set(way, [...map.get(way) ?? [], e.tick]); }
  const what: Record<string, string> = { terrestres: 'bichos de terra que não caçam', nadadores: 'nadadores que não caçam', caçadores: 'caçadores' };
  // O retrato é o do fundador: serve uma espécie cujos primeiros viviam deste modo.
  const founderWay = (id: number) => { const l = portrait(store, id); return l.diet > 0.45 ? 'caçadores' : l.aqua > 0.6 ? 'nadadores' : 'terrestres'; };
  for (const [way, ticks] of rafts) {
    // Só vem outra jangada quando se passa um ano quase sem nenhum: se não veio, é porque ficaram.
    const k = ticks.length, final = ticks.at(-1)!, stay = b - final > 1.1 * YEAR, years = ticks.map(yearOf), rider = living.find((r) => founderWay(r.id) === way)?.id ?? 0, failed = prior.get(way)?.at(-1), justBefore = failed !== undefined && ticks[0]! - failed < 1.5 * YEAR;
    const kindly = what[way] ?? way, sign = `Uma jangada só aparece quando passa um ano quase sem ${kindly} na ilha.`;
    if (stay && (k > 1 || justBefore)) add('jangada', 62, rider, justBefore ? `Os ${way} voltaram, e desta vez ficaram` : `Os ${way} quase desapareceram e voltaram de jangada`,
      `${justBefore ? k === 1 ? `A jangada do ano ${yearOf(failed)} não tinha bastado.` : `As jangadas ${inYears([failed, ...ticks.slice(0, -1)].map(yearOf)).replace(/^no/, 'do')} não tinham bastado.` : `No ano ${years[0]} já havia um ano que quase não se viam ${kindly}. ${k === 2 ? 'A primeira jangada não bastou.' : `As primeiras ${words(k - 1, true)} jangadas não bastaram.`}`} Depois da que chegou no ano ${years.at(-1)}, e até ao fim da década, os ${way} não voltaram a faltar um ano inteiro.`, sign);
    else if (stay) add('jangada', 52, rider, `Os ${way} voltaram de jangada`, `Durante um ano quase não se viram ${kindly}. No ano ${years[0]} o mar trouxe oito, e até ao fim da década não voltaram a faltar um ano inteiro.`);
    else if (k > 1) add('jangada', k > 2 ? 60 + 3 * Math.min(k, 6) : 54, rider, k === 2 ? `Faltam ${way} na ilha` : pick(`Os ${way} chegam de jangada, mas não ficam`, `Os ${way} não conseguem ficar`), `${cap(words(k, true))} jangadas trouxeram ${kindly}, ${inYears(years)}. ${k === 2 ? 'Com a primeira não ficaram' : `Com as primeiras ${words(k - 1, true)} não ficaram`}; da última ainda é cedo para saber.`, sign);
    else add('jangada', 50, rider, `Uma jangada com oito ${way}`, `Havia um ano que quase não se viam ${kindly}. O mar trouxe oito no ano ${years[0]}, e ainda é cedo para saber se ficam.`);
  }
  for (const e of entries) {
    const came = e.type === 'chegada' ? /^Seis (.+) deram à costa, vindos da ilha (.+?)\. /.exec(e.text) : null;
    if (came) {
      const r = rows.find((s) => s.name === came[1] && !s.parent && Math.abs(s.born - e.tick) <= DAY && s.recognised < b), twin = r && rows.find((s) => s.id !== r.id && s.name === r.name && s.born < r.born && (s.died === null || s.died > r.born));
      add('chegada', 64, r?.id ?? 0, r?.died != null && r.died < b ? `Vieram de outra ilha e duraram ${lasting(life(r))}` : `Chegou gente da ilha ${came[2]}`,
        `Seis ${came[1]} deram à costa no ano ${yearOf(e.tick)}, vindos da ilha ${came[2]}.${r ? r.died !== null && r.died < b ? ` Chegaram a ser ${r.peak}, mas ao fim de ${lasting(life(r))} já não restava nenhum.` : ` No fim da década ainda cá estavam.` : ''}`,
        !!twin && `Só o nome é igual ao ${dos(twin.id)} que já cá viviam: são espécies diferentes${twin.id === L ? `, e esses são os mais numerosos desde o fim do ano ${since}` : ''}.`,
        !!L && P === L && twin?.id !== L && `À frente continuam ${os(L)}, os mais numerosos desde o fim do ano ${since}.`, headcount);
    }
    const back = e.type === 'regresso' ? by.get(e.ref ?? 0) : undefined;
    if (back) add('regresso', 64, back.id, e.title, `Estavam extintos. Voltaram a ser doze no ano ${yearOf(e.tick)}, iguais aos primeiros. ${back.died !== null && back.died < b ? `Duraram ${lasting(life(back))}.` : 'No fim da década ainda cá estavam.'}`);
  }

  // ---------- os habitantes ----------
  const mean = (l: StatRow[], v: (s: StatRow) => number) => l.reduce((s, r) => s + v(r), 0) / l.length;
  const stats = store.statsIn(a, b), older = store.statsIn(a - TEN, a), each = Array.from({ length: 10 }, (_, i) => stats.filter((s) => Math.ceil(s.tick / YEAR) === (n - 1) * 10 + i + 1));
  const full = (l: StatRow[]) => l.length >= 20, people = each.every((l) => l.length >= 2) ? { years: each.map((l) => Math.round(mean(l, (s) => s.pop))), mean: Math.round(mean(stats, (s) => s.pop)), before: full(older) ? Math.round(mean(older, (s) => s.pop)) : null } : null;
  if (people?.before) {
    const by = people.mean / people.before - 1, far = Math.round(Math.abs(by) * 100);
    if (far >= 20) add('habitantes', 50 + Math.min(35, far / 2), 0, by > 0 ? 'A ilha encheu-se' : 'Há menos bichos na ilha', `Viveram cá em média ${people.mean} bichos ao mesmo tempo. Na década anterior tinham sido ${people.before}.`);
  }

  // ---------- o que a crónica já contou bem ----------
  const TOLD: Record<string, number> = { século: 56, eva: 58, cuidado: 50, era: 45, morte: 34, caçador: 32, longevo: 31, prolífico: 30, geração: 24 };
  // De trás para a frente: de cada recorde fica o último, que é o que vale no fim da década.
  for (const e of [...entries].reverse()) {
    const weight = e.type === 'clima' && e.title.startsWith('Praga') ? 57 : e.type === 'fim-epidemia' && e.weight === 3 ? 61 : TOLD[e.type];
    if (weight) add(weight > 29 && weight < 33 ? 'recorde' : e.type, weight, 0, e.title, `Ano ${yearOf(e.tick)}. ${e.type === 'morte' ? 'Era um bicho a quem um visitante deu nome. ' : ''}${e.text}`);
  }
  // De todos os nomes novos apresenta-se um, com as palavras que o cronista usou nesse dia.
  const kept = living.filter((r) => r.recognised >= a), star = kept.find((r) => (r.id !== L || P === L) && by.get(r.parent)?.name !== r.name), told = star && entries.find((e) => e.type === 'espécie' && e.ref === star.id)?.text;
  const rest = fresh.length === 1 ? '' : ` ${cap(words(fresh.length, true))} espécies ganharam nome na década e ${!kept.length ? 'nenhuma chegou' : kept.length === fresh.length ? 'todas chegaram' : kept.length === 1 ? 'só esta chegou' : `${words(kept.length, true)} chegaram`} ao fim dela.`;
  if (n > 1 && star && told) add('estreia', 36, star.id, pick(`Apresentam-se ${os(star.id)}`, `Nome novo: ${star.name}`, `Quem são ${os(star.id)}`), `Ganharam nome no ano ${yearOf(star.recognised)}. ${told}${rest}`);
  else if (n > 1 && fresh.length > 1 && !kept.length) add('estreia', 36, 0, 'Nomes novos que duraram pouco', rest.trim());

  news.sort((x, y) => y.weight - x.weight);
  const quiet: News = { kind: 'sossego', weight: 0, who: L || living[0]?.id || 0, title: pick('Dez anos sossegados', 'Pouco a contar, e ainda bem', 'Uma década sem sobressaltos'), lead: living.length ? `Não ficou registada nenhuma grande mudança. ${living.length === 1 ? 'Vive na ilha uma espécie com nome' : `Vivem na ilha ${words(living.length, true)} espécies com nome`}.` : 'Não ficou registada nenhuma grande mudança.', more: [] };
  const head = news[0] && news[0].weight >= 40 ? news[0] : quiet, seen = new Set([head.kind]), small = news.filter((x) => x !== head && !seen.has(x.kind) && seen.add(x.kind)).filter((x, i) => i < 4 && (i < 2 || x.weight >= 30));
  const face = by.get(head.who) ?? by.get(L) ?? living[0];

  const nth = (r: Row) => rows.filter((o) => o.name === r.name && o.id <= r.id).length, lost = [...dead].sort((x, y) => life(y) - life(x) || x.id - y.id);
  // Num mundo de várias ilhas fala-se do mundo, menos nas notícias de viagens, em que a ilha é uma delas.
  const wide = (x: News): News => SIZE === 1 || x.kind === 'chegada' || x.kind === 'travessia' ? x : { ...x, title: worldly(x.title), lead: worldly(x.lead), more: x.more.map(worldly) };
  return {
    number: n, from: (n - 1) * 10 + 1, to: n * 10, head: wide(head), portrait: face ? { id: face.id, name: face.name, look: portrait(store, face.id), caption: `O primeiro ${face.name}${face.id === head.who && head.kind !== 'jangada' ? '' : face.id === L ? ', a espécie mais numerosa por esta altura' : `, uma das espécies ${SIZE > 1 ? 'do mundo' : 'da ilha'}`}` } : null, news: small.map(wide),
    obituaries: lost.slice(0, 6).map((r) => ({ id: r.id, name: r.name, nth: nth(r), years: lasting(life(r), true), year: yearOf(r.died), peak: r.peak, heirs: `${legacy(r.id)}.`, look: portrait(store, r.id) })),
    also: [...lost.slice(6, 16).map((r) => `${r.name} (${lasting(life(r), true)})`), ...lost.length > 16 ? [`mais ${words(lost.length - 16, true)}`] : []], people, weather: forecast(entries), living: living.map((r) => r.name),
  };
}

/** O tempo que fez. Só conta o que saiu do normal: é o que a crónica guarda. */
function forecast(entries: Entry[]): string {
  const when = (title: string, season: boolean) => entries.filter((e) => e.type === 'clima' && e.title.startsWith(title)).map((e) => season ? `${SEASONS[Math.floor(e.tick / SEASON) % 4]} do ano ${yearOf(e.tick)}` : String(yearOf(e.tick)));
  // «primavera do ano 4, verão do 6»: a palavra só faz falta na primeira.
  const short = (l: string[]) => { const m = new Map<string, string[]>(); for (const x of l) { const [season, year] = x.split(' do ano ') as [string, string]; m.set(year, [...m.get(year) ?? [], season]); } return join([...m].map(([y, s], i) => `${join(s)} do ${i ? '' : 'ano '}${y}`)); };
  const dry = when('Seca', true), cold = when('Inverno rigoroso', false), rich = when('Estação de fartura', false), plague = when('Praga', false), out: string[] = [];
  if (dry.length) out.push(`${cap(words(dry.length, true))} ${dry.length === 1 ? 'seca' : 'secas'}: ${short(dry)}.`);
  if (cold.length) out.push(`${cold.length === 1 ? 'Um inverno rigoroso, no ano' : `${cap(words(cold.length))} invernos rigorosos, nos anos`} ${join(cold)}.`);
  if (rich.length) out.push(`${rich.length === 1 ? 'Uma estação de fartura, no ano' : `${cap(words(rich.length, true))} estações de fartura, ${new Set(rich).size > 1 ? 'nos anos' : 'todas no ano'}`} ${join([...new Set(rich)])}.`);
  if (plague.length) out.push(`Praga nas bananeiras ${inYears(plague.map(Number))}.`);
  if (!dry.length && !cold.length) out.push(dry.length + rich.length + plague.length ? 'Nem secas nem invernos rigorosos.' : 'Dez anos de tempo normal, sem secas nem invernos rigorosos.');
  return out.join(' ');
}
