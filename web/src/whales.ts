/** Os gigantes da água: o rasto que deixam a nadar, o repuxo quando vêm à tona, e o que a ficha diz do peso que a água lhes segura. */
import type { Critter } from './net';

/** Raio a partir do qual um corpo é de gigante, com o gene do tamanho em dois terços, e jeito para nadar que faz dele um bicho da água. */
export const GIANT = 4 + 10 * 2 / 3, SWIMS = 0.6;
export const whale = (c: Critter): boolean => c.r > GIANT && c.aqua > SWIMS && !c.aloft && !c.denned;
/** O rasto na água, com o bicho na origem e virado para a direita: duas linhas que se abrem para trás e se apagam. */
export function drawWake(g: CanvasRenderingContext2D, r: number, zoom: number): void {
  g.strokeStyle = '#f2fbff'; g.lineCap = 'round';
  // Três pedaços de cada lado, cada vez mais finos e mais apagados.
  for (const [from, to, a, w] of [[0.9, 2, 0.8, 0.2], [2, 3.2, 0.5, 0.15], [3.2, 4.6, 0.25, 0.1]] as const) {
    g.globalAlpha = a; g.lineWidth = Math.max(r * w, 1.4 / zoom); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(-r * from, s * r * (0.55 + from * 0.3)); g.lineTo(-r * to, s * r * (0.55 + to * 0.3)); } g.stroke();
  }
}
const LIFE = 1600, MOST = 12;
/** Um repuxo onde um gigante acabou de vir à tona. */
export class Spouts {
  private down = new Set<number>(); private up: { id: number; at: number }[] = [];
  look(all: ReadonlyMap<number, Critter>, now: number): void {
    this.up = this.up.filter((b) => now - b.at < LIFE);
    for (const c of all.values()) if (c.under) { if (whale(c)) this.down.add(c.id); } else if (this.down.delete(c.id) && this.up.length < MOST) this.up.push({ id: c.id, at: now });
    if (this.down.size > 500) this.down.clear();
  }
  /** Gotas que sobem e se abrem, por cima de quem o deitou. */
  draw(g: CanvasRenderingContext2D, now: number, where: (id: number) => { x: number; y: number; r: number } | null): void {
    g.fillStyle = '#f2fbff'; for (const b of this.up) {
      const p = where(b.id); if (!p) continue; const t = (now - b.at) / LIFE, high = p.r * 2.6 * Math.sin(Math.min(1, t * 1.6) * Math.PI / 2); g.globalAlpha = 0.95 * (1 - t); g.beginPath();
      for (let i = 0; i < 11; i++) { const k = (i % 4 + 1) / 4, side = (i % 5 - 2) / 2, x = p.x + side * p.r * 0.75 * k * (0.3 + t), y = p.y - high * k + p.r * 1.6 * t * t * Math.abs(side), size = p.r * (0.2 - 0.1 * k) * (1 + t); g.moveTo(x + size, y); g.arc(x, y, size, 0, 7); } g.fill();
    }
    g.globalAlpha = 1;
  }
}

/** O que gasta parado num dia, em parte das reservas cheias, em terra e na água; a velocidade que ganha na água; e se lá está. */
export interface Floater { land: number; water: number; pace: number; wet: boolean }
const part = (v: number) => `${Math.round(v * 100)}%`;
/** Quanto pesa, em palavras. Nada para quem não nada o bastante para se notar. */
export function weighs(o: Floater): string {
  const land = part(o.land), water = part(o.water); if (land === water) return '';
  return o.wet ? `Na água pesa menos: parado, aqui gasta ${water} das reservas por dia, e em terra gastaria ${land}.` : `Em terra paga o peso todo: parado, gasta ${land} das reservas por dia, e na água gastaria ${water}.`;
}
