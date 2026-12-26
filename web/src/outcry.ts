/** O cheiro a folha roída: o sinal que se vê quando uma árvore o larga, e o que se diz dela e do que o vento traz a um bicho. */

/** Três fios verdes que saem da copa e se desfazem. `t` é o tempo em segundos, ou 0 se nada se deve mexer. */
export function drawCry(g: CanvasRenderingContext2D, x: number, y: number, size: number, t: number): void {
  const long = size * 0.3, base = y - size * 0.34; g.save(); g.lineCap = 'round';
  for (let k = -1; k <= 1; k++) {
    const go = t ? (t * 0.6 + (k + 1) * 0.33) % 1 : 0.4, cx = x + k * size * 0.17, cy = base - go * size * 0.22, sway = size * 0.07; g.globalAlpha = 0.95 * (1 - go);
    for (const [w, c] of [[3.6, 'rgba(16,48,33,.6)'], [1.9, '#d6ff8a']] as const) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + sway, cy - long * 0.25, cx, cy - long * 0.5); g.quadraticCurveTo(cx - sway, cy - long * 0.75, cx, cy - long); g.stroke(); }
  }
  g.restore();
}
/** O cheiro que uma árvore larga quando é roída, em palavras. `gene` vai de 0 a 1. */
export function cries(gene: number): string {
  if (gene < 0.005) return 'Quando lhe roem as folhas não larga cheiro nenhum.';
  return `Quando lhe roem as folhas larga ${gene < 0.2 ? 'um pouco de cheiro' : gene < 0.6 ? 'bastante cheiro' : 'muito cheiro'} (${Math.round(gene * 100)} em 100), e paga-o com alguma da fruta que ia dar. Enquanto não a roem, não paga nada.`;
}
/** A partir de quanto cheiro vale a pena dizê-lo, o mesmo para todos. */
const TELLS = 0.15;
/** O que o vento traz a um bicho, em palavras, ou nada. Onde as árvores roídas cheiram, `torn` toma o lugar da fruta: é o que o nariz dele sente. */
export function brings(nose: { fruit: number; meat: number }, torn?: number | null): string {
  const smells = [torn === undefined || torn === null ? nose.fruit > TELLS && 'fruta madura' : torn > TELLS && 'folha roída', nose.meat > TELLS && 'carne'].filter(Boolean);
  return smells.length ? `O vento traz-lhe cheiro a ${smells.join(' e a ')}.` : '';
}
