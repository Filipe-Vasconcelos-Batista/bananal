/** As folhas que se comem: o pescoço de quem lá chega, a copa que se despe, a árvore que cresce, e o que as fichas dizem. */
import { drawMunch } from './grass.ts';

/** Gene a partir do qual o pescoço se vê. */
const LONG = 0.04;
/** Quanto a cabeça se afasta do corpo, em raios. */
export const stretch = (neck: number): number => neck > LONG ? 0.25 + 1.35 * neck : 0;
/** O pescoço e a cabeça, com o bicho virado para a direita. Desenha-se antes dos olhos, que vão na cabeça. */
export function drawNeck(g: CanvasRenderingContext2D, neck: number, r: number, long: number, wag: number, fill: string, dark: string, simple: boolean): void {
  const out = stretch(neck) * r, x0 = r * long * 0.62, head = r * 0.62 + out, sway = Math.sin(wag * 0.5) * r * 0.05; g.save(); g.lineCap = 'round';
  for (const [w, c] of [[0.86, '#10213f'], [0.62, fill]] as const) { g.lineWidth = r * w; g.strokeStyle = c; g.beginPath(); g.moveTo(x0, 0); g.quadraticCurveTo((x0 + head) / 2, sway, head, 0); g.stroke(); }
  // A crina: riscos curtos ao longo do pescoço, tantos quantos couberem.
  if (!simple) { g.lineCap = 'butt'; g.lineWidth = r * 0.1; g.strokeStyle = dark; for (let x = r * long + r * 0.1; x < head - r * 0.35; x += r * 0.28) { g.beginPath(); g.moveTo(x, -r * 0.2); g.lineTo(x, r * 0.2); g.stroke(); } }
  g.restore();
  g.beginPath(); g.ellipse(head, 0, r * 0.62, r * 0.6, 0, 0, 7); g.fillStyle = fill; g.fill(); g.stroke();
}
/** As folhas na boca, que com o pescoço ficam mais à frente. */
export function drawBrowse(g: CanvasRenderingContext2D, neck: number, r: number, wag: number): void { g.save(); g.translate(stretch(neck) * r, 0); drawMunch(g, r, wag); g.restore(); }

/** Quantas das oito folhas da copa ainda estão inteiras, em cinco degraus: ao longe chega para ver quais estão comidas. */
export const STEPS = 4;
export const fronds = (leaves: number): number => Math.max(0, Math.min(STEPS, Math.round(leaves * STEPS)));
/** Tamanho do desenho de uma árvore em relação ao de uma do meio. */
export const grownTo = (tall: number): number => 0.74 + 0.52 * tall;
/** A sombra de uma árvore, que cai mais longe quanto mais alta ela é. */
export function drawTall(g: CanvasRenderingContext2D, x: number, y: number, tall: number, size: number): void {
  const d = size * (0.06 + 0.36 * tall); g.fillStyle = 'rgba(16,33,63,.2)'; g.beginPath(); g.ellipse(x + d * 0.75, y + d, size * 0.36, size * 0.33, 0, 0, 7); g.fill();
}

const pct = (v: number) => `${Math.round(v * 100)}%`;
const height = (tall: number): string => tall < 0.2 ? 'muito baixa' : tall < 0.4 ? 'baixa' : tall <= 0.6 ? 'de altura média' : tall <= 0.8 ? 'alta' : 'muito alta';
const crown = (leaves: number): string => leaves > 0.9 ? 'com a copa cheia' : leaves > 0.6 ? 'com algumas folhas comidas' : leaves > 0.25 ? 'com a copa meio comida' : 'quase sem folhas';
/** Uma árvore, em palavras. */
export function tree(tall: number, leaves: number): string {
  return `Bananeira ${height(tall)} (${Math.round(tall * 100)} em 100), ${crown(leaves)}. ${leaves > 0.9 ? 'As folhas não lhe fazem falta.' : `Por isso dá ${pct(0.2 + 0.8 * leaves)} da fruta que daria com elas.`} ${tall > 0.6 ? 'É alta: dá menos fruta, mas poucos lhe chegam às folhas.' : tall < 0.4 ? 'É baixa: dá mais fruta, mas quase todos os grandes lhe chegam às folhas.' : ''}`.trim();
}
export interface Browser { neck: number; share: number | null; eating: boolean; reach: number[]; upkeep: number; harm: number; here: { tall: number; leaves: number } | null }
/** Até onde chega e do que vive um bicho, em palavras. */
export function reaches({ neck, share, reach, upkeep, harm, here }: Browser): string {
  const [low, middle, high] = reach as [number, number, number];
  return `${neck < 0.02 ? 'Não tem pescoço que se veja.' : `Tem ${neck < 0.3 ? 'algum pescoço' : neck < 0.7 ? 'o pescoço comprido' : 'um pescoço enorme'}: gasta mais ${pct(upkeep)} parado, e cada dentada faz-lhe mais ${pct(harm)} de mal.`} Chega a ${pct(low)} das folhas de uma árvore muito baixa, a ${pct(middle)} numa do meio e a ${pct(high)} numa muito alta. ${share === null ? 'Ainda não comeu nada.' : share < 0.005 ? 'Do que já comeu, quase nada foram folhas.' : `Do que já comeu, ${pct(share)} da energia veio das folhas.`}${here ? ` Está debaixo de uma árvore ${height(here.tall)}, ${crown(here.leaves)}.` : ''}`;
}
