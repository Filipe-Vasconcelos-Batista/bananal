/** As fontes de onde veio a vida: a cor de cada linha no mapa e nos gráficos, e o que se vê no mar por cima delas. */
export interface Spring { x: number; y: number; name: string }
/** Uma cor por fonte, sempre a mesma, por ordem. As quatro primeiras distinguem-se todas umas das outras, também por quem vê mal as cores. */
export const LINES = ['#f2a600', '#6a4ce2', '#ec4647', '#00b894', '#ee7fac', '#257de0', '#008a17', '#f47230', '#7a5230'] as const;
/** Quem veio de fora, ou ainda não se sabe. */
export const OUTSIDE = '#f4efe0';
export const lineColor = (well: number | undefined): string => well ? LINES[well - 1] ?? OUTSIDE : OUTSIDE;
/** Dois números por bicho: qual é, e a fonte, a contar de 1. Escrito em server/src/frame.ts. */
export function readLines(v: readonly number[]): Map<number, number> { const out = new Map<number, number>(); for (let i = 0; i + 2 <= v.length; i += 2) out.set(v[i]!, v[i + 1]!); return out; }
/** Quantos há de cada fonte, e no fim os que vieram de fora. */
export function census(lines: ReadonlyMap<number, number>, wells: number): number[] { const n = Array<number>(wells + 1).fill(0); for (const k of lines.values()) n[k ? k - 1 : wells]!++; return n; }
/** A água quente a tremer: uma mancha clara, círculos que se abrem e bolhas que sobem. `t` em segundos, ou 0 se nada se deve mexer. */
export function drawSpring(g: CanvasRenderingContext2D, k: number, t: number): void {
  const glow = g.createRadialGradient(0, 0, 4, 0, 0, 78); glow.addColorStop(0, 'rgb(255 214 140 / .62)'); glow.addColorStop(0.45, 'rgb(255 170 110 / .28)'); glow.addColorStop(1, 'rgb(255 170 110 / 0)'); g.fillStyle = glow; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.fill();
  for (let i = 0; i < 3; i++) { const u = (t * 0.22 + i / 3) % 1; g.strokeStyle = `rgb(255 244 214 / ${0.6 * (1 - u)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 10 + 44 * u, (10 + 44 * u) * 0.8, 0, 0, 7); g.stroke(); }
  for (let i = 0; i < 7; i++) { const u = (t * 0.35 + i * 0.37) % 1, x = Math.sin(i * 2.4) * 17 + Math.sin(t * 2 + i) * 3; g.fillStyle = `rgb(255 253 245 / ${0.9 * (1 - u)})`; g.beginPath(); g.arc(x, Math.cos(i * 1.7) * 12 - 34 * u, 1.6 + 2.4 * u, 0, 7); g.fill(); }
  g.fillStyle = lineColor(k + 1); g.strokeStyle = '#10213f'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.stroke();
}
/** De onde vem este bicho, numa frase. */
export const comes = (name: string): string => name ? `Pela linha das mães, descende da ${name}.` : 'Veio de fora, e não descende de nenhuma das fontes.';

// ---------- a terra nua ----------
type RGB = readonly number[];
/** A rocha por alturas, da mais baixa à mais alta, e a neve que lhe cai em cima no inverno. */
const ROCK: readonly RGB[] = [[196, 176, 142], [178, 156, 126], [158, 137, 113], [137, 119, 102]], SNOW: RGB = [232, 236, 238];
/** O byte da fertilidade, onde a terra começou nua: o que ela renderia, de 0 a 255, e quanto do chão está coberto. Escrito em server/src/frame.ts. */
export const richOf = (v: number): number => (v >> 3) / 31 * 255;
export const coverOf = (v: number): number => (v & 7) / 7 * 255;
/** A cor de um ponto de terra: rocha onde nada a cobre, e em degraus a cor de sempre conforme fica coberta. A praia já era de areia. */
export function stone(natural: RGB, height: number, cover: number, winter: boolean): RGB {
  const at = ROCK[height < 0.385 ? 0 : Math.min(3, 1 + Math.floor((height - 0.385) / 0.1))]!, k = Math.min(4, Math.floor(cover * 5)) / 4;
  return natural.map((v, i) => { const bare = winter ? at[i]! + (SNOW[i]! - at[i]!) * 0.42 : at[i]!; return bare + (v - bare) * k; });
}
