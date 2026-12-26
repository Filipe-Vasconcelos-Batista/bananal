/** As plantas que ainda não têm tronco, nas ilhas em que todas descendem de uma primeira: folhas miúdas rentes ao chão, em vez de uma copa de bananeira. */

/** Altura a partir da qual se desenha uma árvore. */
export const CREEPS = 0.3;
export const creeping = (tall: number | null, pioneer: boolean | undefined): tall is number => !!pioneer && tall !== null && tall < CREEPS;
/** O tamanho do desenho: um palmo de chão ao princípio, e perto de uma copa pequena quando está a deixar de ser rasteira. */
export const patch = (tall: number, wide: number): number => (30 + 50 * tall) * (0.8 + 0.2 * wide);
/** Uma planta rasteira: folhas recortadas a sair do meio, umas por cima das outras. `left` diz quantas ainda não foram comidas. */
export function paintHerb([dark, mid, light]: readonly [string, string, string], left: number): HTMLCanvasElement {
  const cv = document.createElement('canvas'), n = 4 + 2 * left; cv.width = cv.height = 96; const g = cv.getContext('2d')!; g.translate(48, 48); g.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    // O ângulo de ouro reparte as folhas sem deixar riscas; as de cima são mais curtas.
    g.save(); g.rotate(k * 2.4); const long = 42 - 20 * k / n;
    for (const [w, c] of [[6.5, dark], [4, k > n / 2 ? light : mid]] as const) {
      g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let d = 9; d < long; d += 7) { const out = 10 * (1 - d / (long + 8)); g.moveTo(d, 0); g.lineTo(d + 4, out); g.moveTo(d, 0); g.lineTo(d + 4, -out); } g.stroke();
      g.lineWidth = w * 0.7; g.beginPath(); g.moveTo(0, 0); g.lineTo(long, 0); g.stroke();
    }
    g.restore();
  }
  return cv;
}
/** O que se diz de uma, em palavras. */
export const herbText = (tall: number, light: number, leaves: number, fruit: number): string => `Planta rasteira, sem tronco (${Math.round(tall * 100)} em 100 de altura). ${light > 0.97 ? 'Nada lhe tapa o sol.' : `Chega-lhe ${Math.round(light * 100)}% da luz: o resto tapam-no as vizinhas.`} ${fruit > 0.05 ? 'Já dá alguma fruta.' : 'Não dá fruta: só larga sementes ao vento.'}${leaves <= 0.9 ? ' Andam a comer-lhe as folhas.' : ''}`;
