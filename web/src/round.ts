/** Os mundos que dão a volta: quem sai pelo lado leste entra pelo oeste. Aqui estão as contas e a maneira de desenhar através da costura. As contas têm de ser as do motor (server/src/engine/round.ts). */

/** A largura do mundo, se ele dá a volta, ou 0. Nesse caso tudo o que aqui está devolve o que recebeu. */
export const globe = { w: 0 };
export const spin = (w: number): void => { globe.w = w; };
/** A diferença entre dois sítios de leste a oeste, pelo caminho mais curto. */
export const gap = (d: number): number => globe.w ? d - Math.round(d / globe.w) * globe.w : d;
/** O mesmo sítio, dentro do mapa. */
export const wrap = (x: number): number => { const w = globe.w; if (!w) return x; const r = x % w, v = r < 0 ? r + w : r; return v < w ? v : 0; };
/** O mesmo sítio, contado do lado em que fica mais perto de `to`. Pode cair fora do mapa. */
export const near = (x: number, to: number): number => globe.w ? to + gap(x - to) : x;
/** A coluna de casas a que corresponde uma que pode estar fora. Sem volta, fica na última. */
export const column = (x: number, tw: number): number => globe.w ? (x % tw + tw) % tw : Math.max(0, Math.min(tw - 1, x));
/** Onde começa e acaba uma procura de colunas: num mundo que dá a volta pode passar da borda, e depois usa-se `column`. */
export const fromColumn = (x: number): number => globe.w ? x : Math.max(0, x);
export const toColumn = (x: number, tw: number): number => globe.w ? x : Math.min(tw - 1, x);
/** A casa que está a tantas colunas e linhas de outra. */
export const beside = (i: number, dx: number, dy: number, tw: number): number => globe.w ? (Math.floor(i / tw) + dy) * tw + column(i % tw + dx, tw) : i + dy * tw + dx;

/** Quanto uma coisa pode sair do sítio onde está, em unidades do mapa: o fumo de um vulcão é o que vai mais longe. */
export const OVER = 300;
/** De quanto se desloca o mundo de cada vez que é preciso desenhá-lo, para encher o que se vê de `a` a `b`: quase sempre só zero. */
export function turnsOf(a: number, b: number): number[] {
  const w = globe.w; if (!w) return [0]; const out: number[] = []; for (let n = Math.floor((a - OVER) / w); n * w < b + OVER; n++) out.push(n * w); return out;
}
/** Desenha uma camada tantas vezes quantas o mundo aparece no ecrã. */
export type Each = (draw: () => void) => void;
export const once: Each = (draw) => draw();

let pad: CanvasRenderingContext2D | null = null;
/** Estica uma imagem com um ponto por casa, ou pouco mais, até à largura do mundo. Se ele dá a volta, as duas pontas misturam-se uma com a outra, para não se ver a costura. */
export function stretch(g: CanvasRenderingContext2D, cv: HTMLCanvasElement, w: number, h: number): void {
  if (!globe.w) { g.drawImage(cv, 0, 0, w, h); return; }
  const n = cv.width, cell = w / n, p = pad ??= document.createElement('canvas').getContext('2d')!;
  if (p.canvas.width !== n + 2 || p.canvas.height !== cv.height) { p.canvas.width = n + 2; p.canvas.height = cv.height; } else p.clearRect(0, 0, n + 2, cv.height);
  p.drawImage(cv, 1, 0); p.drawImage(cv, n - 1, 0, 1, cv.height, 0, 0, 1, cv.height); p.drawImage(cv, 0, 0, 1, cv.height, n + 1, 0, 1, cv.height);
  g.save(); g.beginPath(); g.rect(0, -cell, w, h + 2 * cell); g.clip(); g.drawImage(p.canvas, -cell, 0, w + 2 * cell, h); g.restore();
}
