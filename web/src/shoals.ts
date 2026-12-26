/** O fundo do mar: como chegam os cardumes, como se desenham, as bolhas de quem vem à tona, e como se diz de que vive um bicho. */
import type { Critter } from './net';

/** Números por cardume, na ordem em que o servidor os manda. */
export const SHOAL = 5;
/** Onde está, e quanto há à superfície e em baixo, de 0 a 1. */
export interface Shoal { id: number; x: number; y: number; top: number; low: number }
export function readShoals(v: readonly number[]): Shoal[] {
  const out: Shoal[] = []; for (let i = 0; i + SHOAL <= v.length; i += SHOAL) out.push({ id: v[i]!, x: v[i + 1]!, y: v[i + 2]!, top: v[i + 3]! / 100, low: v[i + 4]! / 100 }); return out;
}
/** Riscos que se desenham em cada camada, e até onde se espalham. */
const STROKES = 14, SPREAD = 54;
/** Nunca se acabam de todo: por mais que comam, veem-se sempre uns poucos. */
const strokes = (part: number) => Math.max(4, Math.round(STROKES * Math.sqrt(part)));
/** Um cardume na origem: riscos de prata que cintilam à superfície e outros, mais escuros, por baixo. Há menos onde comeram. `t` é o relógio, em segundos. */
export function drawShoal(g: CanvasRenderingContext2D, s: Shoal, t: number, zoom: number): void {
  const turn = s.id * 1.7 + Math.sin(t * 0.12 + s.id) * 0.5, long = Math.max(3.4, 3 / zoom); g.lineCap = 'round';
  for (const [part, ink, w, off] of [[s.low, '#0b3f66', 2.2, 5], [s.top, '#e6f6ff', 1.3, 0]] as const) {
    g.strokeStyle = ink; g.lineWidth = Math.max(w, w * 0.7 / zoom);
    // Metade cintila de cada vez: dois traçados bastam, em vez de um por risco.
    for (const half of [0, 1]) {
      g.globalAlpha = (off ? 0.5 : 0.62) + (off ? 0 : 0.28 * Math.sin(t * 1.1 + s.id + half * Math.PI)); g.beginPath();
      for (let i = half; i < strokes(part); i += 2) { const a = i * 2.4 + s.id + off, d = SPREAD * Math.sqrt((i + 0.5) / STROKES), h = turn + Math.sin(i * 1.9 + t * 0.5) * 0.35, x = Math.cos(a) * d + Math.sin(t * 0.4 + i) * 2, y = Math.sin(a) * d + off, u = Math.cos(h) * long, v = Math.sin(h) * long; g.moveTo(x - u, y - v); g.lineTo(x + u, y + v); }
      g.stroke();
    }
  }
}

const LIFE = 1100, MOST = 24;
/** Umas bolhas onde alguém acabou de vir à tona. Vê-se por deixar de estar em baixo de um fotograma para o outro. */
export class Bubbles {
  private down = new Set<number>(); private up: { x: number; y: number; r: number; at: number }[] = [];
  look(all: Iterable<Critter>, now: number): void {
    this.up = this.up.filter((b) => now - b.at < LIFE);
    for (const c of all) if (c.under) this.down.add(c.id); else if (this.down.delete(c.id) && this.up.length < MOST) this.up.push({ x: c.x, y: c.y, r: c.r, at: now });
    if (this.down.size > 2000) this.down.clear();
  }
  draw(g: CanvasRenderingContext2D, now: number, seen: (x: number, y: number) => boolean): void {
    g.strokeStyle = '#f2fbff'; for (const b of this.up) { if (!seen(b.x, b.y)) continue; const t = (now - b.at) / LIFE; g.globalAlpha = 0.9 * (1 - t); g.lineWidth = 1.1; g.beginPath(); for (const [x, y, k] of [[-0.5, 0.1, 0.24], [0.35, -0.3, 0.34], [0.05, 0.55, 0.18]] as const) { const r = b.r * k * (0.6 + t), px = b.x + b.r * x, py = b.y + b.r * (y - t * 1.3); g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } g.stroke(); }
    g.globalAlpha = 1;
  }
}

export interface Diver { /** parte do que comeu na vida que veio dos cardumes */ share: number | null; dive: number; under: boolean; /** ar que lhe resta, de 0 a 1 */ air: number }
/** Do que vive e quanto mergulha, em palavras. O ar dura no máximo 280 instantes, trinta por segundo. */
export function plunges(o: Diver): string {
  const secs = 280 * o.dive / 30, long = secs < 0.95 ? 'menos de um segundo' : `${secs.toFixed(0)} ${Math.round(secs) === 1 ? 'segundo' : 'segundos'}`;
  return `${o.share === null ? 'Ainda não comeu nada.' : o.share < 0.005 ? 'Do que já comeu, quase nada veio do mar fundo.' : `Do que já comeu, ${Math.round(o.share * 100)}% da energia veio do mar fundo.`} ${o.dive < 0.005 ? 'Não mergulha: dos cardumes só apanha o que anda à superfície.' : `Aguenta debaixo de água ${long}, e depois tem de vir à tona.${o.dive >= 0.1 ? ' Em terra anda mais devagar do que quem não mergulha.' : ''}`}`;
}

/** Um peixinho de prata na boca de quem pesca a voar, a abanar a cauda. O bicho está na origem, virado para a direita. `t` vai de 0 a 1 e volta ao princípio. */
export function drawCatch(g: CanvasRenderingContext2D, r: number, t: number): void {
  const x = r * 1.35, l = r * 0.42, tail = Math.sin(t * 2 * Math.PI) * r * 0.12; g.fillStyle = '#eef7fb'; g.strokeStyle = '#2f6f92'; g.lineWidth = Math.max(0.5, r * 0.07);
  g.beginPath(); g.ellipse(x, 0, r * 0.17, l, 0, 0, 7); g.moveTo(x, l * 0.85); g.lineTo(x - r * 0.18 + tail, l * 1.45); g.lineTo(x + r * 0.18 + tail, l * 1.45); g.closePath(); g.fill(); g.stroke();
}

export interface Seabird { flies: boolean; /** parte do que comeu na vida que apanhou no mar a voar */ share: number | null; fishing: boolean }
/** O que a ficha diz de quem pesca a voar. Nada de quem não voa nem apanhou nada. */
export function gulls(o: Seabird): string {
  const part = o.share ?? 0; if (!o.flies && !part) return '';
  return `${o.fishing ? 'Anda a pescar sem pousar. ' : ''}${part < 0.005 ? 'Pode apanhar peixe miúdo a voar, mas ainda quase não o fez.' : `Apanhou no mar, a voar, ${Math.round(part * 100)}% do que já comeu.`}`;
}
