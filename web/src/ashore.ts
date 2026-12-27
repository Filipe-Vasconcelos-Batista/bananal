/** Onde a vida começa no mar: as patas e o que um bicho faz com elas. */
/** Patas a partir das quais se veem no desenho. */
export const TOED = 0.03;
/** O que se conta das patas de um bicho: o gene, a parte do que comeu na vida que veio das árvores, e a parte do passo que lhe fica em terra e na água por causa delas. */
export interface Walker { legs: number; share: number | null; wet: boolean; eating: boolean; pace: [land: number, water: number] }
export function walks(o: Walker): string {
  const pct = (v: number) => `${Math.round(v * 100)}%`, land = pct(o.pace[0]), lost = 1 - o.pace[1];
  const legs = o.legs < TOED ? `Não tem patas: em terra anda de rastos, a ${land} do passo de quem as tem inteiras, e cansa-se mais.`
    : o.legs < 0.35 ? `Tem uns cotos a fazer de patas. Em terra anda a ${land} do passo de quem as tem inteiras.`
    : `Tem ${o.legs < 0.7 ? 'patas curtas' : 'boas patas'}. Em terra anda a ${land} do passo de quem as tem inteiras${lost >= 0.05 ? `, e na água perdem-lhe ${pct(lost)} da velocidade` : ''}.`;
  return `${legs} ${o.share === null ? 'Ainda não comeu nada.' : o.share < 0.005 ? 'Do que já comeu, quase nada veio das árvores.' : `Do que já comeu, ${pct(o.share)} da energia veio das árvores.`}`;
}
/** Patas do tamanho do gene, duas de cada lado, que se mexem ao andar. Pouco mais do que barbatanas quando são pequenas. Desenham-se antes do corpo. */
export function drawLegs(g: CanvasRenderingContext2D, legs: number, r: number, wide: number, wag: number, dark: string, at = (x: number) => x, k = (_: number) => 1): void {
  if (legs < TOED) return; const out = r * (0.16 + 0.34 * legs), thick = r * (0.13 + 0.09 * legs); g.fillStyle = dark;
  for (const s of [-1, 1]) for (const p of [-0.42, 0.4]) { g.save(); g.translate(r * at(p), s * r * wide * 0.86 * k(p)); g.rotate(s * (0.5 - 0.4 * legs) * -1 + Math.sin(wag * 1.4 + p * 4 + s) * 0.35); g.beginPath(); g.ellipse(0, s * out * 0.55, thick, out, 0, 0, 7); g.fill(); g.restore(); }
}
