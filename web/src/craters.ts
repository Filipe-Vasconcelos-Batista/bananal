import type { Fire } from './volcano.ts';

/** Um vulcão dos que nascem, dormem e morrem: o que tem qualquer vulcão, e mais o nome dele, o raio da cratera, há quantos anos se apagou (−1 se ainda não) e se já saiu da água. Escrito em server/src/frame.ts. */
export interface Vent extends Fire { id: number; label: string; pit: number; dead: number; dry: boolean }
/** Todos eles, e as cinzas que taparam o sol: quando, e quanto. */
export interface Vents { all: Vent[]; skies: [at: number, much: number][]; /** onde o gás segura o calor: quando mudou, e quanto aquece desde aí */ gas?: [tick: number, warm: number][] }

/** O que a câmara filma: o vulcão de sempre, a não ser que outro esteja acordado e ele não. */
export const onStage = (old: Fire | null, vents: Vents | null): Fire | null => { if (old?.on) return old; const v = vents?.all.find((x) => x.on); return v ? { ...v, name: v.label } : old; };
/** As notícias que são do vulcão antigo. As dos outros trazem o nome deles. */
const OF_OLD = new Set(['erupção', 'vulcão calado', 'ilha nova', 'ilha levada', 'primeira planta', 'primeiro pé', 'primeira cria']);
/** De que vulcão fala uma notícia, para a câmara não ir ter com outro; null se já não se sabe. */
export function mouthOf(e: { type: string; title: string; text: string }, old: Fire | null, vents: Vents | null): { x: number; y: number } | null {
  if (OF_OLD.has(e.type)) return old; const said = `${e.title} ${e.text}`; return [...vents?.all ?? []].sort((a, b) => b.label.length - a.label.length).find((v) => said.includes(v.label)) ?? null;
}
/** Quanto ainda se nota o monte de um vulcão apagado, de 0 a 1. */
export const worn = (v: Pick<Vent, 'dead'>): number => v.dead < 0 ? 1 : Math.exp(-v.dead / 150);

const TAU = Math.PI * 2;
/** O monte, visto de cima: a encosta à sombra e a que apanha sol, os regos, e a boca. Debaixo de água vê-se só uma mancha. */
export function drawVent(g: CanvasRenderingContext2D, v: Vent): void {
  const k = worn(v), r = Math.max(26, v.reach * 0.95), mouth = Math.max(8, v.pit * 0.9), slope = (from: number, ink: string, a: number) => {
    g.globalAlpha = a * k; g.fillStyle = ink; g.beginPath(); g.arc(0, 0, r, from, from + Math.PI); g.quadraticCurveTo(Math.cos(from - Math.PI / 2) * r * -0.3, Math.sin(from - Math.PI / 2) * r * -0.3, Math.cos(from) * r, Math.sin(from) * r); g.fill();
  };
  g.save(); g.translate(v.x, v.y);
  if (!v.dry) { g.globalAlpha = 0.3 * k; g.fillStyle = '#9fd8cf'; g.beginPath(); g.ellipse(0, 0, 30, 24, 0.3, 0, TAU); g.fill(); g.globalAlpha = 0.4 * k; g.fillStyle = '#2b2029'; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.restore(); return; }
  slope(-Math.PI / 4, '#2b2029', 0.24); slope(Math.PI * 0.75, '#fff3d6', 0.16);
  g.globalAlpha = 0.24 * k; g.strokeStyle = '#2b2029'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + v.id, from = mouth + 5 + (i * 7 + v.id) % 5, to = Math.max(from + 4, r * (0.62 + 0.09 * ((i * 5 + v.id) % 4))); g.moveTo(Math.cos(a) * from, Math.sin(a) * from); g.lineTo(Math.cos(a + 0.12) * to, Math.sin(a + 0.12) * to); }
  g.stroke();
  g.globalAlpha = 0.8 * k; g.fillStyle = '#8c7672'; g.beginPath(); g.arc(0, 0, mouth + 4, 0, TAU); g.fill();
  // Com cratera a sério o fundo é o do mapa, que pode ser um lago: desenha-se só a beira.
  if (v.pit < 20) { g.fillStyle = v.dead < 0 ? '#3a2f38' : '#6b5b56'; g.beginPath(); g.arc(0, 0, mouth - 1, 0, TAU); g.fill(); } else { g.globalAlpha = 0.5 * k; g.fillStyle = '#4a3d44'; g.beginPath(); g.arc(0, 0, mouth, 0, TAU); g.fill(); }
  g.restore();
}
/** O céu com cinza: tudo mais escuro e mais pardo, e uns flocos a cair. As medidas são as do ecrã. */
export function drawAshSky(g: CanvasRenderingContext2D, w: number, h: number, veil: number, t: number | null, d: number): void {
  if (veil <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.5 * veil; g.fillStyle = '#3d3336'; g.fillRect(0, 0, w, h);
  if (t !== null) {
    g.globalAlpha = 0.5 * Math.min(1, veil * 1.5); g.fillStyle = '#cfc4c0'; g.beginPath();
    for (let i = 0; i < 70; i++) { const u = (i * 0.61803) % 1, fall = (t * (0.02 + 0.02 * u) + i * 0.37) % 1, x = ((u + 0.03 * Math.sin(t * 0.4 + i) + fall * 0.12) % 1) * w, s = (1 + 1.6 * ((i * 0.37) % 1)) * d; g.rect(x, fall * h, s, s); }
    g.fill();
  }
  g.restore();
}
