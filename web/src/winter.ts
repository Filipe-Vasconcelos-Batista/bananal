/** As árvores de inverno: em que altura vai cada copa, como se desenha, e o que se diz dela. A regra está em server/src/engine/winter.ts. */

/** `cheia`: nada caiu. No outono `amarela`, `vermelha` e `rala`, depois `nua`, e na primavera `botões` e `rebentos`. */
export const STAGES = ['cheia', 'amarela', 'vermelha', 'rala', 'nua', 'botões', 'rebentos'] as const;
export type Stage = (typeof STAGES)[number];
/** A altura do ano de uma árvore, pela letra que o servidor manda (ver server/src/frame.ts): de `1` a `9` a cair, de `a` a `i` a rebentar. */
export function stageOf(letter: string | undefined): Stage {
  if (!letter || letter === '0') return 'cheia'; const n = +letter; if (n) return n < 4 ? 'amarela' : n < 7 ? 'vermelha' : n < 9 ? 'rala' : 'nua';
  return letter > 'e' ? 'botões' : 'rebentos';
}
/** Que parte da copa muda com a época, em quatro degraus: ao longe chega para ver quem larga pouco e quem larga tudo. */
export const PARTS = 4;
export const partOf = (gene: number): number => Math.max(0, Math.min(PARTS, Math.round(gene * PARTS)));
/** Se desta copa pouco mais ficou do que os ramos: não se lhe desenham flores nem cachos, e a sombra encolhe. */
export const bald = (stage: Stage, part: number): boolean => part >= 3 && (stage === 'nua' || stage === 'botões' || stage === 'rala');
/** Se a folha número `i` das `n` da copa é das que caem. Vão espalhadas à volta, e não todas do mesmo lado. */
export const falls = (i: number, n: number, part: number): boolean => i * 3 % n < part / PARTS * n;

const GOLD = ['#f2c230', '#e9a227'], RED = ['#d9532c', '#b8322b'], RUST = '#8e4a2a', FRESH = ['#a8d94f', '#bfe36a'], TWIG = '#6b4f3a', DARK = '#4a3527';
/** Um ramo sem folhas, com dois raminhos: desenha-se deitado, para a direita. */
function branch(g: CanvasRenderingContext2D, long: number): void {
  g.lineCap = 'round'; for (const [w, ink] of [[5.4, DARK], [2.8, TWIG]] as const) {
    g.strokeStyle = ink; g.lineWidth = w; g.beginPath(); g.moveTo(4, 0); g.quadraticCurveTo(long * 0.45, -4, long * 0.86, 0); g.stroke();
    g.lineWidth = w * 0.6; g.beginPath(); g.moveTo(long * 0.42, -2); g.lineTo(long * 0.68, -14); g.moveTo(long * 0.56, -2); g.lineTo(long * 0.78, 11); g.stroke();
  }
}
const leaf = (g: CanvasRenderingContext2D, long: number, wide: number, fill: string, vein: string): void => {
  g.fillStyle = fill; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(long * 0.5, -wide, long, 0); g.quadraticCurveTo(long * 0.5, wide, 0, 0); g.fill();
  g.strokeStyle = vein; g.lineWidth = 2.4; g.beginPath(); g.moveTo(8, 0); g.lineTo(long * 0.88, 0); g.stroke();
};
/** Uma folha das que caem, na altura em que a árvore vai, deitada para a direita. `i` é o número dela e `long` o comprimento. */
export function drawFrond(g: CanvasRenderingContext2D, stage: Stage, i: number, long: number): void {
  const k = i % 2, bit = i * 5 % 3;
  if (stage === 'amarela') leaf(g, long, 21, bit ? GOLD[k]! : '#c9c43f', '#fff0a8');
  else if (stage === 'vermelha') { if (bit) leaf(g, long * 0.96, 19, bit === 1 ? RED[k]! : GOLD[1]!, '#ffcf8a'); else branch(g, long); }
  else if (stage === 'rala') { branch(g, long); if (bit === 1) leaf(g, long * 0.8, 13, RED[1]!, '#e98b5a'); }
  else if (stage === 'nua') branch(g, long);
  else if (stage === 'botões') { branch(g, long); g.fillStyle = FRESH[k]!; for (const [x, y] of [[0.86, 0], [0.68, -14], [0.78, 11], [0.45, -3]] as const) { g.beginPath(); g.arc(long * x, y, 5, 0, 7); g.fill(); } }
  else if (stage === 'rebentos') { branch(g, long); leaf(g, long * 0.74, 15, FRESH[k]!, '#eef9c0'); }
}
/** As folhas já no chão, por baixo da copa: sempre as mesmas, para o desenho não tremer. */
export function drawLitter(g: CanvasRenderingContext2D, stage: Stage, part: number): void {
  const many = Math.round(({ cheia: 0, amarela: 2, vermelha: 12, rala: 20, nua: 14, botões: 5, rebentos: 0 } as const)[stage] * part / PARTS), old = stage === 'nua' || stage === 'botões';
  for (let i = 0; i < many; i++) { const a = i * 2.4, d = 22 + 60 * Math.sqrt((i * 7 % 20 + 0.5) / 20); g.fillStyle = old ? RUST : [GOLD[0]!, RED[0]!, GOLD[1]!, RED[1]!][i % 4]!; g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, 6, 3.2, a * 1.7, 0, 7); g.fill(); }
}
/** Três folhas a cair, à deriva com o vento. `t` são os segundos. Só enquanto a árvore as larga. */
export function drawDrop(g: CanvasRenderingContext2D, stage: Stage, x: number, y: number, size: number, t: number): void {
  if (stage !== 'vermelha' && stage !== 'rala') return;
  for (let i = 0; i < 3; i++) {
    const u = (t / 3.2 + i / 3 + x * 0.013) % 1, a = i * 2.1 + x + y, d = size * (0.15 + 0.4 * u); g.save(); g.globalAlpha *= 1 - u * u;
    g.translate(x + Math.cos(a) * d + size * 0.25 * u, y + Math.sin(a) * d * 0.6 + size * 0.4 * u + Math.sin(u * 12 + i) * 2); g.rotate(a + Math.sin(u * 9 + i)); g.fillStyle = i ? RED[i % 2]! : GOLD[0]!; g.beginPath(); g.ellipse(0, 0, size * 0.05, size * 0.026, 0, 0, 7); g.fill(); g.restore();
  }
}

/** O que se diz de uma árvore onde há inverno. `gene` vai de 0 a 1. */
export function seasons(gene: number, stage: Stage): string {
  const part = gene < 0.05 ? '' : gene < 0.35 ? 'algumas folhas' : gene < 0.65 ? 'metade das folhas' : gene < 0.9 ? 'quase todas as folhas' : 'as folhas todas'; if (!part) return stage === 'cheia' ? '' : 'Não larga as folhas, e o frio vai-lhas queimando.';
  return stage === 'cheia' ? `Quando gela onde está, larga ${part}.` : stage === 'nua' ? `Largou ${part}, e espera que deixe de gelar.` : stage === 'botões' || stage === 'rebentos' ? 'Está a rebentar, e as folhas novas pagam-se com o que lhe sobra da luz.' : `Começou a gelar onde está, e vai largar ${part}.`;
}
