/** Os enxames: como chegam, como se desenham e como se diz o que um bicho aprendeu deles. */
import { opinion } from './taste.ts';
import { gap, wrap } from './round.ts';

/** Números por enxame, na ordem em que o servidor os manda. */
export const SWARM = 11;
export interface Swarm { id: number; x: number; y: number; size: number; honey: number; hue: number; sting: number; diet: number; /** bicho que acabou de picar, ou 0 */ victim: number; /** jeito para o estrume, de 0 a 1 */ roll: number; /** jeito para fiar, de 0 a 1 */ web: number }
export function readSwarms(v: readonly number[]): Swarm[] {
  const out: Swarm[] = [];
  for (let i = 0; i + SWARM <= v.length; i += SWARM) out.push({ id: v[i]!, x: v[i + 1]!, y: v[i + 2]!, size: v[i + 3]!, honey: v[i + 4]!, hue: v[i + 5]! / 255, sting: v[i + 6]! / 100, diet: v[i + 7]! / 100, victim: v[i + 8]!, roll: v[i + 9]! / 100, web: v[i + 10]! / 100 });
  return out;
}

/** As seis famílias de cores que os bichos distinguem, com a cor de cada uma. */
export const FAMILIES = [['vermelhos', 0], ['amarelos', 60], ['verdes', 120], ['turquesa', 180], ['azuis', 240], ['rosa', 300]] as const;
export const familyColor = (i: number): string => `hsl(${FAMILIES[i]![1]} 85% 56%)`;
/** Só as famílias de que já tem alguma opinião, da mais forte para a mais fraca. */
export function heard(hunch: readonly number[]): string {
  const known = hunch.map((v, i) => [v, i] as const).filter(([v]) => Math.abs(v) >= 0.1).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  if (!known.length) return 'Ainda não tem opinião sobre nenhum enxame.';
  return `${known.map(([v, i], k) => `${k ? 'dos' : 'Dos'} enxames ${FAMILIES[i]![0]}, ${opinion(v).replace('que faz', 'que fazem')}`).join('; ')}. Se não voltar a provar, vai esquecendo.`;
}

const INK = '#10213f';
/** Operárias que se desenham: mais quando o enxame é maior, menos ao longe. */
export const workers = (size: number, zoom: number): number => Math.min(zoom < 0.9 ? 6 : 13, 3 + Math.round(size / 6));
/**
 * Um enxame centrado na origem: pontos da sua cor às voltas. De perto veem-se as operárias, com um ferrão tão comprido como o gene, e
 * uma gota de mel no meio, se houver reserva. `t` é o relógio, em segundos.
 */
export function drawSwarm(g: CanvasRenderingContext2D, s: Swarm, t: number, zoom: number): void {
  const n = workers(s.size, zoom), R = 5 + Math.sqrt(s.size) * 1.7, near = zoom > 1.5, dot = near ? 1.7 : Math.max(1.5, 1.25 / zoom), at: [number, number, number][] = [];
  for (let i = 0; i < n; i++) { const way = i % 2 ? 1 : -1, a = i * 2.4 + s.id + way * t * (0.5 + i % 3 * 0.22), d = R * Math.sqrt((i + 0.6) / n) * (1 + 0.16 * Math.sin(t * 2.3 + i * 1.7)); at.push([Math.cos(a) * d, Math.sin(a) * d, a + way * 1.57]); }
  // A teia de quem vive dela: sete fios e três voltas.
  if (near && s.web >= 0.5) { const T = R * 1.5; g.strokeStyle = 'rgba(255,253,245,.75)'; g.lineWidth = 0.5; g.beginPath(); for (let k = 0; k < 7; k++) { const a = k * 0.8976 + s.id; g.moveTo(0, 0); g.lineTo(Math.cos(a) * T, Math.sin(a) * T); } for (const q of [0.35, 0.65, 0.95]) for (let k = 0; k <= 7; k++) { const a = k * 0.8976 + s.id, x = Math.cos(a) * T * q, y = Math.sin(a) * T * q; if (k) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
  if (near && s.honey >= 2) { const r = 1.5 + Math.sqrt(s.honey) * 0.42; g.fillStyle = '#f0a21a'; g.strokeStyle = INK; g.lineWidth = 0.6; g.beginPath(); g.moveTo(0, -r * 1.7); g.quadraticCurveTo(r * 1.15, -r * 0.2, r * 0.8, r * 0.45); g.arc(0, r * 0.3, r * 0.85, 0.15, Math.PI - 0.15); g.quadraticCurveTo(-r * 1.15, -r * 0.2, 0, -r * 1.7); g.fill(); g.stroke(); }
  if (near) {
    if (s.sting > 0.05) { g.strokeStyle = INK; g.lineWidth = 0.55; g.beginPath(); for (const [x, y, a] of at) { const c = Math.cos(a), q = Math.sin(a); g.moveTo(x - c * 1.6, y - q * 1.6); g.lineTo(x - c * (2 + 3.4 * s.sting), y - q * (2 + 3.4 * s.sting)); } g.stroke(); }
    g.fillStyle = 'rgba(255,253,245,.8)'; g.beginPath(); for (const [x, y, a] of at) for (const w of [-1, 1]) { const px = x + Math.cos(a + w * 1.57) * 1.5, py = y + Math.sin(a + w * 1.57) * 1.5; g.moveTo(px + 1.1, py); g.arc(px, py, 1.1, 0, 7); } g.fill();
  }
  g.fillStyle = `hsl(${Math.round(s.hue * 360)} 85% 56%)`; g.strokeStyle = INK; g.lineWidth = near ? 0.5 : dot * 0.3; g.beginPath();
  for (const [x, y, a] of at) if (near) { g.moveTo(x + Math.cos(a) * dot * 1.25, y + Math.sin(a) * dot * 1.25); g.ellipse(x, y, dot * 1.25, dot * 0.85, a, 0, 6.2832); } else { g.moveTo(x + dot, y); g.arc(x, y, dot, 0, 6.2832); }
  g.stroke(); g.fill();
  // Quem vive do estrume leva a bola: vê-se só de perto, e só em metade deles.
  if (near && s.roll >= 0.5) { g.fillStyle = '#6b4a2b'; g.strokeStyle = INK; g.lineWidth = 0.5; g.beginPath(); at.forEach(([x, y, a], i) => { if (i % 2) return; const px = x + Math.cos(a) * 3.4, py = y + Math.sin(a) * 3.4; g.moveTo(px + 1.9, py); g.arc(px, py, 1.9, 0, 6.2832); }); g.fill(); g.stroke(); }
}
/** Uma picada, ao pé do bicho que a levou: quatro riscos vermelhos à volta do corpo. */
export function drawSting(g: CanvasRenderingContext2D, x: number, y: number, r: number, t: number): void {
  const from = r * 1.2 + 1, long = 3 + 1.6 * Math.abs(Math.sin(t * 9));
  for (const [ink, w] of [['#fffdf5', 2.6], ['#d7263d', 1.3]] as const) {
    g.strokeStyle = ink; g.lineWidth = w; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i < 4; i++) { const a = -2.36 + i * 0.52, c = Math.cos(a), s = Math.sin(a); g.moveTo(x + c * from, y + s * from); g.lineTo(x + c * (from + long), y + s * (from + long)); }
    g.stroke();
  }
}
/** Onde se desenha cada enxame: segue o que o servidor diz, sem saltos. */
export class Hives {
  private at = new Map<number, { x: number; y: number; seen: number }>(); private rev: unknown = null; private n = 0;
  place(all: readonly { id: number }[], s: { id: number; x: number; y: number }): { x: number; y: number } {
    if (this.rev !== all) { this.rev = all; this.n++; for (const [id, p] of this.at) if (p.seen < this.n - 1) this.at.delete(id); }
    let p = this.at.get(s.id); if (!p) this.at.set(s.id, p = { x: s.x, y: s.y, seen: 0 });
    p.seen = this.n; p.x = wrap(p.x + gap(s.x - p.x) * 0.06); p.y += (s.y - p.y) * 0.06; return p;
  }
}
