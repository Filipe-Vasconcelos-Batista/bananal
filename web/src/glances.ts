/** Os encontros: quem se desvia de quem ou se vira para quem, como se mostra no mapa, e como se diz o que um bicho aprendeu das cores dos outros. */
import type { Critter } from './net';
import { FAMILIES } from './swarms.ts';
import { gap, once, type Each } from './round.ts';
export { FAMILIES };

/** Números por olhar, na ordem em que o servidor os manda. */
export const GLANCE = 3;
/** 1 desvia-se de uma cor que já o mordeu, 2 desvia-se, 3 vira-se para uma cor que mal conhece, 4 vira-se, 5 teve uma cria com o outro, 6 recusou-o. */
export interface Glance { id: number; other: number; kind: number }
export function readGlances(v: readonly number[]): Glance[] {
  const out: Glance[] = []; for (let i = 0; i + GLANCE <= v.length; i += GLANCE) out.push({ id: v[i]!, other: v[i + 1]!, kind: v[i + 2]! }); return out;
}

export interface Memory { views: number[]; known: number[] }
/** Quanto tem de conhecer uma cor para se dizer que já a encontrou. */
const SEEN = 0.1;
/** Só as cores de que já tem alguma opinião, da mais forte para a mais fraca, e as que ainda não encontrou. */
export function said({ views, known }: Memory): string {
  const name = (i: number) => FAMILIES[i]![0], list = (v: string[]) => v.join(', ').replace(/, ([^,]*)$/, ' e $1');
  const told = views.map((v, i) => [v, i] as const).filter(([v]) => Math.abs(v) >= 0.1).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).map(([v, i], k) => `${k ? 'dos' : 'Dos'} bichos ${name(i)}, ${Math.abs(v) < 0.5 ? 'desconfia que' : 'aprendeu que'} ${v < 0 ? 'mordem' : 'o deixam em paz'}`);
  const fresh = known.flatMap((v, i) => v < SEEN && Math.abs(views[i]!) < 0.1 ? [name(i)] : []);
  return `${told.length ? `${told.join('; ')}.` : 'Ainda não tem opinião sobre cor nenhuma.'}${fresh.length === FAMILIES.length ? ' Ainda não esteve ao pé de ninguém.' : fresh.length ? ` Ainda não esteve ao pé de bichos ${list(fresh)}.` : ''} O que não se repete, vai esquecendo.`;
}

export interface Suitor { choosy: number; fancy: number; patience: number; waited: number }
/** De quem gosta, quanto escolhe e o que isso lhe custa. Um dia tem 1200 instantes, e nele cabem 24 horas. */
export function courts({ choosy, fancy, patience, waited }: Suitor): string {
  const name = FAMILIES[Math.floor(fancy * FAMILIES.length + 0.5) % FAMILIES.length]![0], hours = Math.round(patience / 50), long = hours < 1 ? 'menos de uma hora' : hours === 1 ? 'até uma hora' : `até ${hours} horas`;
  if (choosy < 0.03) return `Para ter crias gosta de ${name}, mas aceita quem calhar.`;
  return `Para ter crias gosta de ${name}, e ${choosy < 0.25 ? 'é pouco exigente' : choosy < 0.6 ? 'é exigente' : 'é muito exigente'}: recusa ${Math.round(choosy * 100)} em cada 100 dos que têm uma cor bem diferente. Se ninguém lhe agradar, espera ${long} e tem a cria sozinho.${waited ? ' Agora está à espera.' : ''}`;
}

const INK = '#10213f', PAPER = ['', '#d7263d', '#fffdf5', '#ffd84d', '#fffdf5', '#ffd3dc', '#fffdf5'], MARK = ['', '#fffdf5', '#d7263d', INK, '#0b5cad', '#d7263d', '#5b6b85'];
/** Um balão redondo com o bico na origem, por cima do bicho: «!» desvia-se, «?» vira-se para uma cor nova, seta vira-se, coração teve uma cria com o outro, coração riscado recusou-o. `s` é o raio e `a` a direção do outro. */
export function drawSign(g: CanvasRenderingContext2D, kind: number, s: number, a: number): void {
  const y = -s * 1.55; g.lineJoin = g.lineCap = 'round';
  g.beginPath(); g.arc(0, y, s, Math.PI * 0.5 + 0.42, Math.PI * 2.5 - 0.42); g.lineTo(0, 0); g.closePath();
  g.strokeStyle = 'rgba(16,33,63,.28)'; g.lineWidth = s * 0.5; g.stroke(); g.fillStyle = PAPER[kind]!; g.fill(); g.strokeStyle = INK; g.lineWidth = s * 0.17; g.stroke();
  g.fillStyle = g.strokeStyle = MARK[kind]!;
  if (kind < 4) { g.font = `400 ${s * 1.4}px 'Bowlby One', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(kind === 3 ? '?' : '!', 0, y + s * 0.52); return; }
  if (kind > 4) {
    const r = s * 0.7; g.beginPath(); g.moveTo(0, y + r); g.bezierCurveTo(-r * 1.7, y - r * 0.1, -r * 0.8, y - r * 1.3, 0, y - r * 0.4); g.bezierCurveTo(r * 0.8, y - r * 1.3, r * 1.7, y - r * 0.1, 0, y + r); g.fill();
    if (kind === 6) for (const [ink, w] of [[PAPER[6]!, 0.4], ['#d7263d', 0.2]] as const) { g.strokeStyle = ink; g.lineWidth = s * w; g.beginPath(); g.moveTo(-r * 0.75, y + r * 0.75); g.lineTo(r * 0.75, y - r * 0.75); g.stroke(); }
    return;
  }
  g.save(); g.translate(0, y); g.rotate(a); g.lineWidth = s * 0.3; g.beginPath(); g.moveTo(-s * 0.5, 0); g.lineTo(s * 0.45, 0); g.moveTo(s * 0.08, -s * 0.4); g.lineTo(s * 0.5, 0); g.lineTo(s * 0.08, s * 0.4); g.stroke(); g.restore();
}

/** Quanto dura um sinal, quanto descansa um bicho antes de ter outro, o tempo entre dois sinais, quantos cabem de cada vez e a que distância, em pontos do ecrã. */
const LIFE = 2000, REST = 8000, PACE = 450, MOST = 4, APART = 110;
/** Escolhe poucos: só quando alguém começa a reagir a outro, e nunca dois sinais em cima um do outro. */
export class Glances {
  private rev: readonly Glance[] | null = null; private was = new Map<number, number>();
  private on = new Map<number, Glance & { at: number }>(); private told = new Map<number, number>(); private last = -PACE;
  /** `at` dá a posição de um bicho, `zoom` os pontos por unidade, e `follow` quem se está a seguir: esse passa à frente. */
  draw(g: CanvasRenderingContext2D, all: readonly Glance[], v: { now: number; still: boolean; zoom: number; follow: number; critters: Map<number, Critter>; seen: (x: number, y: number) => boolean; at: (c: Critter) => { x: number; y: number }; /** onde o mundo dá a volta */ each?: Each }): void {
    const { now, zoom } = v, place = (id: number) => { const c = v.critters.get(id), p = c && v.at(c); return c && p && v.seen(p.x, p.y) ? { ...p, c } : null; };
    for (const [id, s] of this.on) if (now - s.at > LIFE || !v.critters.has(id)) this.on.delete(id);
    if (this.rev !== all) {
      this.rev = all; for (const [id, t] of this.told) if (now - t > REST) this.told.delete(id);
      for (const s of [...all].sort((a, b) => +(b.id === v.follow) - +(a.id === v.follow))) {
        const mine = s.id === v.follow; if (this.was.get(s.id) === s.other || this.on.has(s.id) || !mine && (this.told.has(s.id) || this.on.size >= MOST || now - this.last < PACE)) continue;
        const p = place(s.id), o = place(s.other); if (!p || !o || !mine && [...this.on.keys()].some((id) => { const q = place(id); return !!q && Math.hypot(gap(q.x - p.x), q.y - p.y) * zoom < APART; })) continue;
        this.on.set(s.id, { ...s, at: now }); this.told.set(s.id, now); this.last = now;
      }
      this.was = new Map(all.map((s) => [s.id, s.other]));
    }
    const size = Math.max(9, Math.min(16, 7 + 3.5 * zoom)) / zoom;
    (v.each ?? once)(() => { for (const s of this.on.values()) {
      const p = place(s.id), o = place(s.other); if (!p) continue;
      const age = (now - s.at) / LIFE, pop = v.still ? 1 : age < 0.1 ? 1.12 * Math.sin(age / 0.1 * 1.8) : 1; g.globalAlpha = Math.min(1, (1 - age) * 5);
      const a = o ? Math.atan2(o.y - p.y, gap(o.x - p.x)) : 0, from = p.c.r * 1.5, to = o ? Math.hypot(gap(o.x - p.x), o.y - p.y) - o.c.r * 1.5 : 0;
      // Um tracejado até ao outro, para se ver de quem se trata. Quem escolhe par estava encostado a ele: se já se afastaram muito, não se desenha.
      if (to - from > 8 / zoom && (s.kind < 5 || (to - from) * zoom < 90)) for (const [ink, w] of [[INK, 5.4], [PAPER[s.kind]!, 3.4]] as const) {
        g.strokeStyle = ink; g.lineWidth = w / zoom; g.lineCap = 'round'; g.setLineDash([0.1, 8 / zoom]); g.beginPath(); g.moveTo(p.x + Math.cos(a) * from, p.y + Math.sin(a) * from); g.lineTo(p.x + Math.cos(a) * to, p.y + Math.sin(a) * to); g.stroke(); g.setLineDash([]);
      }
      g.save(); g.translate(p.x, p.y - p.c.r * 1.15); g.scale(pop, pop); drawSign(g, s.kind, size, a); g.restore();
    } });
    g.globalAlpha = 1;
  }
}
