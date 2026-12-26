/** Os olhos de noite: a pupila que cresce com o gene, o brilho dela no escuro e o que a ficha diz. */
/** Gene a partir do qual se vê. */
const OWL = 0.05;
const INK = '#10213f', AMBER = [255, 206, 46] as const;

/** Os dois olhos, com o bicho virado para a direita. Com o gene, a pupila cresce até quase encher o olho e o branco passa a âmbar. */
/** Quem dorme tem as pálpebras fechadas. */
export function drawShut(g: CanvasRenderingContext2D, r: number, lid: string, /** quanto se afastam um do outro */ apart = 1): void {
  g.lineCap = 'round'; for (const s of [-1, 1]) { g.fillStyle = lid; g.beginPath(); g.arc(r * 0.58, s * r * 0.4 * apart, r * 0.27, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = r * 0.09; g.beginPath(); g.arc(r * 0.5, s * r * 0.4 * apart, r * 0.24, -1, 1); g.stroke(); }
}
/** Dois zês a subir. `t` vai de 0 a 1 e recomeça. O mapa já está rodado com o bicho: aqui escrevem-se direitos. */
export function drawZ(g: CanvasRenderingContext2D, x: number, y: number, r: number, t: number): void {
  g.lineJoin = g.lineCap = 'round'; for (const k of [0, 0.5]) { const p = (t + k) % 1, z = r * (0.22 + 0.24 * p), a = x + r * (0.7 + p * 0.7), b = y - r * (0.7 + p * 1.5); g.globalAlpha = Math.sin(p * Math.PI);
    for (const [w, c] of [[0.34, INK], [0.14, '#fffdf5']] as const) { g.lineWidth = r * w; g.strokeStyle = c; g.beginPath(); g.moveTo(a - z, b - z); g.lineTo(a + z, b - z); g.lineTo(a - z, b + z); g.lineTo(a + z, b + z); g.stroke(); } } g.globalAlpha = 1;
}
export function drawEyes(g: CanvasRenderingContext2D, night: number, r: number, apart = 1): void {
  const n = night > OWL ? night : 0, iris = n ? `rgb(${AMBER.map((v) => Math.round(255 + (v - 255) * Math.min(1, 0.35 + n)))})` : '#fff', big = r * (0.27 + 0.13 * n), pupil = r * (0.14 + 0.12 * n);
  for (const s of [-1, 1]) {
    g.fillStyle = iris; g.beginPath(); g.arc(r * 0.58, s * r * 0.4 * apart, big, 0, 7); g.fill(); if (n) { g.lineWidth = r * 0.07; g.strokeStyle = INK; g.stroke(); }
    g.fillStyle = INK; g.beginPath(); g.arc(r * (0.68 - 0.06 * n), s * r * 0.4 * apart, pupil, 0, 7); g.fill();
    if (n > 0.2) { g.fillStyle = '#fff'; g.beginPath(); g.arc(r * (0.68 - 0.06 * n) + pupil * 0.35, s * r * 0.4 * apart - pupil * 0.35, pupil * 0.28, 0, 7); g.fill(); }
  }
}
/** No escuro, os olhos dele refletem a luz, como os de um gato. Desenha-se por cima da noite. `z` são píxeis por unidade: ao longe os dois juntam-se num ponto. */
export function drawGleam(g: CanvasRenderingContext2D, x: number, y: number, a: number, r: number, night: number, dark: number, z: number, /** quanto o focinho está mais à frente do que no corpo de sempre */ ahead = 0): void {
  if (night <= OWL || dark < 0.3) return; const cos = Math.cos(a), sin = Math.sin(a), k = Math.min(1, 0.45 + night * 0.7) * (dark - 0.3) / 0.7, two = r * z > 5;
  for (const s of two ? [-1, 1] : [0]) {
    const px = x + cos * r * (0.62 + ahead) - sin * s * r * 0.4, py = y + sin * r * (0.62 + ahead) + cos * s * r * 0.4, q = Math.max(r * (0.18 + 0.12 * night), 1.1 / z);
    for (const [size, alpha, colour] of [[2, 0.28, '#e8ff7a'], [1, 0.95, '#f4ffb0']] as const) { g.globalAlpha = k * alpha; g.fillStyle = colour; g.beginPath(); g.arc(px, py, q * size, 0, 7); g.fill(); }
    if (two) { g.globalAlpha = k; g.fillStyle = INK; g.beginPath(); g.arc(px, py, q * 0.4, 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
}

/** Com o gene, que parte da sua vista tem ao meio-dia, à meia-noite e agora, e que parte do que comeu e andou foi de noite. */
export interface Eyes { gene: number; noon: number; midnight: number; now: number; ate: number | null; went: number | null; saved: number }
/** A que horas vê e a que horas vive, em palavras. */
export function sees({ gene, noon, midnight, ate, went, saved }: Eyes): string {
  const pct = (v: number) => `${Math.round(v * 100)}%`, better = midnight - noon;
  const eyes = `${gene < 0.02 ? 'Tem olhos de dia' : better > 0.05 ? 'Vê melhor de noite do que de dia' : better > -0.05 ? 'Vê quase o mesmo de noite e de dia' : 'Vê melhor de dia do que de noite, mas já troca um pouco de uma coisa pela outra'}: ao meio-dia chega a ${pct(noon)} da sua vista, à meia-noite a ${pct(midnight)}.`;
  return `${eyes}${ate === null || went === null ? '' : ` De tudo o que comeu, ${pct(ate)} foi de noite, e do que andou, ${pct(went)}.`}${saved > 0.1 ? ` Está quase parado e a ver mal, e o corpo descansa: gasta menos ${pct(saved)}.` : ''}`;
}
