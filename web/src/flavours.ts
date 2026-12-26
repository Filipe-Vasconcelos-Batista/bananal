/** Os sabores da fruta e os paladares: a marca que se vê no mapa, e o que se diz de uma árvore e de um bicho. */

/** Um nome por cada oitavo do círculo, os mesmos do motor (server/src/engine/flavours.ts). O primeiro está à volta do zero. */
export const FLAVOURS = ['doce', 'ácido', 'salgado', 'picante', 'amargo', 'fumado', 'resinoso', 'floral'] as const;
export const flavourName = (v: number): string => FLAVOURS[Math.floor(v * 8 + 0.5) % 8]!;
/** A cor de um sabor. Sabores vizinhos têm cores vizinhas, e o círculo fecha. */
export const flavourColor = (v: number): string => `hsl(${Math.round(v * 360) % 360} 88% 56%)`;
/** Uma gota da cor do sabor no meio dos cachos, com contorno, para se ver em cima de qualquer copa. */
export function drawFlavour(g: CanvasRenderingContext2D, flavour: number, x: number, y: number, size: number): void {
  const r = Math.max(5, size * 0.12); g.save(); g.translate(x, y); g.beginPath(); g.moveTo(0, -r * 1.7); g.quadraticCurveTo(r * 1.1, -r * 0.5, r, r * 0.2); g.arc(0, r * 0.2, r, 0, Math.PI); g.quadraticCurveTo(-r * 1.1, -r * 0.5, 0, -r * 1.7); g.closePath();
  g.fillStyle = flavourColor(flavour); g.fill(); g.lineWidth = 3.6; g.strokeStyle = '#fffdf5'; g.stroke(); g.lineWidth = 1.6; g.strokeStyle = '#4a1f3d'; g.stroke(); g.restore();
}
/** O que se diz de uma árvore. */
export const tasting = (flavour: number): string => `A fruta desta bananeira tem sabor ${flavourName(flavour)}: rende mais a quem tiver o paladar virado para ele.`;
/** O paladar, o nome dele, e quantas das árvores vivas lhe dão mais do que o normal. */
export interface Palate { palate: number; name: string; good: number; trees: number }
export const fancies = ({ name, good, trees }: Palate): string => `Paladar para o ${name}. ${!trees ? 'Agora não há árvores na ilha.' : !good ? `Nenhuma das ${trees} árvores da ilha dá fruta que lhe renda bem.` : `A fruta de ${good === trees ? 'todas as' : `${good} das`} ${trees} árvores da ilha rende-lhe mais do que o normal${good === trees ? '.' : ', e a das outras menos.'}`}`;
