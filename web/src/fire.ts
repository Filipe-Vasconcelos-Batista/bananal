/** O fogo no mapa: as casas a arder, e a mancha de cinza que fica até o mato voltar. */
/** Casas a arder agora, e as que já arderam desde que a página se abriu, com a hora em que se apagaram. */
export const fire = { burning: new Set<number>(), ash: new Map<number, number>() };
/** Quanto tempo se vê a cinza, em milésimos. Depois o chão volta à cor dele. */
export const ASH = 90_000;
export function readFire(tiles: readonly number[], now = performance.now()): void { const next = new Set(tiles); for (const i of fire.burning) if (!next.has(i)) fire.ash.set(i, now); fire.burning = next; }
const spin = (i: number, k: number): number => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
/** A mancha de cinza: uma só, a clarear por degraus à medida que envelhece. */
export function drawAsh(g: CanvasRenderingContext2D, tw: number, tile: number, now = performance.now()): void {
  if (!fire.ash.size) return; const steps = new Map<number, Path2D>();
  for (const [i, when] of fire.ash) { const left = 1 - (now - when) / ASH; if (left <= 0 || fire.burning.has(i)) { fire.ash.delete(i); continue; } const k = Math.ceil(Math.min(1, left * 1.6) * 6); let p = steps.get(k); if (!p) steps.set(k, p = new Path2D()); const x = i % tw * tile, y = Math.floor(i / tw) * tile; p.roundRect(x - 2, y - 2, tile + 4, tile + 4, 6); }
  g.save(); for (const [k, p] of steps) { g.fillStyle = `rgb(38 32 34 / ${0.07 * k})`; g.fill(p); } g.restore();
}
/** Três línguas de fogo por casa, com o clarão por baixo. `t` são segundos, e 0 para quem não quer movimento. Desenha-se depois da noite: o fogo vê-se no escuro. */
export function drawFire(g: CanvasRenderingContext2D, tw: number, tile: number, t: number, near: boolean): void {
  if (!fire.burning.size) return; g.save(); const glow = new Path2D(), heart = new Path2D(); for (const i of fire.burning) { const x = (i % tw + 0.5) * tile, y = (Math.floor(i / tw) + 0.5) * tile; glow.moveTo(x + tile * 1.1, y); glow.arc(x, y, tile * 1.1, 0, 7); heart.roundRect(x - tile * 0.6, y - tile * 0.6, tile * 1.2, tile * 1.2, 5); }
  g.fillStyle = 'rgb(255 122 26 / .3)'; g.fill(glow); if (!near) { g.fillStyle = '#ff7a1a'; g.fill(heart); g.restore(); return; }
  for (const i of fire.burning) {
    const x = (i % tw + 0.5) * tile, y = (Math.floor(i / tw) + 0.5) * tile;
    for (let k = 0; k < 3; k++) {
      const a = x + (spin(i, k) - 0.5) * tile * 0.8, b = y + (spin(i, k + 3) - 0.1) * tile * 0.5, h = tile * (0.75 + 0.35 * Math.sin(t * 9 + i + k * 2)), w = tile * 0.24, lean = Math.sin(t * 6 + k + i) * w * 0.7;
      for (const [s, colour] of [[1, '#f2541b'], [0.58, '#ffd23f']] as const) { g.fillStyle = colour; g.beginPath(); g.moveTo(a - w * s, b); g.quadraticCurveTo(a - w * s, b - h * s * 0.5, a + lean, b - h * s); g.quadraticCurveTo(a + w * s, b - h * s * 0.5, a + w * s, b); g.quadraticCurveTo(a, b + w * s, a - w * s, b); g.fill(); }
    }
  }
  g.restore();
}
/** A cortiça de uma árvore, em palavras. */
export const corky = (v: number): string => v < 0.05 ? '' : v < 0.3 ? 'Tem alguma cortiça.' : v < 0.65 ? 'Tem cortiça grossa: escapa muitas vezes ao fogo.' : 'Está toda coberta de cortiça: o fogo quase não a mata.';
