/**
 * Os escaravelhos do estrume. Só há onde há enxames e estrume (ver insects.ts e dung.ts). Um enxame pode herdar jeito para o que cai dos bichos. O que ganha aí perde na mesma medida
 * nas flores e nos restos: ninguém faz bem as duas coisas. Começa a zero em todos os enxames que há, e nos que o vento traz.
 *
 * Comem o que a barriga de quem pastou não aproveitou, que é pouco. O alimento do chão não é deles nem o gastam: rolam metade para casa e o resto fica onde caiu. À volta do ninho a terra
 * fica mais rica, e de onde tiram fica mais pobre. E onde passam há menos estrume fresco, por isso há menos carraças.
 */
import { APPETITE, type Swarm } from './insects.ts';
import { MINERAL, MOST, type Dung } from './dung.ts';
import { column } from './round.ts';
/** A parte da energia de uma planta que ainda vai no estrume. */
export const LEFT = 0.1;
/** A parte do alimento do chão que levam para o ninho, com a bola. */
export const ROLLS = 0.5;
/** Até onde vão, em casas. */
export const ROAM = 4;
/** O que muda de uma geração para a outra. */
export const STEP = 0.08;
/** É notícia quando há pelo menos estes enxames a viver sobretudo disto. */
export const TRADE = 0.5, GUILD = 5;
export interface Beetles { told: boolean; /** quanto se comeu, em energia, e quanto alimento do chão se levou, desde o começo */ ate: number; rolled: number }
export const noBeetles = (): Beetles => ({ told: false, ate: 0, rolled: 0 });
/** Come o estrume fresco à volta do ninho, da casa mais perto para a mais longe, e devolve a energia que ganhou. `tw` e `th` são as casas do mapa, `tile` o tamanho de uma. */
export function graze(b: Beetles, d: Dung, s: Swarm, tw: number, th: number, tile: number): number {
  let left = APPETITE * (s.roll ?? 0) * (1 - (s.web ?? 0)) * s.size; if (left < 0.005) return 0; const x0 = Math.floor(s.x / tile), y0 = Math.floor(s.y / tile), home = y0 * tw + x0; let got = 0;
  for (const [dx, dy] of NEAR) {
    const x = column(x0 + dx), y = y0 + dy; if (x < 0 || y < 0 || x >= tw || y >= th) continue; const i = y * tw + x, n = Math.min(d.fresh[i]!, left * MINERAL / LEFT); if (n <= 0) continue;
    d.fresh[i]! -= n; const e = n / MINERAL * LEFT; got += e; left -= e; if (i !== home) { const m = Math.max(0, Math.min(n * ROLLS, d.chem[i]!, MOST - d.chem[home]!)); d.chem[i]! -= m; d.chem[home]! += m; b.rolled += m; } if (left <= 1e-9) break;
  }
  b.ate += got; return got;
}
const NEAR = Array.from({ length: (2 * ROAM + 1) ** 2 }, (_, k) => [k % (2 * ROAM + 1) - ROAM, Math.floor(k / (2 * ROAM + 1)) - ROAM] as const).filter(([x, y]) => x * x + y * y <= ROAM * ROAM).sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2);
