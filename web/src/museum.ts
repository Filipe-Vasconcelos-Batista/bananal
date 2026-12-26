/** Contas e desenho dos fósseis. As camadas já vêm feitas do servidor. */
import { parts } from './attacks';
import { drawCritter } from './draw';
import { stretch } from './leaves';
import type { Look } from './net';
import { DAY, YEAR } from './river';

export interface Fossil { id: number; name: string; born: number; died: number; peak: number; from: string; look: Look; heirs: { names: string[]; living: number; unnamed: number; gone: number } }
export interface Layer { from: number; to: number; fossils: Fossil[]; hidden: number }
export interface MuseumData { now: number; living: number; total: number; period: number; longest: number; largest: number; layers: Layer[] }

/** Quanto durou, em anos da ilha, ou em dias se não chegou a um ano. */
export function lasted(f: Fossil): string {
  const t = f.died - f.born, y = (t / YEAR).toFixed(1).replace('.', ',').replace(',0', '');
  if (t < YEAR) { const d = Math.max(1, Math.round(t / DAY)); return d === 1 ? '1 dia' : `${d} dias`; }
  return y === '1' ? '1 ano' : `${y} anos`;
}
const list = (a: string[]) => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a.at(-1)}`;
/** Só diz o que se sabe: das espécies que nunca tiveram nome e já desapareceram não ficou registo. */
export function descent(f: Fossil): string {
  const { names, living, unnamed, gone } = f.heirs, more = living - names.length;
  if (living) return `Vivos: ${more ? `${names.join(', ')} e mais ${more}` : list(names)}`;
  if (unnamed) return 'Vivos, mas de espécies ainda sem nome';
  if (gone) return gone === 1 ? 'Uma espécie, também já extinta' : `${gone} espécies, todas já extintas`;
  return 'Nenhuns conhecidos';
}

export const CELL = 0.74;
/** O maior tamanho de fóssil com que todas as camadas cabem no ecrã. Se nem o menor couber, desliza-se. */
export function fit(counts: number[], w: number, h: number): number {
  const sizes = [96, 84, 74, 66, 58, 52, 48];
  return sizes.find((s) => counts.reduce((sum, n) => sum + (n ? rowsOf(n, s, w) * s * CELL + 12 : 24), 0) <= h) ?? sizes.at(-1)!;
}
export const rowsOf = (n: number, s: number, w: number): number => Math.ceil(n / Math.max(1, Math.floor(w / s)));

const ROCK = [[178, 121, 68], [150, 94, 62], [108, 74, 68], [62, 52, 64]];
/** Cor da rocha: ocre à superfície, escura no fundo. Camadas vizinhas alternam um pouco, para se distinguirem. */
export function rock(i: number, n: number): string {
  const t = n > 1 ? i / (n - 1) * (ROCK.length - 1) : 0, k = Math.min(ROCK.length - 2, Math.floor(t)), shade = i % 2 ? 0.88 : 1;
  return `rgb(${ROCK[k]!.map((a, j) => Math.round((a + (ROCK[k + 1]![j]! - a) * (t - k)) * shade)).join(' ')})`;
}
/** Acaso fixo entre 0 e 1: o mesmo fóssil fica sempre na mesma posição. */
export const chance = (id: number, k = 0): number => { const v = Math.sin(id * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
/** O limite irregular entre duas camadas, numa caixa de 100 por 10. */
export function edge(seed: number): string {
  const y = Array.from({ length: 13 }, (_, i) => 1 + chance(seed, i) * 7), x = (i: number) => i / 12 * 100;
  return `M0 10V${y[0]!.toFixed(1)}${y.slice(1).map((v, i) => `C${((x(i) + x(i + 1)) / 2).toFixed(1)} ${y[i]!.toFixed(1)} ${((x(i) + x(i + 1)) / 2).toFixed(1)} ${v.toFixed(1)} ${x(i + 1).toFixed(1)} ${v.toFixed(1)}`).join('')}V10Z`;
}

const stamp = document.createElement('canvas');
/** A silhueta do bicho numa só cor: o mesmo desenho de sempre, sem cores nem olhos. */
function silhouette(look: Look, r: number, x: number, w: number, h: number, d: number, color: string): HTMLCanvasElement {
  stamp.width = w * d; stamp.height = h * d; const g = stamp.getContext('2d')!;
  g.scale(d, d); g.translate(x, h / 2); drawCritter(g, look, r, 0.6, false, true);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, stamp.width, stamp.height);
  return stamp;
}
/** Fóssil centrado numa tela de w por h, com `d` píxeis por unidade. As recordistas ficam em âmbar. */
export function drawFossil(g: CanvasRenderingContext2D, look: Look, w: number, h: number, d: number, amber: boolean): void {
  const long = 1.12 + look.aqua * 0.35, wide = 0.92 - look.aqua * 0.2, mouth = look.kit ? parts(look.kit).mouth : [0, 0, 0], tail = Math.max(1.75 + look.aqua * 0.35, long * 0.7 + 1.1 * (0.7 + 1.5 * mouth[1]!)), nose = long + Math.max(look.diet > 0.4 ? 0.42 : 0, look.teeth ? 0.22 + 0.6 * look.teeth : 0, mouth[2]! > 0.08 ? 0.75 + 0.6 * mouth[2]! : 0) + stretch(look.neck ?? 0);
  // Ocupa quase toda a tela, com a cauda e o focinho à mesma distância das margens; os corpulentos ficam maiores.
  const r = Math.min(w * (0.62 + look.size * 0.3) / (tail + nose), h * 0.43 / Math.max(1, look.wings ? 1.1 + 1.75 * look.wings : 1)), x = w / 2 + (tail - nose) / 2 * r;
  if (amber) {
    const glow = g.createRadialGradient(w * 0.4, h * 0.3, w * 0.05, w / 2, h / 2, w * 0.5); glow.addColorStop(0, '#ffe27a'); glow.addColorStop(1, '#e08a12');
    g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.49, h * 0.48, 0, 0, 7); g.fillStyle = glow; g.fill();
  }
  const print = (color: string, dx: number, dy: number) => g.drawImage(silhouette(look, r, x, w, h, d, color), dx, dy, w, h);
  // A sombra por cima e a luz por baixo fazem-no parecer cavado na pedra.
  print(amber ? 'rgb(90 40 0 / .55)' : 'rgb(20 10 10 / .5)', -w * 0.014, -w * 0.02); print('rgb(255 240 210 / .35)', w * 0.01, w * 0.018); print(amber ? '#5b2c06' : '#f0e4c8', 0, 0);
  g.save(); g.translate(x, h / 2); g.strokeStyle = g.fillStyle = amber ? '#ffc94a' : '#7a6248'; g.lineWidth = Math.max(0.7, r * 0.09); g.lineCap = 'round';
  // Espinha, costelas e órbitas.
  g.beginPath(); g.moveTo(-r * long * 0.85, 0); g.lineTo(r * 0.2, 0);
  for (const x of [-0.66, -0.36, -0.06]) for (const s of [-1, 1]) { g.moveTo(r * x * long, 0); g.quadraticCurveTo(r * (x * long + 0.06), s * r * wide * 0.45, r * (x * long - 0.14), s * r * wide * 0.66); }
  g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.arc(r * 0.6, s * r * 0.38, r * 0.17, 0, 7); g.fill(); }
  g.restore();
}
