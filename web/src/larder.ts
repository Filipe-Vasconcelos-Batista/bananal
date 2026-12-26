/** A fruta enterrada: como chega, como se desenha, e o que a ficha diz de quem a guarda. */

/** Números por fruto, na ordem em que o servidor os manda. */
export const MOUND = 3;
export interface Mound { x: number; y: number; /** quem o enterrou */ by: number }
export function readMounds(v: readonly number[]): Mound[] {
  const out: Mound[] = []; for (let i = 0; i + MOUND <= v.length; i += MOUND) out.push({ x: v[i]!, y: v[i + 1]!, by: v[i + 2]! }); return out;
}
/** Um montinho de terra remexida, na origem. Os do bicho que se segue são mais claros. */
export function drawMound(g: CanvasRenderingContext2D, m: Mound, mine: boolean): void {
  g.rotate((m.x * 7 + m.y * 3) % 1.2 - 0.6);
  g.fillStyle = '#7d5430'; g.beginPath(); g.ellipse(0, 0.8, 5, 3.6, 0, 0, 7); g.fill();
  g.fillStyle = mine ? '#ffe08a' : '#a97a48'; g.beginPath(); g.ellipse(-0.3, -0.3, 3.9, 2.6, 0, 0, 7); g.fill();
  g.fillStyle = '#5e3d22'; for (const [x, y] of [[-1.6, 0.2], [1.2, -0.7], [0.6, 1]] as const) { g.beginPath(); g.arc(x, y, 0.5, 0, 7); g.fill(); }
}

export interface Keeper { gene: number; /** quantos frutos tem enterrados */ n: number; /** a que distância está o mais próximo */ far: number | null; /** se está a enterrar um */ busy: boolean }
const COUNT = ['', 'um fruto enterrado', 'dois frutos enterrados', 'três frutos enterrados', 'quatro frutos enterrados', 'cinco frutos enterrados', 'seis frutos enterrados', 'sete frutos enterrados', 'oito frutos enterrados', 'nove frutos enterrados', 'dez frutos enterrados'];
/** A partir de quando guarda, e o que tem guardado, em palavras. */
export function keeps(o: Keeper): string {
  if (o.gene < 0.005) return 'Não guarda comida: o que não come, deixa ficar.';
  const from = `Guarda a fruta madura quando tem a energia acima de ${Math.round((1 - 0.5 * o.gene) * 100)}%.`; if (!o.n || o.far === null) return `${from} Agora não tem nada enterrado.`;
  const near = o.far < 60 ? 'mesmo aqui ao pé' : o.far < 300 ? 'aqui perto' : 'longe daqui'; return `${from} Tem ${COUNT[o.n] ?? `${o.n} frutos enterrados`}, ${o.n === 1 ? near : `o mais próximo ${near}`}.`;
}
