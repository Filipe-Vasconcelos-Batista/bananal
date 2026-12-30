import { mouthOf } from './giants.ts';
import { DEEP, H, SEA, TILE, TW, W } from './config.ts';
import type { Fishery, Living } from './fish.ts';
import type { Rng } from './rng.ts';
import { across, lon } from './round.ts';

/**
 * O fundo do mar. Um cardume é um ponto que a corrente leva devagar, com comida miúda em duas camadas: à superfície, para quem nada
 * bem, e em baixo, para quem mergulha. Não são bichos nem têm cérebro. Onde os comem, voltam a crescer. São poucos e ricos: é preciso dar com eles.
 *
 * O gene `mergulho` começa a 0 em todos e só aparece por mutação. É o ar que se leva: a parte do tempo que se passa em baixo cresce com ele em linha
 * reta, sem degraus nem vales, e com ela o que se come. Ninguém decide mergulhar: quem tem ar desce quando está por cima de um cardume. Em baixo só
 * morde quem também mergulhou.
 */
/** Casas de mar fundo por cada cardume, e o que cabe em cada camada, em energia. Em baixo há mais. */
export const WATERS = 110, TOP = 120, LOW = 240;
/** Até onde se estende um cardume, e a distância a que nascem uns dos outros. */
export const SCHOOL = 60, APART = 130;
/** De quantos em quantos instantes andam e crescem, quanto andam em cada um desses passos, e quanto crescem nele. */
export const BEAT = 20, CURRENT = 3, BREED = 0.07;
/** O que nunca se apanha: é daqui que voltam. */
export const SPAWN = 0.04;
/** O que um corpo do meio tira por instante de uma camada cheia, e a comida com que já só tira metade. Uma boca maior apanha mais, na medida do que o corpo gasta. */
export const SIP = 0.8, SPARSE = 40;
/** Abaixo disto uma camada não chama ninguém. */
export const WORTH = 12;
/** Instantes que dura o ar com o gene no máximo, e os de uma volta inteira, a descer e a descansar. */
export const HOLD = 280, CYCLE = 400;
/** O que o corpo de quem mergulha gasta a mais, e quanto perde de velocidade em terra, com o gene no máximo. */
export const KEEP = 0.15, CLUMSY = 0.35;
/** Notícia: uma espécie com pelo menos tantos bichos, a maior parte a viver sobretudo do fundo, vista durante estes dias. */
export const POD = 12, POD_DAYS = 12;

export interface Shoal { id: number; x: number; y: number; /** para onde vai */ a: number; top: number; low: number }
/** Energia que veio dos cardumes, e a que veio de tudo. */
export type Haul = [deep: number, all: number];
export interface Depths { /** o dado é só desta regra */ rng: [number, number, number, number]; shoals: Shoal[]; /** neste ano e no último completo */ year: Haul; last: Haul | null; /** há quantos dias se vê uma espécie do fundo, e se já foi notícia */ days: number; told: boolean; /** só onde os cardumes são vivos */ fish?: Fishery }
export const copyDepths = (d: Depths): Depths => ({ ...d, rng: [...d.rng], shoals: d.shoals.map((s) => ({ ...s, ...('genes' in s && { genes: [...(s as Living).genes] }) })), year: [...d.year], last: d.last && [...d.last], ...(d.fish && { fish: { ...d.fish, told: [...d.fish.told] } }) });

/** Mar fundo acompanha a maré, como as algas. */
export const deepAt = (e: number, sea: number): boolean => e <= sea - (SEA - DEEP);
export function deepTiles(elevation: Float32Array, sea: number): number[] { const out: number[] = []; elevation.forEach((e, i) => { if (deepAt(e, sea)) out.push(i); }); return out; }
/** Os cardumes de uma ilha a nascer, espalhados ao acaso mas não uns em cima dos outros. */
export function wildShoals(tiles: readonly number[], rng: Rng): Shoal[] {
  const out: Shoal[] = []; if (!tiles.length) return out;
  for (let k = Math.round(tiles.length / WATERS), tries = k * 20; out.length < k && tries--;) {
    const t = rng.pick(tiles), x = inside((t % TW + rng.next()) * TILE, W), y = inside((Math.floor(t / TW) + rng.next()) * TILE, H);
    if (!out.some((s) => across(s.x - x) ** 2 + (s.y - y) ** 2 < APART ** 2)) out.push({ id: out.length + 1, x, y, a: rng.next() * 6.2832, top: TOP * rng.range(0.5, 1), low: LOW * rng.range(0.5, 1) });
  }
  return out;
}
/** Um cardume não encosta à borda do mapa. */
const EDGE = 12, inside = (v: number, most: number): number => Math.max(EDGE, Math.min(most - EDGE, v));
export const breed = (v: number, cap: number, pace: number): number => Math.min(cap, v + pace * (v + SPAWN * cap) * (1 - v / cap));
/** Um passo com a corrente. Cada cardume segue o seu caminho e vai mudando de rumo; no baixio, na borda do mapa ou perto de outro, dá a volta. Quem ficou em seco quando o mar desceu sai para o largo, para longe do centro (`cx`, `cy`). */
export function drift(s: Shoal, all: readonly Shoal[], rng: Rng, cx: number, cy: number, deep: (x: number, y: number) => boolean): void {
  s.a += rng.gauss() * 0.12; const dry = !deep(s.x, s.y); if (dry) s.a = Math.atan2(s.y - cy, s.x - cx) + rng.range(-1, 1);
  const x = lon(s.x + Math.cos(s.a) * CURRENT, EDGE, W - EDGE), y = inside(s.y + Math.sin(s.a) * CURRENT, H);
  if (!dry && !deep(x, y) || all.some((o) => o !== s && across(o.x - x) ** 2 + (o.y - y) ** 2 < Math.min(APART ** 2, across(o.x - s.x) ** 2 + (o.y - s.y) ** 2))) { s.a += rng.range(1.5, 4.5); return; }
  if (x === s.x || y === s.y) s.a += rng.range(1.5, 4.5); s.x = x; s.y = y;
}
/** O que um corpo com este raio tira por instante de uma camada que tem `v`. */
export const sip = (r: number, v: number): number => Math.min(v, SIP * mouthOf(r) / 9 * v / (v + SPARSE));
/** O ar que fica depois de um instante, de 0 a 1. Em baixo dura conforme o gene, e à superfície volta no resto da volta: a parte do tempo que se passa em baixo é sempre o gene vezes `HOLD / CYCLE`. */
export const airAfter = (air: number, dive: number, under: boolean): number => under ? Math.max(0, air - 1 / (HOLD * dive)) : Math.min(1, air + 1 / (CYCLE - HOLD * dive));
export const partOf = (h: Haul | null): number | null => h && h[1] > 0 ? h[0] / h[1] : null;
/** Se vive sobretudo do fundo. O mínimo é o mesmo da erva. */
export const seafarer = (h: Haul): boolean => h[1] >= 20 && h[0] * 2 > h[1];
