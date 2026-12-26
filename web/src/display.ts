/** As jubas: como se veem no mapa e nos retratos, e o que a ficha diz de quem as tem. */
/** Quanto maior parece quem tem a juba toda e a eriça por completo. Tem de ser o mesmo do motor (server/src/engine/display.ts). */
export const SWELL = 0.6;
/** Gene a partir do qual a juba se vê. */
export const MANED = 0.04;
/** Até onde chegam as pontas, em raios: deitada vê-se pouco, e eriçada passa a medida do que os outros julgam ver. */
export const tips = (mane: number, shown: number): number => 1.12 + 0.2 * mane + (SWELL * 1.15 - 0.2) * mane * Math.max(0, Math.min(1, shown));
/** Duas filas de tufos à volta do pescoço e do dorso, com o bicho virado para a direita. Desenha-se antes do corpo. */
export function drawMane(g: CanvasRenderingContext2D, mane: number, shown: number, r: number, light: string, dark: string, simple: boolean): void {
  const up = Math.max(0, Math.min(1, shown)), far = tips(mane, up) * r, reach = 2.5; g.save(); g.lineJoin = 'round';
  // Deitados, os tufos apontam para trás; eriçados, para fora.
  const lean = 0.34 * (1 - up);
  g.lineWidth *= 0.6;
  for (const [k, n, fill] of simple ? [[1, 10, dark]] as const : [[1, 12, dark], [0.84, 11, light]] as const) {
    const step = 2 * reach / n, base = r * 0.8; g.beginPath(); g.moveTo(0, 0);
    for (let i = 0; i < n; i++) {
      const a = -reach + (i + 0.5) * step, tip = a + Math.sign(a) * lean, end = far * k * (i % 2 ? 0.92 : 1), mid = (base + end) / 2;
      g.lineTo(Math.cos(a - step / 2) * base, Math.sin(a - step / 2) * base); g.quadraticCurveTo(Math.cos(a - step * 0.42) * mid, Math.sin(a - step * 0.42) * mid, Math.cos(tip) * end, Math.sin(tip) * end); g.quadraticCurveTo(Math.cos(a + step * 0.42) * mid, Math.sin(a + step * 0.42) * mid, Math.cos(a + step / 2) * base, Math.sin(a + step / 2) * base);
    }
    g.closePath(); g.fillStyle = fill; g.fill(); g.stroke();
  }
  g.restore();
}

/** O gene; quanto cresce à vista agora e com a juba toda eriçada; e o que gasta a mais por a ter, em partes de um. */
export interface Ruff { mane: number; now: number; most: number; upkeep: number }
const pct = (v: number) => `${Math.round(v * 100)}%`;
export function shows({ mane, now, most, upkeep }: Ruff): string {
  if (mane < MANED) return 'Não tem juba que se veja: os outros veem-lhe o tamanho verdadeiro.';
  const cost = upkeep >= 0.005 ? ` Só por a ter gasta mais ${pct(upkeep)}.` : '';
  return now >= 0.02 ? `Tem a juba eriçada: a quem o vê parece ${pct(now)} maior do que é. A morder vale o mesmo.${cost}` : `Tem juba. Se a eriçar toda parece ${pct(most)} maior do que é.${cost}`;
}
