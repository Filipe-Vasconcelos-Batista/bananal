/**
 * Os instintos. Ninguém os escreve: os primeiros nascem com o cérebro ligado ao acaso, e o que se herda é a força das ligações. De dez em dez anos põe-se à prova
 * o cérebro com que cada um nasceu, e não o que a vida lhe mudou, sempre com as mesmas situações: a mesma coisa de um lado e depois do outro. Só observa: os bichos
 * nunca passam por isto, e o mundo não sabe que se perguntou.
 *
 * Metade para cada lado é o que daria o acaso. Só é notícia o que se vê em duas provas seguidas, e uma de cada vez: a que mais se afasta de metade.
 */
import { YEAR } from './engine/config.ts';
import { EXTRA } from './engine/extra.ts';
import { NI, NO, think, type Genome } from './engine/genome.ts';
import type { World } from './engine/world.ts';
import type { Entry } from './chronicle.ts';

/** De quantos em quantos anos se pergunta, a quantos no máximo, e com menos de quantos não se diz nada. */
export const EVERY = 10, ASKED = 400, FEWEST = 60;
/** A partir de que parte se diz que quase todos nascem assim, e abaixo de que distância de metade se diz que já não há instinto nenhum. */
export const MOST = 0.85, LOST = 0.12;

interface Test { key: string; name: string; /** o que é posto de um lado e do outro, por nome do sentido ou número da entrada */ set: (side: number) => Record<string, number>; to: [title: string, text: string]; away: [title: string, text: string] }
const TESTS: readonly Test[] = [
  { key: 'fruta', name: 'a fruta', set: (s) => ({ 4: 0.6, 5: s, 6: 0.7, 7: 1 }), to: ['Já se nasce a gostar de fruta', 'viram-se logo para a fruta'], away: ['Já se nasce a virar costas à fruta', 'viram costas à fruta'] },
  { key: 'carne', name: 'a carne', set: (s) => ({ 8: 0.6, 9: s, 10: 0.7 }), to: ['Já se nasce a procurar carne', 'viram-se logo para a carne'], away: ['Já se nasce a virar costas à carne', 'viram costas à carne'] },
  { key: 'outros', name: 'os outros', set: (s) => ({ 11: 0.6, 12: s, 13: 0.7 }), to: ['Já se nasce a ir ter com os outros', 'viram-se para qualquer bicho que lhes apareça'], away: ['Já se nasce a fugir dos outros', 'viram costas a qualquer bicho que lhes apareça'] },
  { key: 'água', name: 'a água doce', set: (s) => ({ sede: 0.8, 'água doce: perto': 0.6, 'água doce: lado': s }), to: ['Já se nasce a saber onde beber', 'com sede, viram-se para a água doce'], away: ['Já se nasce a virar costas à água', 'mesmo com sede, viram costas à água doce'] },
  { key: 'caçadores', name: 'o cheiro a caçadores', set: (s) => ({ 'no vento: caçadores': 0.6, 'no vento: caçadores, lado': s }), to: ['Já se nasce a ir atrás do cheiro a caçador', 'viram-se para o lado de onde vem o cheiro a caçador'], away: ['Já se nasce com medo do cheiro a caçador', 'viram costas ao cheiro a caçador'] },
  { key: 'barulho', name: 'o barulho', set: (s) => ({ 'barulho: quanto': 0.6, 'barulho: lado': s }), to: ['Já se nasce a ir atrás do barulho', 'viram-se para o barulho'], away: ['Já se nasce a fugir do barulho', 'viram costas ao barulho'] },
];
/** De cada situação, a parte dos que nascem a virar-se para ela. Falta a que precisa de um sentido que este mundo não tem. */
export type Reading = Record<string, number>;

/** O que faz virar quem nasceu com este cérebro: para lá (1), para o outro lado (−1), ou tanto lhe faz (0). */
function turned(g: Genome, sides: readonly [Float64Array, Float64Array], out: Float32Array): number {
  think(g, sides[0], out); const left = out[1]!; think(g, sides[1], out); return Math.sign(out[1]! - left);
}
/** Pergunta-se aos que estão vivos, espalhados pela lista toda. Não gasta sorte nem mexe em nada: só lê genomas. */
export function ask(w: World): Reading | null {
  if (w.creatures.length < FEWEST) return null;
  const extra = EXTRA.filter((e) => e.on(w)).map((e) => e.name), step = Math.max(1, w.creatures.length / ASKED), who: Genome[] = [];
  for (let i = 0; i < w.creatures.length; i += step) who.push(w.creatures[Math.floor(i)]!.genome);
  const out = new Float32Array(NO), got: Reading = {};
  for (const t of TESTS) {
    const at = (key: string): number => /^\d+$/.test(key) ? +key : extra.includes(key) ? NI + extra.indexOf(key) : -1;
    if (Object.keys(t.set(1)).some((k) => at(k) < 0)) continue;
    const put = (side: number): Float64Array => { const i = new Float64Array(NI + extra.length); i[0] = 1; i[1] = 0.5; i[2] = 1; i[3] = 1; for (const [k, v] of Object.entries(t.set(side))) i[at(k)] = v; return i; };
    const sides = [put(-0.7), put(0.7)] as const; let to = 0; for (const g of who) to += (turned(g, sides, out) + 1) / 2;
    got[t.key] = Math.round(to / who.length * 1000) / 1000;
  }
  return got;
}

type Way = 1 | -1 | 0;
/** O que se pode dizer de uma prova: quase todos para lá, quase todos para o outro lado, metade para cada um, ou nada. */
const wayOf = (v: number | undefined): Way | null => v === undefined ? null : v >= MOST ? 1 : v <= 1 - MOST ? -1 : Math.abs(v - 0.5) < LOST ? 0 : null;
const percent = (v: number): string => `${Math.round(v * 100)} em cada 100`;
/**
 * A notícia da última prova, se a houver. Volta-se a contar a história toda, da primeira à última, e assim não é preciso guardar o que já se disse.
 * Um instinto só se pode perder depois de se ter dito que o havia.
 */
export function newsOf(rows: readonly { tick: number; read: Reading }[]): Entry | null {
  const told = new Map<string, Way>(); let last: Entry | null = null;
  rows.forEach(({ tick, read }, i) => {
    last = null; if (!i) return; const was = rows[i - 1]!.read; let best: { t: Test; way: Way; v: number } | null = null;
    for (const t of TESTS) {
      const way = wayOf(read[t.key]); if (way === null || way !== wayOf(was[t.key]) || way === (told.get(t.key) ?? 0)) continue;
      const v = read[t.key]!; if (!best || Math.abs(v - 0.5) > Math.abs(best.v - 0.5)) best = { t, way, v };
    }
    if (!best) return; const { t, way, v } = best, before = told.get(t.key) ?? 0; told.set(t.key, way);
    const [title, text] = !way ? [`Perdeu-se um instinto: ${t.name}`, `Dantes quase todos nasciam a ${before > 0 ? 'virar-se para lá' : 'virar-se para o outro lado'}. Agora é quase metade para cada lado, que é o que daria o acaso.`]
      : [(way > 0 ? t.to : t.away)[0], `${percent(way > 0 ? v : 1 - v)} dos que estão vivos ${(way > 0 ? t.to : t.away)[1]}, e já nasceram assim. Ninguém lhes ensinou: herdaram-no.${before ? ' Dantes era ao contrário.' : ''}`];
    last = { tick, type: 'instinto', title, text, weight: 2, ref: null };
  });
  return last;
}
/** Se é ano de perguntar. */
export const due = (tick: number): boolean => tick % (EVERY * YEAR) === 0;
