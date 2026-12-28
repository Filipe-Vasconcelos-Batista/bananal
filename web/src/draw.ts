import { parts, VIOLET } from './attacks';
import { drawLegs } from './ashore';
import type { Sheet } from './atlas';
import { drawMane, MANED } from './display';
import { drawEyes, drawShut } from './eyes';
import { drawNeck, stretch } from './leaves';
import type { Look } from './net';
import { figure, paint, type Figure } from './shape';
import { FRUIT } from './taste';
import { youth } from './young';

export const bodyColor = (hue: number, light = 58): string => `hsl(${Math.round(hue * 360)} 72% ${light}%)`;

/** Alimento centrado em (x, y): 1 banana, 2 alga, 3 carne. `ripe` vai de 0 (verde) a 2 (podre), e `red` diz se a banana é vermelha. */
export function drawFood(g: CanvasRenderingContext2D, kind: number, x: number, y: number, ripe = 1, red: 0 | 1 = 0): void {
  if (kind === 1) {
    g.strokeStyle = FRUIT[red][ripe < 0.55 ? 0 : ripe < 1.55 ? 1 : 2]; g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y - 3, 5, 0.35, 2.5); g.stroke();
  } else if (kind === 2) { g.fillStyle = '#0d5a52'; g.beginPath(); g.ellipse(x, y, 1.8, 4.6, 0.5, 0, 7); g.ellipse(x + 3, y, 1.6, 3.8, -0.5, 0, 7); g.fill(); }
  else { g.fillStyle = '#c9403a'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); g.fillStyle = '#ffe9df'; g.beginPath(); g.arc(x - 0.8, y - 0.8, 1.4, 0, 7); g.fill(); }
}

/** Escala de uma só cor, clara para pouco e escura para muito; lê-se bem sobre o verde e o azul do mapa. */
const LOW = [255, 246, 214], HIGH = [140, 8, 48];
export const scaleColor = (v: number): string => `rgb(${LOW.map((a, i) => Math.round(a + (HIGH[i]! - a) * Math.max(0, Math.min(1, v)))).join(' ')})`;
/** Para a temperatura, que tem um meio: azul com frio, claro no ameno, vermelho com calor. */
const COLD = [38, 92, 190], MILD = [250, 243, 226], HOT = [196, 32, 38];
export const heatColor = (v: number): string => { const k = Math.max(-1, Math.min(1, v * 2 - 1)), to = k < 0 ? COLD : HOT; return `rgb(${MILD.map((a, i) => Math.round(a + (to[i]! - a) * Math.abs(k))).join(' ')})`; };

/**
 * Uma asa de cada lado, do tamanho do gene, com três penas e duas cores: a do corpo e uma mais clara. `spread` diz quanto estão abertas;
 * com 0 estão fechadas, pousadas nas costas.
 */
function drawWings(g: CanvasRenderingContext2D, wing: number, r: number, spread: number, light: string, dark: string, simple: boolean, /** quantas vezes o corpo é mais largo do que o de sempre, onde ela se agarra */ k = 1): void {
  g.save(); g.lineJoin = 'round';
  for (const s of [-1, 1]) {
    if (!spread) {
      const long = r * (0.45 + 1.1 * wing), wide = r * (0.17 + 0.16 * wing), x = r * 0.3 - long / 2;
      g.save(); g.translate(x, s * r * 0.42 * k); g.rotate(s * -0.14);
      g.beginPath(); g.moveTo(long / 2, 0); g.quadraticCurveTo(long * 0.3, -wide * 1.5, -long * 0.62, 0); g.quadraticCurveTo(long * 0.3, wide * 1.5, long / 2, 0); g.fillStyle = light; g.fill(); g.stroke();
      g.restore(); continue;
    }
    const out = r * (0.75 + (0.3 + 1.75 * wing) * spread), deep = r * (0.5 + 0.7 * wing), front = r * 0.42, y0 = s * r * 0.5 * k, tipX = front - deep * 0.95, tipY = s * out + y0 - s * r * 0.5, end = front - deep * 1.15;
    g.beginPath(); g.moveTo(front, y0); g.bezierCurveTo(front + r * 0.22, (y0 + tipY) / 2, front - r * 0.05, tipY, tipX, tipY);
    // As penas: três bicos arredondados na borda de trás.
    for (let i = 1; i <= 3; i++) { const u = i / 3, x = tipX + (end - tipX) * u, y = tipY + (y0 - tipY) * u, dy = (y0 - tipY) / 3; g.bezierCurveTo(x - deep * 0.42, y - dy, x - deep * 0.42, y - dy * 0.2, x, y); }
    g.closePath(); g.fillStyle = light; g.fill(); g.stroke();
    if (simple || wing < 0.15) continue;
    // Junto ao corpo, as penas curtas.
    g.beginPath(); g.moveTo(front, y0); g.quadraticCurveTo(front + r * 0.08, y0 + (tipY - y0) * 0.35, front - deep * 0.3, y0 + (tipY - y0) * 0.5); g.quadraticCurveTo(end + deep * 0.3, y0 + (tipY - y0) * 0.4, end + deep * 0.2, y0); g.closePath(); g.fillStyle = dark; g.fill();
  }
  g.restore();
}
/** Gene a partir do qual as asas se veem. */
const WINGED = 0.04;
/** Genes a partir dos quais a carapaça e os dentes se veem. */
const CLAD = 0.05;
/** As pontas das placas, que saem do corpo dos dois lados. Desenham-se antes dele, e é por elas que se reconhece a silhueta. */
function drawSpikes(g: CanvasRenderingContext2D, shell: number, r: number, long: number, wide: number, light: string, at = (x: number) => x, k = (_: number) => 1): void {
  g.fillStyle = light;
  for (const s of [-1, 1]) for (const x of [-0.62, -0.2, 0.22]) {
    const px = r * at(x * long), py = s * r * wide * Math.sqrt(1 - x * x) * 0.9 * k(x * long), out = r * (0.08 + 0.34 * shell), half = r * (0.15 + 0.1 * shell);
    g.beginPath(); g.moveTo(px + half, py); g.lineTo(px - out * 0.45, py + s * out); g.lineTo(px - half, py); g.closePath(); g.fill(); g.stroke();
  }
}
/** As placas das costas: três ao longo da espinha, que crescem até se tocarem, e outras de cada lado quando a carapaça já é grande. */
function drawPlates(g: CanvasRenderingContext2D, shell: number, r: number, long: number, wide: number, light: string, simple: boolean, at = (x: number) => x, k = (_: number) => 1): void {
  g.save(); g.lineJoin = 'round'; g.fillStyle = light; g.lineWidth *= 0.8;
  const plate = (x: number, y: number, a: number) => { g.beginPath(); for (let i = 0; i < 6; i++) { const t = i / 6 * 2 * Math.PI; g.lineTo(at((x + Math.cos(t) * a) * long) * r, (y + Math.sin(t) * a * 1.3) * r * wide * k(x * long)); } g.closePath(); g.fill(); g.stroke(); };
  const side = (shell - 0.3) / 0.7;
  if (side > 0 && !simple) for (const s of [-1, 1]) for (const x of [-0.46, -0.08]) plate(x, s * 0.56, 0.1 + 0.13 * side);
  for (const x of [-0.66, -0.27, 0.12]) plate(x, 0, 0.12 + 0.14 * shell);
  g.restore();
}
/** Dois dentes claros à frente do focinho, um de cada lado, tão compridos como o gene. */
function drawTeeth(g: CanvasRenderingContext2D, teeth: number, r: number, long: number, open: boolean): void {
  const root = r * long * 0.8, tip = r * (long + 0.22 + 0.6 * teeth), thick = r * (0.13 + 0.1 * teeth), at = r * (open ? 0.5 : 0.36);
  g.save(); g.lineJoin = 'round'; g.fillStyle = '#fffdf5';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(root, s * (at + thick)); g.quadraticCurveTo(tip, s * (at + thick * 0.9), tip, s * (at - r * (open ? 0.08 : 0.24))); g.quadraticCurveTo(tip - r * 0.22, s * (at - thick * 0.6), root, s * (at - thick)); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
/** Gene do mergulho a partir do qual se veem as barbatanas. */
const FINNED = 0.06;
/** Parte de um ataque ou de uma resistência a partir da qual se vê. */
const SEEN = 0.08;
/** Quem aperta tem a cauda comprida, em laço, com anéis. Desenha-se antes do corpo. */
function drawCoil(g: CanvasRenderingContext2D, squeeze: number, r: number, long: number, wag: number, light: string): void {
  const x = -r * long * 0.7, n = r * (0.7 + 1.5 * squeeze), sway = Math.sin(wag) * r * 0.12, thick = r * (0.22 + 0.2 * squeeze);
  g.save(); g.lineCap = 'round';
  const loop = () => { g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x - n, -n * 0.85 + sway, x - n * 1.25, n * 0.7 + sway, x - n * 0.45, n * 0.55 + sway); g.stroke(); };
  g.lineWidth = thick + r * 0.24; g.strokeStyle = '#10213f'; loop(); g.lineWidth = thick; g.strokeStyle = light; loop();
  g.setLineDash([r * 0.12, r * 0.34]); g.lineCap = 'butt'; g.strokeStyle = '#10213f'; loop(); g.restore();
}
/** Garras claras de quem agarra, à frente das patas. */
function drawClaws(g: CanvasRenderingContext2D, grip: number, r: number): void {
  g.save(); g.lineJoin = 'round'; g.fillStyle = '#fffdf5'; g.lineWidth *= 0.8; const n = r * (0.25 + 0.45 * grip);
  for (const s of [-1, 1]) for (const [x, y] of [[0.42, 0.98], [0.78, 0.76]] as const) { g.beginPath(); g.moveTo(r * (x - 0.13), s * r * y); g.quadraticCurveTo(r * x + n * 0.5, s * (r * y + n * 0.75), r * x + n, s * r * (y - 0.06)); g.quadraticCurveTo(r * x + n * 0.4, s * (r * y + n * 0.2), r * (x + 0.05), s * r * (y - 0.16)); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
/** Duas presas finas com uma gota roxa na ponta. */
function drawFangs(g: CanvasRenderingContext2D, venom: number, r: number, long: number): void {
  const tip = r * (long + 0.3 + 0.3 * venom), drop = r * (0.12 + 0.17 * venom); g.save(); g.lineCap = 'round';
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(r * long * 0.85, s * r * 0.34); g.lineTo(tip, s * r * 0.3); g.lineWidth = r * 0.26; g.strokeStyle = '#10213f'; g.stroke(); g.lineWidth = r * 0.12; g.strokeStyle = '#fffdf5'; g.stroke();
    g.beginPath(); g.arc(tip + drop * 0.6, s * r * 0.3, drop, 0, 7); g.fillStyle = VIOLET; g.fill(); g.lineWidth = Math.max(0.6, r * 0.08); g.strokeStyle = '#10213f'; g.stroke();
  }
  g.restore();
}
/** As resistências, por cima do corpo: uma borda castanha é pele grossa, dois brilhos são um corpo escorregadio, e a coleira roxa é o antídoto. */
function drawGuards(g: CanvasRenderingContext2D, [skin, slip, antidote]: readonly number[], r: number, long: number, wide: number, /** o corpo que se vestiu, se não for o de sempre */ f: Figure | null = null): void {
  g.save();
  if (skin! > SEEN && f) { g.save(); paint(g, f, r, 'clip'); g.lineWidth = 2 * r * (0.1 + 0.26 * skin!); g.strokeStyle = '#8a5a34'; paint(g, f, r, 'stroke'); g.restore(); }
  else if (skin! > SEEN) { const w = r * (0.1 + 0.26 * skin!); g.lineWidth = w; g.strokeStyle = '#8a5a34'; g.beginPath(); g.ellipse(0, 0, r * long - w * 0.55, r * wide - w * 0.55, 0, 0, 7); g.stroke(); }
  if (antidote! > SEEN) { const w = r * (0.12 + 0.24 * antidote!), y = r * wide * 0.93 * (f ? f.k(0.2) : 1); g.lineCap = 'butt'; for (const [k, c] of [[w + r * 0.14, '#fffdf5'], [w, VIOLET]] as const) { g.lineWidth = k; g.strokeStyle = c; g.beginPath(); g.moveTo(r * 0.2, -y); g.quadraticCurveTo(r * 0.4, 0, r * 0.2, y); g.stroke(); } }
  if (slip! > SEEN) { g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.92)'; const thin = f ? Math.min(1, f.k(-0.3)) : 1; for (const [y0, a, b, k] of [[-0.45, -0.7, 0.05, 1], [-0.14, -0.62, -0.3, 0.7]] as const) { const y = y0 * thin; g.lineWidth = r * (0.08 + 0.16 * slip!) * k; g.beginPath(); g.moveTo(r * a, r * y * 0.8); g.quadraticCurveTo(r * (a + b) / 2, r * (y - 0.14), r * b, r * y); g.stroke(); } }
  g.restore();
}
/** Barbatanas de quem mergulha, uma de cada lado, viradas para trás e tão compridas como o gene. Desenham-se antes do corpo. */
function drawFins(g: CanvasRenderingContext2D, dive: number, r: number, wide: number, light: string, k = 1): void {
  const n = r * (0.55 + 1.15 * dive), y = r * wide * 0.72 * k; g.save(); g.lineJoin = 'round'; g.fillStyle = light;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(r * 0.42, s * y); g.quadraticCurveTo(r * 0.3, s * (y + n * 0.75), -n * 0.75, s * (y + n)); g.quadraticCurveTo(-n * 0.3, s * (y + n * 0.35), -r * 0.28, s * y); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
/** Gene de escavar a partir do qual se veem as garras. */
const SPADED = 0.06;
/** As mãos de quem escava: uma pá de cada lado do focinho, virada para fora, com três unhas claras. Desenham-se antes do corpo, por cima das patas de sempre. */
function drawSpades(g: CanvasRenderingContext2D, dig: number, r: number, wide: number, dark: string): void {
  const n = r * (0.24 + 0.24 * dig), nail = r * (0.12 + 0.42 * dig); g.save(); g.lineJoin = 'round'; g.lineWidth *= 0.8;
  for (const s of [-1, 1]) {
    g.save(); g.translate(r * 0.5, s * r * wide * 0.88); g.rotate(s * 0.75);
    g.fillStyle = '#fffdf5'; for (const y of [-0.62, 0, 0.62]) { g.beginPath(); g.moveTo(n * 0.5, (y - 0.3) * n); g.lineTo(n + nail, y * n * 1.25); g.lineTo(n * 0.5, (y + 0.3) * n); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = dark; g.beginPath(); g.ellipse(0, 0, n * 1.15, n, 0, 0, 7); g.fill(); g.stroke(); g.restore();
  }
  g.restore();
}
/** Sombra no chão de quem está no ar, afastada do corpo tanto quanto ele está alto. */
export function drawShadow(g: CanvasRenderingContext2D, x: number, y: number, a: number, r: number, wing: number): void {
  g.save(); g.translate(x + r * 0.9, y + r * 1.5); g.rotate(a); g.fillStyle = 'rgba(16,33,63,.28)';
  g.beginPath(); g.ellipse(0, 0, r * 1.15, r * 0.7, 0, 0, 7); g.ellipse(-r * 0.15, 0, r * 0.42, r * (0.8 + 1.7 * wing), 0, 0, 7); g.fill(); g.restore();
}
/** Banana presa na copa: mais pequena e com contorno, para não se confundir com a que já caiu. */
export function drawHanging(g: CanvasRenderingContext2D, x: number, y: number, size = 1): void {
  g.lineCap = 'round';
  for (const [w, c] of [[4.6, '#10213f'], [2.6, '#d3e84f']] as const) { g.strokeStyle = c; g.lineWidth = w * size; g.beginPath(); g.arc(x, y - 2.5 * size, 4 * size, 0.35, 2.5); g.stroke(); }
}

/** O corpo de uma cria ao lado da cabeça, e a cabeça e os olhos ao lado dos de um adulto. Já nasce com quase toda a cabeça que há de ter, e o corpo cresce mais do que ela. */
const TRUNK = 0.26, HEAD = 0.72, WIDE_EYES = 0.75;
/** Desenha um bicho virado para a direita, com raio r, na origem. A forma conta o que ele é. */
export function drawCritter(g: CanvasRenderingContext2D, c: Look, r: number, wag = 0, biting = false, simple = false, tint?: string, /** quanto abre as asas, se as tiver: 0 fechadas, 1 abertas */ spread = 1): void {
  const small = youth(c.stage); if (small) { g.save(); g.translate(-r * 0.3 * small, 0); g.scale(1 - TRUNK * small, 1 - TRUNK * small); }
  const fill = tint ?? bodyColor(c.hue), dark = tint ? '#10213f' : bodyColor(c.hue, 30), long = 1.12 + c.aqua * 0.35, wide = 0.92 - c.aqua * 0.2;
  g.lineWidth = Math.max(0.8, r * 0.13); g.strokeStyle = '#10213f'; g.fillStyle = dark;
  // Onde a forma se herda, o corpo é um contorno só, e as peças agarram-se a ele nos sítios de sempre.
  const f = figure(c.shape, c.aqua), at = f?.at ?? ((x: number) => x), k = f?.k ?? (() => 1), snout = f ? at(long) - long : 0;
  const wing = c.wings ?? 0, lid = tint ?? bodyColor(c.hue, 78);
  if (wing > WINGED && spread > 0) { drawWings(g, wing, r, spread, lid, dark, simple, k(0.1)); g.fillStyle = dark; }
  if ((c.dive ?? 0) > FINNED) { drawFins(g, c.dive!, r, wide, lid, k(0)); g.fillStyle = dark; }
  if ((c.mane ?? 0) > MANED) { if (f) { g.save(); g.scale(at(1), Math.max(0.75, k(0))); } drawMane(g, c.mane!, c.shown ?? 0, r, lid, dark, simple); if (f) g.restore(); g.fillStyle = dark; }
  const shell = c.shell ?? 0, teeth = c.teeth ?? 0;
  if (shell > CLAD) { drawSpikes(g, shell, r, long, wide, lid, at, k); g.fillStyle = dark; }
  const kit = c.kit && parts(c.kit), bites = c.diet > 0.4;
  if (kit && kit.mouth[1] > SEEN) { drawCoil(g, kit.mouth[1], r, f ? -at(-long) : long, wag, lid); g.fillStyle = dark; }
  if (kit && bites && kit.mouth[0] > SEEN) { drawClaws(g, kit.mouth[0], r); g.fillStyle = dark; }
  // Cauda: leque nos nadadores, ponta nos terrestres
  // Quem tem cauda no contorno vai perdendo esta, que era só um desenho.
  const stub = f ? Math.max(0, 1 - 3 * f.tail) : 1, back = f ? at(-0.7) + 0.7 : 0;
  if (stub) {
  g.save(); if (f) { g.translate(r * back, 0); g.scale(1, Math.min(1, k(-0.7)) * stub); }
  g.beginPath();
  g.moveTo(-r * long * 0.75, 0);
  const t = Math.sin(wag) * r * 0.45, tail = r * (0.7 + (1.05 + c.aqua * 0.35) * stub);
  if (c.aqua > 0.5) { g.lineTo(-tail, t - r * 0.62); g.lineTo(-tail * 0.88, t); g.lineTo(-tail, t + r * 0.62); }
  else { g.lineTo(-r * 0.7, -r * 0.35); g.lineTo(-tail, t); g.lineTo(-r * 0.7, r * 0.35); }
  g.closePath(); g.fill(); g.restore();
  }
  if (c.legs !== undefined) { if (!simple) drawLegs(g, c.legs, r, wide, wag, dark, at, k); }
  else if (!simple && c.aqua <= 0.5) {
    // Patas
    for (const s of [-1, 1]) for (const p of [-0.42, 0.38]) {
      g.beginPath(); g.ellipse(r * at(p) + Math.sin(wag * 1.4 + p * 4 + s) * r * 0.16, s * r * 0.86 * k(p), r * 0.24, r * 0.17, 0, 0, 7); g.fill();
    }
  }
  // Onde há pescoço, o focinho, os dentes e os olhos vão na ponta dele.
  const neck = (stretch(c.neck ?? 0) + snout) * r, ahead = (draw: () => void) => { if (!neck) { draw(); return; } g.save(); g.translate(neck, 0); draw(); g.restore(); };
  if ((c.dig ?? 0) > SPADED) { drawSpades(g, c.dig!, r, wide * k(0.5), dark); g.fillStyle = dark; }
  // Focinho dos carnívoros
  const slim = Math.min(1, k(0.6));
  ahead(() => {
    if (f) g.scale(1, slim);
    if (c.diet > 0.4) {
      g.beginPath(); g.moveTo(r * 0.6, -r * 0.55); g.lineTo(r * (long + 0.42), biting ? -r * 0.24 : 0); g.lineTo(r * 0.9, 0); g.lineTo(r * (long + 0.42), biting ? r * 0.24 : 0); g.lineTo(r * 0.6, r * 0.55); g.closePath(); g.fill();
    }
    if (kit && kit.mouth[2] > SEEN) drawFangs(g, kit.mouth[2], r, long + (bites ? 0.2 : 0));
    if (teeth > CLAD) drawTeeth(g, teeth, r, long, biting); if (f) g.scale(1, 1 / slim);
  });
  g.fillStyle = fill; if (f) paint(g, f, r, 'fill', simple); else { g.beginPath(); g.ellipse(0, 0, r * long, r * wide, 0, 0, 7); g.fill(); }
  if (!simple && !tint) {
    g.save(); if (!f) g.clip(); g.fillStyle = dark; g.globalAlpha = 0.55;
    if (c.pattern > 0.66) for (let i = -2; i <= 0; i++) { if (!f) { g.fillRect(i * r * 0.46, -r, r * 0.2, r * 2); continue; } const x = i * 0.46 + 0.1, h = r * wide * Math.sqrt(1 - (x / long) ** 2) * k(x); g.fillRect(r * (at(x) - 0.1), -h, r * 0.2, h * 2); }
    else if (c.pattern > 0.33) for (const [x, y] of [[-0.6, -0.35], [-0.2, 0.32], [-0.75, 0.3], [0.05, -0.42]] as const) { g.beginPath(); g.arc(at(x) * r, y * r * k(x), r * 0.17, 0, 7); g.fill(); }
    g.restore();
  }
  if (f) paint(g, f, r, 'stroke', simple); else { g.beginPath(); g.ellipse(0, 0, r * long, r * wide, 0, 0, 7); g.stroke(); }
  if (kit) drawGuards(g, kit.body, r, long, wide, f);
  if (shell > CLAD) drawPlates(g, shell, r, long, wide, lid, simple, at, k);
  if (wing > WINGED && !spread) drawWings(g, wing, r, 0, lid, dark, simple, k(0));
  if (stretch(c.neck ?? 0)) { g.save(); g.translate(snout * r, 0); drawNeck(g, c.neck!, r, long, wag, fill, dark, simple); g.restore(); }
  const eyes = f && !stretch(c.neck ?? 0) ? Math.max(0.62, Math.min(1.35, k(0.58))) : 1;
  if (!small) { ahead(() => c.asleep ? drawShut(g, r, dark, eyes) : drawEyes(g, c.night ?? 0, r, eyes)); return; }
  // A cabeça redonda de uma cria, por cima do corpo, com os olhos grandes e bem afastados. Desenha-se ao tamanho verdadeiro, e não ao do corpo encolhido.
  const shrunk = 1 - TRUNK * small, wideEye = 1 + WIDE_EYES * small, size = r * HEAD / shrunk, x = r * 0.62;
  ahead(() => {
    g.fillStyle = fill; g.strokeStyle = '#10213f'; g.lineWidth = Math.max(0.8, r * 0.13) / shrunk; g.beginPath(); g.arc(x, 0, size, 0, 7); g.fill(); g.stroke();
    g.translate(x + size * 0.36 - r * 0.58 * wideEye, 0); const e = r * wideEye, apart = size * 0.52 / (e * 0.4);
    if (c.asleep) drawShut(g, e, dark, apart); else drawEyes(g, c.night ?? 0, e, apart);
  }); g.restore();
}

/** Duas baforadas a sair do focinho de quem está esfalfado. `t` vai de 0 a 1 e recomeça. */
export function drawPant(g: CanvasRenderingContext2D, x: number, y: number, a: number, r: number, t: number): void {
  g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = Math.max(0.7, r * 0.1); g.strokeStyle = `rgba(16,33,63,${0.75 * (1 - t)})`; g.fillStyle = `rgba(255,253,245,${0.95 * (1 - t * t)})`;
  for (const s of [-1, 1]) { g.beginPath(); g.arc(r * (1.5 + t * 0.55), s * r * (0.26 + t * 0.3), r * (0.14 + t * 0.2), 0, 7); g.fill(); g.stroke(); }
  g.restore();
}
/** As árvores e os bichos por cima da terra, com `k` pontos por casa e bichos de raio `r`. Com uma espécie escolhida, as outras ficam apagadas. */
export function paintBeings(g: CanvasRenderingContext2D, s: Pick<Sheet, 'tw' | 'trees' | 'who'>, k: number, r: number, chosen = 0): void {
  const xy = (t: number) => [(t % s.tw + 0.5) * k, (Math.floor(t / s.tw) + 0.5) * k] as const, z = r / 3.4;
  g.fillStyle = 'rgba(28,84,48,.75)'; for (const t of s.trees) { const [x, y] = xy(t); g.beginPath(); g.moveTo(x, y - 4 * z); g.lineTo(x + 3.2 * z, y + 2.5 * z); g.lineTo(x - 3.2 * z, y + 2.5 * z); g.fill(); }
  g.lineWidth = z; g.strokeStyle = 'rgba(20,26,66,.85)';
  s.who.forEach(([t, hue, , id], i) => { const [x, y] = xy(t), far = chosen && chosen !== id, a = i * 2.4; g.globalAlpha = far ? 0.25 : 1; g.fillStyle = bodyColor(hue / 255); g.beginPath(); g.arc(x + Math.cos(a) * 1.6 * z, y + Math.sin(a) * 1.6 * z, r, 0, 7); g.fill(); if (!far) g.stroke(); }); g.globalAlpha = 1;
}
/** Um ovo, no chão ou no fundo do mar. */
export function drawEgg(g: CanvasRenderingContext2D, x: number, y: number): void {
  g.fillStyle = '#fff3d6'; g.strokeStyle = '#10213f'; g.lineWidth = 0.9; g.beginPath(); g.ellipse(x, y, 3.6, 4.8, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#b98a4e'; g.beginPath(); for (const [dx, dy] of [[-1.3, -1.4], [1.2, 0.2], [-0.4, 2.1]] as const) { g.moveTo(x + dx + 0.7, y + dy); g.arc(x + dx, y + dy, 0.7, 0, 7); } g.fill();
}
