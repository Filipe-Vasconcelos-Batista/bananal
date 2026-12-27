/** As invenções, em palavras: o que se diz por cima do painel, em cada linha e em cada par. Não desenha nada. */
import { BANDS, DIETS } from './lives';
import type { Look } from './net';
import { yearOf } from './river';

export interface Mark { id: number; name: string; born: number; /** já o trazia, sem mãe conhecida */ came: boolean; /** espécies que o herdaram desta */ heirs: number; /** vivas que o têm hoje e vêm daqui */ living: number }
export interface Told { key: string; marks: Mark[]; lost: number; living: number; /** das vivas, as que só o ganharam depois de terem nome */ late: number }
export type Way = [band: number, diet: number, size: number];
export interface Face { id: number; name: string; look: Look }
export interface Pair { a: Face; b: Face; from: Face & { born: number }; parted: number; way: Way; was: Way }
export interface Inventions { now: number; named: number; orphans: number; traits: Told[]; pairs: Pair[] }

/** De cada coisa: o título da linha, como começa a frase de cima, e como se diz que alguém a inventou. */
export const WORDS: Record<string, readonly [title: string, made: string, thing: string]> = {
  voar: ['Voar', 'As asas foram inventadas', 'asas'], mergulhar: ['Mergulhar', 'Mergulhar foi inventado', 'o mergulho'], nadar: ['Nadar bem', 'Nadar bem foi inventado', 'maneira de nadar bem'],
  carne: ['Viver de carne', 'Viver de carne foi inventado', 'maneira de viver de carne'], gigante: ['Ser gigante', 'O corpo gigante foi inventado', 'o corpo gigante'], minúsculo: ['Ser minúsculo', 'O corpo minúsculo foi inventado', 'o corpo minúsculo'],
  pescoço: ['Ter o pescoço comprido', 'O pescoço comprido foi inventado', 'o pescoço comprido'], noite: ['Ver de noite', 'Os olhos de noite foram inventados', 'olhos de noite'], escavar: ['Escavar', 'As garras de escavar foram inventadas', 'garras de escavar'], guardar: ['Guardar comida', 'Guardar comida foi inventado', 'o hábito de guardar comida'],
  pelo: ['Ter pelo', 'O pelo foi inventado', 'pelo'], juba: ['Ter juba', 'A juba foi inventada', 'juba'],
  veneno: ['Ter veneno', 'O veneno foi inventado', 'veneno'], carapaça: ['Ter carapaça', 'A carapaça foi inventada', 'carapaça'], patas: ['Ter patas', 'As patas foram inventadas', 'patas'], devagar: ['Viver devagar', 'Viver devagar foi inventado', 'maneira de viver devagar'], mós: ['Ter mós', 'As mós foram inventadas', 'mós'], obra: ['Fazer represas', 'Fazer represas foi inventado', 'maneira de fazer represas'],
};
/** Por esta ordem se escolhe de que se fala: primeiro o que mais custa a aparecer. */
const FIRST = ['voar', 'patas', 'veneno', 'carapaça', 'pescoço', 'mergulhar', 'escavar', 'guardar', 'juba', 'pelo', 'mós', 'obra', 'devagar', 'noite', 'carne', 'nadar', 'gigante', 'minúsculo'];
const FEW = ['nenhuma', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'], few = (n: number) => FEW[n] ?? `${n}`, cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const times = (n: number) => `${few(n)} ${n === 1 ? 'vez' : 'vezes'}`;
export const kinds = (n: number) => n === 1 ? '1 espécie' : `${n} espécies`;
export const made = (t: Told): Mark[] => t.marks.filter((m) => !m.came);

/** A frase de cima. Fala das asas, onde as pode haver; nas outras ilhas, da primeira coisa que alguém inventou. */
export function headline(d: Inventions): string {
  if (!d.named) return 'Ainda não há espécies com nome. As invenções contam-se das mães para as filhas.';
  const by = new Map(d.traits.map((t) => [t.key, t])), top = by.get('voar') ?? FIRST.map((k) => by.get(k)).find((t) => t && made(t).length);
  if (!top) return 'Neste mundo ainda ninguém inventou nada de novo.';
  const inv = made(top), alive = inv.filter((m) => m.living).length, w = WORDS[top.key]!, fly = top.key === 'voar', one = alive === 1;
  const said = !inv.length ? `Ainda ninguém inventou ${w[2]}.${top.marks.some((m) => m.living) ? ' Quem as tem já chegou com elas.' : ''}`
    : `${w[1]} ${times(inv.length)} neste mundo. ${inv.length === 1 ? alive ? `Essa invenção ainda ${fly ? 'voa' : 'vive'}.` : 'Essa linha já se perdeu.' : !alive ? 'Nenhuma dessas invenções chegou até hoje.' : alive === inv.length ? `Todas ainda ${fly ? 'voam' : 'vivem'}.` : `${cap(few(alive))} dessas invenções ainda ${fly ? one ? 'voa' : 'voam' : one ? 'vive' : 'vivem'}.`}`;
  const most = [...d.traits].sort((a, b) => made(b).length - made(a).length)[0]!, n = made(most).length;
  return n > 1 && most !== top && n > inv.length ? `${said} O que mais se inventou foi ${WORDS[most.key]![0].toLowerCase()}: ${times(n)}.` : said;
}
/** Quantas vezes apareceu e se perdeu. */
export function tally(t: Told): string {
  const n = made(t).length, came = t.marks.length - n, many = (k: number) => k === 1 ? 'uma vez' : `${k} vezes`;
  const gone = !t.lost ? 'e nunca perdido' : n > 1 && t.lost > 1 ? `e perdido ${t.lost}` : `e perdido ${many(t.lost)}`;
  return `${came ? `${came === 1 ? 'Uma espécie já chegou' : `${came} espécies já chegaram`} assim. ` : ''}${n ? `${came ? 'Depois foi inventado' : 'Inventado'} ${many(n)} ${gone}` : t.lost ? `Desde então só se perdeu, ${many(t.lost)}` : 'Desde então ninguém o inventou nem o perdeu'}.`;
}
/** Quem o tem hoje, e de quantas vezes vem. */
export function today(t: Told): string {
  if (!t.living) return 'Hoje nenhuma espécie é assim.';
  const live = t.marks.filter((m) => m.living), inv = live.filter((m) => !m.came).length, came = live.length - inv, old = t.living - t.late;
  // Quem chegou assim e não deixou filhas é ele próprio, e não vem de ninguém.
  const alone = !inv && live.every((m) => !m.heirs), from = alone && old ? old === 1 ? 'que já chegou assim' : 'que já chegaram assim' : [...(inv ? [inv === 1 ? old > 1 && !came ? 'todas da mesma invenção' : 'de uma invenção' : `de ${few(inv)} invenções`] : []), ...(came ? [came === 1 ? 'de uma que já chegou assim' : `de ${few(came)} que já chegaram assim`] : [])].join(' e ');
  const late = t.late === 1 ? 'uma só ficou assim depois de ter nome' : `${few(t.late)} só ficaram assim depois de terem nome`;
  return !old ? `Hoje: ${kinds(t.living)}, que só ${t.living === 1 ? 'ficou' : 'ficaram'} assim depois de ter nome.` : `Hoje: ${kinds(old)}, ${from}.${t.late ? ` Mais ${late}.` : ''}`;
}
/** O que se diz de uma marca. */
export const mark = (m: Mark): string => `${m.came ? 'Já chegaram assim' : 'Inventaram-no'} no ano ${yearOf(m.born)}. ${m.heirs ? `Herdaram-no ${kinds(m.heirs)}` : 'Nenhuma outra espécie o herdou'}${m.living ? `, e ${m.living === 1 ? '1 ainda o tem' : `${m.living} ainda o têm`}` : m.heirs ? ', e já nenhuma o tem' : ''}.`;
/** O que ainda falta inventar, numa frase só. */
export function missing(d: Inventions): string {
  const l = d.traits.filter((t) => !t.marks.length).map((t) => WORDS[t.key]![0].toLowerCase()); return l.length ? `Ainda por inventar: ${l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : l[0]}.` : '';
}
const SIZE = ['pequenos', 'de tamanho médio', 'grandes'];
/** A história de um par: só se fala do que mudou. */
export function story(p: Pair): string {
  const diff = p.way.map((v, i) => v !== p.was[i]), say = (w: Way, past: boolean) => { const l = [diff[0] && `${past ? 'viviam' : 'vivem'} ${BANDS[w[0]]!.at}`, diff[1] && `${past ? 'comiam' : 'comem'} ${DIETS[w[1]]}`, diff[2] && `${past ? 'eram' : 'são'} ${SIZE[w[2]]}`].filter(Boolean); return l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : `${l[0]}`; };
  return `Os primeiros ${p.from.name} ${say(p.was, true)}. Hoje os ${p.a.name} e os ${p.b.name} ${say(p.way, false)}, e cada linha lá chegou sozinha.`;
}
