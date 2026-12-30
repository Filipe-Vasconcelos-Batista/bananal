/** As tocas: como chegam, como se desenham, quem espreita lá de dentro, e o que a ficha diz de quem escava. */
import { drawEyes } from './eyes.ts';
import type { Critter } from './net';
import { gap } from './round.ts';

/** Números por toca, na ordem em que o servidor os manda. */
export const HOLE = 5;
export interface Hole { id: number; x: number; y: number; /** quantos lá estão */ n: number; /** a largura, em vezes a do costume */ wide?: number }
export function readHoles(v: readonly number[]): Hole[] {
  const out: Hole[] = []; for (let i = 0; i + HOLE <= v.length; i += HOLE) out.push({ id: v[i]!, x: v[i + 1]!, y: v[i + 2]!, n: v[i + 3]!, wide: v[i + 4]! / 100 }); return out;
}
/** Uma toca na origem: um montinho de terra remexida e a boca escura. Ao longe cresce um pouco, para não se perder. */
export function drawHole(g: CanvasRenderingContext2D, h: Hole, zoom: number): void {
  const k = Math.max(h.wide ?? 1, 0.6 / zoom); g.save(); g.scale(k, k); g.rotate(h.id * 2.4 % 1 - 0.5);
  g.fillStyle = '#9a6b3f'; g.beginPath(); g.ellipse(0, 0, 15, 12, 0, 0, 7); for (let i = 0; i < 5; i++) { const a = h.id + i * 1.3, x = Math.cos(a) * 14, y = Math.sin(a) * 11.5; g.moveTo(x + 3, y); g.arc(x, y, 3, 0, 7); } g.fill();
  g.fillStyle = '#c39560'; g.beginPath(); g.ellipse(-1, -1.5, 12.5, 9.5, 0, 0, 7); g.fill();
  g.fillStyle = '#2a1a14'; g.beginPath(); g.ellipse(0, 0, 9.5, 7, 0, 0, 7); g.fill(); g.restore();
}
/** Lugares à boca da toca, para quatro caberem sem se taparem. */
const SPOTS = [[0, 0], [-4, -2.5], [4, 2.5], [4, -3]] as const;
/** Quem não está ao pé de toca nenhuma anda por baixo do chão, e vai `below`. */
export interface Peeper { c: Critter; x: number; y: number; below?: true }
/** Onde espreita cada um dos que estão em tocas: na mais próxima, cada um no seu lugar. */
export function peepers(all: Iterable<Critter>, holes: readonly Hole[]): Peeper[] {
  const full = new Map<number, number>(), out: Peeper[] = [];
  for (const c of all) {
    if (!c.denned) continue; let at: Hole | null = null, best = 30 * 30; for (const h of holes) { const d = gap(h.x - c.x) ** 2 + (h.y - c.y) ** 2; if (d < best) { best = d; at = h; } }
    if (!at) { out.push({ c, x: c.x, y: c.y, below: true }); continue; } const n = full.get(at.id) ?? 0, [x, y] = SPOTS[n % SPOTS.length]!; full.set(at.id, n + 1); out.push({ c, x: at.x + x, y: at.y + y });
  }
  return out;
}
/** Só o focinho e os olhos de quem está lá dentro. */
export function drawPeek(g: CanvasRenderingContext2D, r: number, colour: string, night = 0): void {
  const k = Math.min(5, r * 0.75); g.fillStyle = colour; g.beginPath(); g.arc(k * 0.25, 0, k * 0.85, 0, 7); g.fill(); drawEyes(g, night, k);
}

/** A terra que se levanta por cima de quem cava, virada para onde ele vai: um rego que fica para trás e um monte à frente. */
export function drawRidge(g: CanvasRenderingContext2D, r: number): void {
  const k = Math.min(9, 3 + r * 0.35); for (let i = 5; i >= 0; i--) { const s = k * (1 - i * 0.12); g.fillStyle = i % 2 ? '#8a5f38' : '#9a6b3f'; g.beginPath(); g.ellipse(-i * k * 0.95, (i % 2 ? 1 : -1) * k * 0.1, s, s * 0.8, 0, 0, 7); g.fill(); }
  g.fillStyle = '#c39560'; g.beginPath(); g.ellipse(-k * 0.1, -k * 0.2, k * 0.7, k * 0.45, 0, 0, 7); g.fill();
}
/** Terra que salta da boca da toca quando alguém ataca de lá, virada para onde ele se atirou. `t` vai de 0 a 1 e recomeça. */
export function drawBurst(g: CanvasRenderingContext2D, a: number, t: number): void {
  g.save(); g.rotate(a); g.fillStyle = '#7a5230'; g.globalAlpha *= 1 - t * 0.8;
  for (let i = 0; i < 9; i++) { const b = (i - 4) * 0.27, d = 10 + (12 + i * 5 % 9) * t; g.beginPath(); g.arc(Math.cos(b) * d, Math.sin(b) * d - Math.sin(t * Math.PI) * 3, 2.6 - (i % 3) * 0.6, 0, 7); g.fill(); }
  g.restore();
}

export interface Digger { claws: number; inside: boolean; /** se anda por baixo do chão, e o gene */ below?: boolean; mole?: number; /** quantos mais lá estão */ others: number; digging: boolean; fits: boolean; /** parte do que comeu na vida que veio das raízes */ share: number | null; /** só onde há emboscadas: se espera lá dentro de boca aberta, e se atacou há pouco e está à vista */ lurks?: boolean; bared?: boolean }
/** O que as garras lhe dão, de que vive e se cabe numa toca, em palavras. */
export function burrows(o: Digger): string {
  const claws = o.claws < 0.005 ? 'Não tem garras para escavar.' : o.claws < 0.15 ? 'As garras ainda mal servem para escavar.' : `As garras desenterram ${Math.round(o.claws * 100)}% do que podiam as maiores, e em terra tiram-lhe ${Math.round(o.claws * 30)}% da velocidade.`;
  const food = o.share === null || o.claws < 0.005 && !o.share ? '' : o.share < 0.005 ? ' Do que já comeu, quase nada veio das raízes.' : ` Do que já comeu, ${Math.round(o.share * 100)}% da energia veio das raízes.`;
  const home = o.below ? ' Anda por baixo do chão. Cá em cima ninguém o vê, mas ouve-se cavar.' : o.inside ? ` Está numa toca${o.others > 0 ? ` com ${o.others === 1 ? 'mais um' : `mais ${o.others}`}` : ', sozinho'}: quem for grande não o vê nem lhe chega, mas ele também vê pouco cá para fora.${o.bared ? ' Atacou há pouco lá de dentro, e por agora todos o veem e lhe podem morder.' : o.lurks ? ' Tem a boca aberta, e morde quem lhe passar encostado.' : ''}` : o.fits ? ' É pequeno que chegue para entrar numa toca.' : ' É grande de mais para entrar numa toca.';
  return claws + food + home + ((o.mole ?? 0) >= 0.02 && !o.below ? ' Pode sair de uma toca por baixo da terra, se for devagar.' : '');
}
