/** As carraças: como se veem num corpo, o brilho de quem limpa outro, e o que a ficha diz. */

/** Carga a partir da qual se veem. Quase todos têm algumas: só se mostram em quem está mesmo cheio. */
export const LOADED = 0.5;
const AT = [[-0.3, -0.46], [-0.08, 0.42], [-0.72, 0.16], [0.02, -0.12], [-0.45, 0.02]] as const;
/** Quantos pontos se desenham: de dois a cinco. */
export const dots = (load: number): number => load < LOADED ? 0 : Math.min(AT.length, 2 + Math.floor((load - LOADED) / (1 - LOADED) * 4));
/** Pontos escuros, com patinhas, nas costas de um bicho já posto na origem e virado para a direita. */
export function drawTicks(g: CanvasRenderingContext2D, load: number, r: number, id: number): void {
  const n = dots(load), flip = id % 2 ? 1 : -1; if (!n) return; g.lineWidth = r * 0.06; g.strokeStyle = g.fillStyle = '#2a1016';
  for (let i = 0; i < n; i++) { const [x, y] = AT[(i + id) % AT.length]!; g.save(); g.translate(x * r, y * r * flip); g.rotate(id + i); g.beginPath(); for (const k of [-0.09, 0, 0.09]) { g.moveTo(k * r, -r * 0.2); g.lineTo(k * r * 0.6, r * 0.2); } g.stroke(); g.beginPath(); g.ellipse(0, 0, r * 0.15, r * 0.11, 0, 0, 7); g.fill(); g.restore(); }
}
/** Uma estrela pequena à frente da boca de quem está a limpar. `t` vai de 0 a 1 e recomeça. */
export function drawShine(g: CanvasRenderingContext2D, r: number, t: number): void {
  const s = Math.max(3.2, r * 0.75) * (0.65 + 0.35 * Math.sin(t * Math.PI)); g.save(); g.translate(r * 1.35 + 1, 0); g.rotate(t * 0.8); g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? s * 0.3 : s; if (i) g.lineTo(Math.cos(a) * d, Math.sin(a) * d); else g.moveTo(d, 0); }
  g.closePath(); g.lineJoin = 'round'; g.lineWidth = Math.max(0.6, s * 0.16); g.strokeStyle = '#10213f'; g.fillStyle = '#fffdf5'; g.stroke(); g.fill(); g.restore();
}

export interface Ticks { /** de 0 a 1 */ load: number; /** o que elas lhe tiram num dia, em parte das reservas cheias */ cost: number; /** parte do que comeu na vida que veio das que tirou aos outros */ share: number | null; picking: boolean; /** quem o limpou no último dia, se ainda viver */ by: { id: number; name: string } | null }
/** Quantas tem, o que lhe custam, quem o limpou e se vive de limpar os outros, em palavras. */
export function infested(o: Ticks): string {
  const load = o.load < 0.05 ? 'Quase não tem carraças.' : `Tem ${o.load < 0.35 ? 'poucas' : o.load < LOADED ? 'algumas' : 'muitas'} carraças, que lhe gastam ${o.cost < 0.005 ? 'menos de 1' : Math.round(o.cost * 100)}% das reservas por dia.`;
  const food = !o.share ? '' : o.share < 0.005 ? ' Já tirou algumas a outros, mas quase não contam para o que comeu.' : ` Do que já comeu, ${Math.round(o.share * 100)}% da energia foram carraças tiradas a outros.`;
  return load + (o.by ? ` No último dia foi limpo por ${o.by.name}.` : '') + food;
}
