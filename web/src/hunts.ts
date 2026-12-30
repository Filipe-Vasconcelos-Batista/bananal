/** A caça em companhia: como se mostra no mapa uma presa mordida por vários, e como se diz na ficha quantas foram a meias. */
import type { Critter } from './net';
import { gap, once, type Each } from './round.ts';

/** Números por caçada, na ordem em que o servidor os manda. */
export const HUNT = 7;
/** A presa, onde está ou onde caiu, o seu raio, quantos a mordem, e os dois que se juntaram por último. */
export interface Hunt { id: number; x: number; y: number; r: number; n: number; who: number[] }
export function readHunts(v: readonly number[]): Hunt[] {
  const out: Hunt[] = []; for (let i = 0; i + HUNT <= v.length; i += HUNT) out.push({ id: v[i]!, x: v[i + 1]!, y: v[i + 2]!, r: v[i + 3]!, n: v[i + 4]!, who: [v[i + 5]!, v[i + 6]!] }); return out;
}
/** O que se junta ao número de presas. Nada nas ilhas em que cada um caça por si. */
export const helped = (kills: number, shared: number | undefined): string => shared === undefined || !kills ? '' : !shared ? kills === 1 ? ', sem ajuda' : ', todas sem ajuda' : shared === kills ? kills === 1 ? ', com ajuda' : ', todas com ajuda' : `, ${shared} com ajuda`;

const INK = '#10213f', PAPER = '#fffdf5';
/** Um círculo tracejado à volta da presa, na origem, e uma marca por cada um dos que mordem, virada para dentro. `dot` é um ponto do ecrã. `at` são os lados de onde se sabe que mordem: as outras marcas repartem-se pelo resto. */
export function drawHunt(g: CanvasRenderingContext2D, { r, n }: { r: number; n: number }, dot: number, alpha: number, at: readonly number[] = []): void {
  const R = r * 1.5 + 4 * dot, marks = Math.min(6, n), side = (i: number) => at[i] ?? (at[0] ?? 0) + Math.PI + (i - at.length + 1) * 0.7;
  g.save(); g.globalAlpha = alpha; g.lineCap = 'butt';
  for (const [ink, w] of [[INK, 3.2], [PAPER, 1.6]] as const) { g.strokeStyle = ink; g.lineWidth = w * dot; g.setLineDash([R * Math.PI / 12, R * Math.PI / 12]); g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); }
  g.setLineDash([]); g.lineJoin = 'round';
  for (let i = 0; i < marks; i++) { const a = side(i), s = 4.5 * dot; g.save(); g.rotate(a); g.beginPath(); g.moveTo(R - s, 0); g.lineTo(R + s, -s * 0.9); g.lineTo(R + s, s * 0.9); g.closePath(); g.strokeStyle = INK; g.lineWidth = 1.6 * dot; g.stroke(); g.fillStyle = '#ffd84d'; g.fill(); g.restore(); }
  g.restore();
}

/** Quanto dura uma marca depois da última notícia da caçada, quantas cabem de cada vez, e a que distância, em pontos do ecrã. */
const LIFE = 1600, MOST = 4, APART = 90;
/** Poucas de cada vez. Uma presa que morre ainda deixa a marca um instante, no sítio onde caiu: a caçada costuma ser mais rápida do que o olho. */
export class Hunts {
  private rev: readonly Hunt[] | null = null; private on = new Map<number, Hunt & { at: number }>();
  /** `at` dá a posição de um bicho, `zoom` os pontos por unidade, e `follow` quem se está a seguir: as caçadas dele passam à frente. */
  draw(g: CanvasRenderingContext2D, all: readonly Hunt[], v: { now: number; still: boolean; zoom: number; follow: number; critters: Map<number, Critter>; seen: (x: number, y: number) => boolean; at: (c: Critter) => { x: number; y: number }; /** onde o mundo dá a volta */ each?: Each }): void {
    const { now, zoom } = v, mine = (h: Hunt) => h.id === v.follow || h.who.includes(v.follow);
    for (const [id, h] of this.on) if (now - h.at > LIFE) this.on.delete(id);
    if (this.rev !== all) {
      this.rev = all;
      for (const h of [...all].sort((a, b) => +mine(b) - +mine(a) || b.n - a.n)) {
        if (!this.on.has(h.id) && (!v.seen(h.x, h.y) || !mine(h) && (this.on.size >= MOST || [...this.on.values()].some((o) => Math.hypot(gap(o.x - h.x), o.y - h.y) * zoom < APART)))) continue;
        this.on.set(h.id, { ...h, at: now });
      }
    }
    for (const h of this.on.values()) {
      const prey = v.critters.get(h.id); if (prey) Object.assign(h, v.at(prey));
      const sides = h.who.flatMap((id) => { const c = v.critters.get(id), p = c && v.at(c); return p && Math.hypot(gap(p.x - h.x), p.y - h.y) < h.r + c.r + 30 ? [Math.atan2(p.y - h.y, gap(p.x - h.x))] : []; });
      (v.each ?? once)(() => { g.save(); g.translate(h.x, h.y); drawHunt(g, h, Math.max(0.7, Math.min(1.3, 0.5 + 0.3 * zoom)) / zoom, v.still ? 1 : Math.min(1, (1 - (now - h.at) / LIFE) * 2.5), sides); g.restore(); });
    }
  }
}
