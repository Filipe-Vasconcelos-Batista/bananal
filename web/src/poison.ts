/** A fruta venenosa: a marca que se vê na árvore, e o que se diz dela e do que um bicho leva no corpo. As contas estão em server/src/engine/poison.ts. */
import { opinion } from './taste.ts';

/** Quantas pintas leva a fruta: nenhuma se quase não tem veneno, até três. */
export const spots = (gene: number): number => gene < 0.05 ? 0 : gene < 0.35 ? 1 : gene < 0.7 ? 2 : 3;
/** Pintas escuras debaixo dos cachos, com contorno claro, para se verem em cima de qualquer copa. */
export function drawPoison(g: CanvasRenderingContext2D, gene: number, x: number, y: number, size: number): void {
  const n = spots(gene), r = Math.max(2.6, size * 0.045); g.save();
  for (let k = 0; k < n; k++) { g.beginPath(); g.arc(x + (k - (n - 1) / 2) * r * 2.9, y + size * 0.23, r, 0, 7); g.fillStyle = '#35104a'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#f4e6ff'; g.stroke(); }
  g.restore();
}
/** O que se diz de uma árvore. `gene` vai de 0 a 1. */
export function brews(gene: number): string {
  if (gene < 0.005) return 'A fruta não tem veneno.';
  return `A fruta tem ${gene < 0.2 ? 'um pouco de veneno' : gene < 0.6 ? 'bastante veneno' : 'muito veneno'} (${Math.round(gene * 100)} em 100), e a árvore paga-o com alguma da que ia dar.`;
}
/** O fígado, o que custa a mais, o veneno que tem no corpo, a saúde que lhe tira num dia, a parte que veio de outros corpos, e o que pensa de cada cor de fruta. */
export interface Dose { liver: number; keep: number; load: number; day: number; flesh: number; views: number[] }
export function carriesPoison(d: Dose): string {
  const out = d.load < 0.01 ? 'Não tem veneno no corpo.' : `Tem veneno no corpo${d.flesh > 0.5 ? ', e a maior parte veio de bichos que comeu' : ''}. ${d.day < 0.02 ? 'Quase não lhe faz mal.' : `Se não se desfizesse, tirava-lhe ${d.day >= 1 ? 'toda a saúde' : `${Math.round(d.day * 100)}% da saúde`} num dia.`}`;
  return `${out} ${d.liver < 0.01 ? 'Não nasceu com nada que o proteja da fruta venenosa.' : `O fígado protege-o em parte, e por isso gasta mais ${Math.max(1, Math.round(d.keep * 100))}%.`}`;
}
/** Só as cores de que já tem alguma opinião, da mais forte para a mais fraca. */
export function reckons(views: readonly number[]): string {
  const known = views.map((v, i) => [v, i] as const).filter(([v]) => Math.abs(v) >= 0.1).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  return known.length ? `${known.map(([v, i], k) => `${k ? 'da' : 'Da'} fruta das árvores de tom ${TONES[i]}, ${opinion(v)}`).join('; ')}. Se não voltar a provar, vai esquecendo.` : 'Ainda não tem opinião sobre a fruta de nenhuma cor.';
}
/** Os nomes das seis cores, no singular. */
export const TONES = ['vermelho', 'amarelo', 'verde', 'turquesa', 'azul', 'rosa'] as const;
