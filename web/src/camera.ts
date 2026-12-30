/** A câmara do documentário: só contas, sem ecrã. */
import { gap, globe, near } from './round.ts';

export interface Pose { x: number; y: number; zoom: number }

const RHO = 1.25;
/**
 * Caminho suave entre dois enquadramentos: afasta-se, atravessa e aproxima-se (van Wijk e Nuij, 2003).
 * `view` é a largura do ecrã em píxeis. Devolve o comprimento do caminho e a posição em cada ponto, de 0 a 1.
 */
export function path(a: Pose, b: Pose, view: number): { length: number; at: (p: number) => Pose } {
  const w0 = view / a.zoom, w1 = view / b.zoom, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), r2 = RHO * RHO;
  if (d < 1e-3 * w0) { const k = Math.log(w1 / w0); return { length: Math.abs(k) / RHO, at: (p) => ({ x: a.x + dx * p, y: a.y + dy * p, zoom: view / (w0 * Math.exp(k * p)) }) }; }
  const b0 = (w1 * w1 - w0 * w0 + r2 * r2 * d * d) / (2 * w0 * r2 * d), b1 = (w1 * w1 - w0 * w0 - r2 * r2 * d * d) / (2 * w1 * r2 * d);
  const r0 = -Math.asinh(b0), r1 = -Math.asinh(b1), length = (r1 - r0) / RHO;
  return { length, at: (p) => {
    const s = p * length, u = w0 / (r2 * d) * (Math.cosh(r0) * Math.tanh(RHO * s + r0) - Math.sinh(r0));
    return { x: a.x + dx * u, y: a.y + dy * u, zoom: view * Math.cosh(RHO * s + r0) / (w0 * Math.cosh(r0)) };
  } };
}
/** Começa e acaba sem solavancos. */
export const ease = (t: number): number => { const p = Math.max(0, Math.min(1, t)); return p * p * p * (p * (p * 6 - 15) + 10); };

/** Aproxima o enquadramento do que a ilha permite, para não se filmar o vazio à volta. */
export function inside(p: Pose, vw: number, vh: number, w: number, h: number): Pose {
  const zoom = Math.max(p.zoom, vw / w, vh / h), mx = vw / 2 / zoom, my = vh / 2 / zoom;
  return { x: globe.w ? p.x : Math.max(mx, Math.min(w - mx, p.x)), y: Math.max(my, Math.min(h - my, p.y)), zoom };
}

/** Viaja até um alvo que se mexe e depois acompanha-o com alguma inércia. Num mundo que dá a volta vai pelo lado mais perto, e o seu x pode passar das bordas. */
export class Camera {
  pose: Pose;
  private from: Pose; private aim: Pose; private began = 0; private span = 0; private last = 0;
  private drift = { x: 0, y: 0 };
  constructor(pose: Pose) { this.pose = { ...pose }; this.from = { ...pose }; this.aim = { ...pose }; }
  /** Parte para outro alvo. Devolve quantos milissegundos demora a chegar. `hurry` abaixo de 1 é para o que acaba depressa. */
  go(to: Pose, now: number, view: number, hurry = 1): number {
    this.from = { ...this.pose }; this.aim = { ...to, x: near(to.x, this.pose.x) }; this.began = now;
    this.span = hurry * Math.max(2600, Math.min(6500, path(this.from, this.aim, view).length * 1300));
    return this.span;
  }
  /** Salta para o alvo; só se usa com o ecrã tapado. */
  cut(to: Pose): void { this.pose = { ...to }; this.aim = { ...to }; this.span = 0; this.drift = { x: 0, y: 0 }; }
  /** `lag` é a inércia, em segundos. */
  move(to: Pose, now: number, view: number, lag: number): Pose {
    const dt = Math.max(0, Math.min(0.1, (now - this.last) / 1000)), k = 1 - Math.exp(-dt / lag), was = this.pose, t = now - this.began;
    this.last = now;
    this.aim = { x: this.aim.x + gap(to.x - this.aim.x) * k, y: this.aim.y + (to.y - this.aim.y) * k, zoom: this.aim.zoom * (to.zoom / this.aim.zoom) ** k };
    if (t >= this.span) this.pose = { ...this.aim };
    else {
      // Quem vinha a acompanhar um bicho abranda antes de virar, em vez de estacar.
      const slide = 0.5 * (1 - Math.exp(-t / 500));
      this.pose = path({ ...this.from, x: this.from.x + this.drift.x * slide, y: this.from.y + this.drift.y * slide }, this.aim, view).at(ease(t / this.span));
    }
    if (dt > 0 && t >= this.span) { const m = Math.min(1, dt * 6); this.drift.x += ((this.pose.x - was.x) / dt - this.drift.x) * m; this.drift.y += ((this.pose.y - was.y) / dt - this.drift.y) * m; }
    return this.pose;
  }
}
