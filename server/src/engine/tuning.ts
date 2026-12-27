import { DAY } from './config.ts';
import type { Extra } from './extra.ts';
import { extrasOf, fit, G, GENOME_LEN, grows, HEAD, INPUTS, moreOf, neuronsOf, NG, NI, UNIT, type Genome } from './genome.ts';
import { packRelief, unpackRelief } from './geography.ts';

/**
 * Nascer com instinto e deixar ligações por fechar. Cada bicho herda a força de todas as ligações do cérebro, e herda também quais dos sentidos ficam
 * abertos: há um gene por cada grupo de sentidos, a zero em todos ao princípio. As ligações que saem de um sentido aberto ainda podem mudar com o que
 * acontece. Em pequeno mudam mais, e vão fechando até uma idade que também se herda. O que se aprendeu fica no corpo e morre com ele: a cria recebe o instinto.
 *
 * O que uma ligação faz é o que se conhece de uma sinapse:
 * - Lembra-se por uns instantes de quando o sentido estava aceso e o neurónio se afastou do costume. Um neurónio que responde sempre o mesmo não deixa marca nenhuma.
 * - Quando o bicho come mais ou menos do que esperava para aquele tempo, ou se magoa, as ligações com marca ficam mais fortes ou mais fracas. O sinal é um só para o cérebro todo.
 * - Onde se pode gostar das crias (ver fondness.ts), ter uma por perto é outro sinal bom, somado a estes.
 * - Muda na medida da força com que nasceu. Nunca troca de sinal e nunca passa do dobro: afina-se o que há, não se inventa uma ligação nova.
 *
 * Uma ligação aberta gasta energia, aprenda-se com ela ou não. Nada disto diz o que se deve aprender, nem dá nada a quem aprende.
 */
/** Os grupos de sentidos, pela ordem dos genes, e o que cada um tem. A constante e o acaso não são sentidos e nunca ficam abertos. */
export const SENSES = ['corpo', 'comida', 'bichos', 'sítio', 'cheiro', 'ouvido'] as const;
const KINDS: readonly RegExp[] = [/^(energia|saúde|memória \d|sede|carraças: minhas|barriga: cheia|o meu calor)$/, /^(planta|carne|erva|cardume|despensa|fruta): /, /^(bicho|caçada): /, /^(luz|água aqui|água à frente|(água doce|toca|fogo|ar na água): .*)$/, /^(cheiro|no vento|cheiro da comida): /, /^(barulho|grito): /];
export const kindOf = (name: string): number => KINDS.findIndex((k) => k.test(name));
export const OPENS = [G.openBody, G.openFood, G.openOthers, G.openPlace, G.openSmell, G.openSound] as const;
const PLAIN = INPUTS.map(kindOf);

/** Abaixo disto o sentido está fechado: não muda e não custa. */
export const DULL = 0.02;
/** O que sobra da marca de um pensamento para o outro: ao fim de uns 50 instantes resta um terço. */
export const FADING = 0.96;
/** Quanto o costume se aproxima do que se sente agora: uns 200 instantes. */
export const HABIT = 0.01;
/** Quanto a expectativa se aproxima do que aconteceu, por pensamento, haja comida ou não. É o que se come em média, e não o tamanho de uma refeição. */
export const HOPING = 0.01;
/** Quanto muda uma ligação de cada vez, com o gene no máximo e acabado de nascer. */
export const RATE = 0.3;
/** Uma refeição de um oitavo da energia que cabe no corpo já conta como a melhor; perder um quinto da saúde, como a pior dor. */
export const FEAST = 8, ACHE = 5;
/** Energia por instante de cada ligação toda aberta. Um cérebro de dez neurónios com sessenta sentidos todos abertos gasta 0,003; um corpo médio, cerca de 0,04. */
export const OPEN_COST = 5e-6;
/** Quando uma espécie se conta como de ligações abertas, em quantos bichos, e quantos dias tem de durar para ser notícia. */
export const OPENED = 0.1, OPEN_CLAN = 12, OPEN_DAYS = 12;

export interface Tuning { told: boolean; days: number; /** Só para experiências, e não se guarda: quem paga as ligações abertas e não muda nenhuma. */ stuck?: (id: number) => boolean }
/** `at` diz onde estão no cérebro as ligações de cada sentido aberto: a entrada, o grupo, a primeira e o passo até à do neurónio seguinte. */
export interface Tuned { mind: Genome; at: Int32Array; /** a marca de cada ligação aberta */ e: Float32Array; /** o que cada neurónio costuma responder; nada, antes do primeiro pensamento */ usual: Float32Array; hope: number; joy: number; health: number; shut: boolean; /** o que lhe veio de quem o gerou, só onde se aprende com ele (ver parents.ts) */ taught?: Taught }
/** `plain` é o cérebro que teria se nem ele nem ninguém antes dele tivesse aprendido nada a viver. `lore` é o cérebro com que nasceu, mais o que outros aprenderam a viver e lhe chegou. `old` é o mesmo, mas só com o que já tinha chegado a quem o gerou: aprendeu-o quem gerou esse, ou alguém antes. */
export interface Taught { plain: Genome; lore: Genome; old: Genome }
export type SavedTuned = [w: string, e: string, usual: string, hope: number, joy: number, health: number, shut: 0 | 1, plain?: string, lore?: string, old?: string];

/**
 * A idade em que as ligações acabam de fechar, em instantes: de um quinquagésimo da vida que o corpo aguenta até à vida toda. Quase ninguém lá chega: metade
 * morre antes de fazer um dia. Por isso o gene conta ao cubo, e a meio, que é como todos começam, fecham-se pelos dois dias e pouco, a idade em que se têm crias.
 */
export const shutAge = (g: Genome, life: number): number => life * (0.02 + 0.98 * g[G.shut]! ** 3);
/** Quanto estão abertas com esta idade, de 1 a 0. */
export const ajar = (age: number, shut: number): number => age >= shut ? 0 : 1 - age / shut;
export const openMinded = (g: Genome): boolean => { for (const k of OPENS) if (g[k]! >= DULL) return true; return false; };

/** Quantos sentidos de cada grupo há numa ilha com estes sentidos a mais. */
export const countSenses = (extra: readonly Extra[]): number[] => { const n = SENSES.map(() => 0); for (const k of [...PLAIN, ...extra.map((e) => kindOf(e.name))]) if (k >= 0) n[k]!++; return n; };
/** O que custa por instante a quem as tem todas por fechar. */
export function openCost(g: Genome, counts: readonly number[], neurons: number): number {
  let n = 0; for (let k = 0; k < OPENS.length; k++) { const v = g[OPENS[k]!]!; if (v >= DULL) n += v * counts[k]!; } return n * neurons * OPEN_COST;
}
function places(g: Genome, extra: readonly Extra[]): Int32Array {
  const big = grows(g), x = moreOf(g), U = UNIT + x, l: number[] = [];
  for (let j = 0; j < NI + extra.length; j++) {
    const k = j < NI ? PLAIN[j]! : kindOf(extra[j - NI]!.name); if (k < 0 || g[OPENS[k]!]! < DULL) continue;
    if (j < NI) l.push(j, k, big ? HEAD + 2 + j : NG + j, big ? U : NI); else l.push(j, k, big ? HEAD + UNIT + j - NI : GENOME_LEN + j - NI, big ? U : x);
  }
  return Int32Array.from(l);
}
const blank = (g: Genome, at: Int32Array) => ({ e: new Float32Array(at.length / 4 * neuronsOf(g)), usual: new Float32Array(neuronsOf(g)).fill(NaN) });
export const newTuned = (g: Genome, extra: readonly Extra[], health: number): Tuned => { const at = places(g, extra); return { mind: g.slice(), at, ...blank(g, at), hope: 0, joy: 0, health, shut: false }; };
/** Chegaram sentidos novos à ilha: guarda-se o que se aprendeu, e as marcas dos últimos instantes perdem-se. */
export function refit(t: Tuned, g: Genome, extra: readonly Extra[]): Tuned { const at = places(g, extra), on = (v: Genome) => fit(v, extrasOf(g)); return { ...t, mind: on(t.mind), ...(t.taught && { taught: { plain: on(t.taught.plain), lore: on(t.taught.lore), old: on(t.taught.old) } }), at, ...(t.shut ? { e: new Float32Array(0), usual: new Float32Array(0) } : blank(g, at)) }; }

/**
 * Tira a lição do que aconteceu desde o último pensamento, e toma nota do que agora se sentiu e de como os neurónios responderam. `open` é quanto a idade ainda deixa mudar.
 * Quando não vem nada também conta: a comida que se esperava e não veio enfraquece um pouco o que se andava a fazer. Sem isso, comida que calhasse por sorte
 * reforçava tudo o que estivesse aceso.
 */
export function tune(t: Tuned, g: Genome, inp: Float64Array, hidden: Float32Array, health: number, open: number, /** o que sabe bem agora sem ser comida */ sweet = 0): void {
  const { at, e, usual, mind } = t, senses = at.length / 4, n = usual.length;
  let felt = Math.min(1, t.joy * FEAST) - Math.min(1, Math.max(0, t.health - health) * ACHE); if (sweet) felt += sweet; const more = felt - t.hope; t.hope += HOPING * more; t.joy = 0; t.health = health;
  // Ao primeiro pensamento o costume é o que respondem agora: quem acaba de nascer não estranha tudo.
  if (Number.isNaN(usual[0]!)) { usual.set(hidden.subarray(0, n)); return; }
  for (let h = 0; h < n; h++) { const was = usual[h]!, off = hidden[h]! - was; usual[h] = was + HABIT * off; away[h] = off * (1 - FADING); }
  for (let i = 0, a = 0; i < senses; i++) {
    const v = inp[at[i * 4]!]!, k = RATE * open * g[OPENS[at[i * 4 + 1]!]!]! * more, step = at[i * 4 + 3]!;
    for (let h = 0, p = at[i * 4 + 2]!; h < n; h++, p += step, a++) {
      const born = g[p]!, mark = e[a]!, w = mind[p]! + k * mark * Math.abs(born);
      mind[p] = born > 0 ? w < 0 ? 0 : w > 2 * born ? 2 * born : w : w > 0 ? 0 : w < 2 * born ? 2 * born : w; e[a] = mark * FADING + v * away[h]!;
    }
  }
}
const away = new Float64Array(64);
/** Fecharam-se: fica o que se aprendeu e deixa de se gastar memória com o resto. */
export function close(t: Tuned): void { t.shut = true; t.e = new Float32Array(0); t.usual = new Float32Array(0); }

/** Voltam a abrir-se as que nasceram abertas: fica o que se aprendeu, e as marcas começam do nada. O que se perdeu ou sarou entretanto não conta como dor nem como alívio. */
export function reopen(t: Tuned, g: Genome, health: number): void { Object.assign(t, blank(g, t.at)); t.shut = false; t.joy = 0; t.health = health; }

/** Quanto mudaram as ligações que nasceram abertas, em parte da força com que nasceram. */
export function changed(t: Tuned | null, g: Genome): number {
  if (!t) return 0; const n = neuronsOf(g); let moved = 0, all = 0;
  for (let i = 0; i < t.at.length; i += 4) for (let h = 0, p = t.at[i + 2]!; h < n; h++, p += t.at[i + 3]!) { moved += Math.abs(t.mind[p]! - g[p]!); all += Math.abs(g[p]!); }
  return all ? moved / all : 0;
}
export function packTuned(t: Tuned, g: Genome): SavedTuned {
  // Só se guardam as ligações abertas: as outras são as dos genes.
  const n = neuronsOf(g), open = (v: Genome) => { const w = new Float32Array(t.at.length / 4 * n); for (let i = 0, a = 0; i < t.at.length; i += 4) for (let h = 0, p = t.at[i + 2]!; h < n; h++, p += t.at[i + 3]!) w[a++] = v[p]!; return packRelief(w); };
  return [open(t.mind), packRelief(t.e), packRelief(t.usual), t.hope, t.joy, t.health, t.shut ? 1 : 0, ...(t.taught ? [open(t.taught.plain), open(t.taught.lore), open(t.taught.old)] : [])] as SavedTuned;
}
export function unpackTuned([w, e, usual, hope, joy, health, shut, plain, lore, old]: SavedTuned, g: Genome, extra: readonly Extra[]): Tuned {
  const at = places(g, extra), n = neuronsOf(g), whole = (s: string) => { const g2 = g.slice(), v = unpackRelief(s); for (let i = 0, a = 0; i < at.length; i += 4) for (let h = 0, p = at[i + 2]!; h < n; h++, p += at[i + 3]!) g2[p] = v[a++]!; return g2; };
  return { mind: whole(w), at, e: unpackRelief(e), usual: unpackRelief(usual), hope, joy, health, shut: !!shut, ...(plain && lore && old && { taught: { plain: whole(plain), lore: whole(lore), old: whole(old) } }) };
}
/** Os grupos que este corpo deixou por fechar, e com quanta força. */
export const opened = (g: Genome): { sense: string; gene: number }[] => OPENS.map((k, i) => ({ sense: SENSES[i]!, gene: g[k]! })).filter((x) => x.gene >= DULL);
export const inDays = (ticks: number): number => ticks / DAY;
