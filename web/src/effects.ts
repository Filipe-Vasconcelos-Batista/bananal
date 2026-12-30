import { api, state, type Critter, type Frame, type Hello } from './net';
import type { Painting } from './tide';
import { gap, globe, once, type Each } from './round';

/** O que o mapa diz aos efeitos em cada imagem. `at` dá a posição já suavizada de um bicho. */
export interface View { now: number; cur: Frame; prev: Frame | null; x: number; y: number; zoom: number; dpr: number; seen: (x: number, y: number) => boolean; at: (c: Critter) => { x: number; y: number }; /** onde o mundo dá a volta: repete uma camada de cada lado da costura */ each?: Each }
interface Mark { kind: 'birth' | 'death' | 'hit'; id: number; x: number; y: number; r: number; at: number; life: number }
interface Label { name: string; x: number; y: number; size: number }

const DAY = 1200, SPRING = 0, AUTUMN = 2, WINTER = 3, TAU = Math.PI * 2;
const INK = '#10213f', WHITE = '#fffdf5', YELLOW = '#ffd84d', RED = '#d7263d';
/** O mar mais fundo do mapa (#0f5f8f) com a tinta do frio, a mesma mistura que se faz em `dress`. */
const COLD_SEA = 'rgb(20 84 128)';
const LIFE = { birth: 800, death: 3200, hit: 320 }, MAX_MARKS = 90;
/** Entre dois fotogramas seguidos nunca passa tanto tempo; se passar, houve um corte e não se compara. */
const MAX_GAP = 600;
/** Acima disto (16× e 64×) acontece tanta coisa que só se mostra parte, e por menos tempo. */
const FAST_GAP = 30;
/** Passo, em radianos, com que as copas rodam. */
const TURN = 0.015;
/** Alturas do mar por onde passa a rebentação, do largo para a areia. */
const LEVELS = 16, FROM = 0.328, TO = 0.364;

/** Número entre 0 e 1 sempre igual para o mesmo n: o tempo que faz é o mesmo em todas as janelas. */
const hash = (n: number): number => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mod = (a: number, n: number): number => ((a % n) + n) % n;

/** Acrescenta ao caminho só os pontos que fazem falta para ficar a menos de meia unidade da linha original. */
function thin(l: [number, number][], a: number, b: number, path: Path2D): void {
  const [ax, ay] = l[a]!, dx = l[b]![0] - ax, dy = l[b]![1] - ay, len = Math.hypot(dx, dy); let far = 0.5, at = 0;
  for (let i = a + 1; i < b; i++) { const px = l[i]![0] - ax, py = l[i]![1] - ay, d = len < 1 ? Math.hypot(px, py) : Math.abs(px * dy - py * dx) / len; if (d > far) { far = d; at = i; } }
  if (at) { thin(l, a, at, path); thin(l, at, b, path); } else path.lineTo(...l[b]!);
}
/** Une pedaços soltos, cada um [x1, y1, x2, y2], em linhas seguidas: riscam-se muito mais depressa. */
function chain(pieces: number[][]): Path2D {
  const path = new Path2D(), ends = new Map<number, number[]>(), used = new Uint8Array(pieces.length), key = (x: number, y: number) => Math.round(x * 8) * 100000 + Math.round(y * 8);
  pieces.forEach((p, i) => { for (const k of [key(p[0]!, p[1]!), key(p[2]!, p[3]!)]) { const l = ends.get(k); if (l) l.push(i); else ends.set(k, [i]); } });
  const walk = (x: number, y: number) => {
    const line: [number, number][] = [[x, y]];
    for (;;) {
      const k = key(x, y), i = ends.get(k)!.find((n) => !used[n]); if (i === undefined) break;
      used[i] = 1; const p = pieces[i]!; [x, y] = key(p[0]!, p[1]!) === k ? [p[2]!, p[3]!] : [p[0]!, p[1]!]; line.push([x, y]);
    }
    path.moveTo(...line[0]!); thin(line, 0, line.length - 1, path);
  };
  // Primeiro as linhas com pontas, depois as que fecham em anel
  for (const open of [true, false]) pieces.forEach((p, i) => { for (const o of [0, 2]) if (!used[i] && (!open || ends.get(key(p[o]!, p[o + 1]!))!.length === 1)) walk(p[o]!, p[o + 1]!); });
  return path;
}

/**
 * Tempo, mar e acontecimentos por cima do terreno. Tudo se desenha logo a seguir ao chão e antes da comida
 * e dos bichos, para que nenhum efeito os possa tapar. Só os nomes vão por cima, e só onde houver lugar livre.
 */
export class Effects {
  private hello: Hello;
  private still: boolean;
  surf: [Path2D, Path2D][] = [];
  private marks: Mark[] = [];
  private lastHit = new Map<number, number>();
  private last: Frame | null = null;
  private rain = 0; private snow = 0;
  private now = 0;
  private camera = { x: 0, y: 0, ox: 0, oy: 0 };
  private dressed: { key: string; from: HTMLCanvasElement; to: HTMLCanvasElement } | null = null;
  /** Copas já vestidas para este tempo: uma sem flora, até oito com ela. */
  private crowns = { key: 'nenhuma', of: new Map<HTMLCanvasElement, { sprite: HTMLCanvasElement; turned: Map<number, HTMLCanvasElement> }>() };
  private names = new Map<number, string>(); private askedAt = -1e9;
  private labels: Label[] = []; private side = new Map<number, number>();

  constructor(hello: Hello, still: boolean) { this.hello = hello; this.still = still; }

  // ---------- terreno e copas: pintam-se uma vez e guardam-se ----------
  /** Terreno com as cores da seca ou do frio rigoroso; nos outros dias devolve o que recebeu. */
  land(base: HTMLCanvasElement, season: number, rev = 0): HTMLCanvasElement {
    const w = state.status?.weather;
    if (w !== 'seca' && w !== 'rigor') return base;
    const key = `${season}${w}${rev}`;
    if (this.dressed?.key !== key || this.dressed.from !== base) this.dressed = { key, from: base, to: this.dress(base, w) };
    return this.dressed.to;
  }
  /** A cor do mar à volta do mapa: escurece com o frio rigoroso tanto como o mar pintado, para a margem não se notar. */
  sea(deep: string): string { return state.status?.weather === 'rigor' ? COLD_SEA : deep; }
  private dress(base: HTMLCanvasElement, weather: 'seca' | 'rigor'): HTMLCanvasElement {
    const cv = document.createElement('canvas'), dry = weather === 'seca'; cv.width = base.width; cv.height = base.height;
    const g = cv.getContext('2d')!; g.drawImage(base, 0, 0);
    const img = g.getImageData(0, 0, cv.width, cv.height), p = img.data;
    // Nas tintas do mapa, só o mar tem mais azul do que verde.
    const sea = (i: number) => p[i + 2]! > p[i + 1]!, wet = (x: number, y: number) => sea((Math.floor(y) * cv.width + Math.floor(x)) * 4);
    const cracks = new Path2D();
    for (let i = 0; i < (dry ? 1100 : 2600); i++) {
      const x = 14 + hash(i * 5) * (cv.width - 28), y = 14 + hash(i * 5 + 1) * (cv.height - 28), s = 4 + hash(i * 5 + 2) * 6, a = hash(i * 5 + 3) * TAU;
      if (dry) {
        // Fendas em Y no chão
        if ([0, 1, 2].some((j) => wet(x + Math.cos(a + j * 2.1) * s, y + Math.sin(a + j * 2.1) * s))) continue;
        for (let j = 0; j < 3; j++) { const t = a + j * 2.1; cracks.moveTo(x, y); cracks.lineTo(x + Math.cos(t + 0.35) * s * 0.55, y + Math.sin(t + 0.35) * s * 0.55); cracks.lineTo(x + Math.cos(t) * s, y + Math.sin(t) * s); }
      } else {
        // Placas de gelo no mar baixo, a tinta mais clara das quatro do mar
        const k = (Math.floor(y) * cv.width + Math.floor(x)) * 4; if (!sea(k) || p[k + 1]! < 170) continue;
        for (let j = 0; j < 6; j++) { const t = a + j / 6 * TAU, q = s * (0.6 + 0.5 * hash(i * 7 + j)); if (j) cracks.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); else cracks.moveTo(x + Math.cos(t) * q, y + Math.sin(t) * q); }
        cracks.closePath();
      }
    }
    const [ground, water] = dry ? [[196, 136, 84, 0.44], [21, 118, 166, 0]] : [[240, 244, 246, 0.5], [30, 58, 92, 0.3]];
    for (let i = 0; i < p.length; i += 4) { const t = sea(i) ? water! : ground!, k = t[3]!; for (let j = 0; j < 3; j++) p[i + j] = p[i + j]! + (t[j]! - p[i + j]!) * k; }
    g.putImageData(img, 0, 0);
    if (dry) { g.strokeStyle = 'rgba(84,52,32,.42)'; g.lineWidth = 0.9; g.stroke(cracks); } else { g.fillStyle = '#d9ebf0'; g.fill(cracks); }
    return cv;
  }
  /** Copa a balouçar, com neve no inverno e amarelada na seca. */
  palm(g: CanvasRenderingContext2D, sprite: HTMLCanvasElement, x: number, y: number, now: number, season: number, scale: number, size = 54): void {
    const dry = state.status?.weather === 'seca', key = dry ? 'seca' : season === WINTER ? 'neve' : '';
    if (this.crowns.key !== key) this.crowns = { key, of: new Map() };
    let crown = this.crowns.of.get(sprite);
    if (!crown) this.crowns.of.set(sprite, crown = { sprite: key ? this.dressPalm(sprite, dry) : sprite, turned: new Map() });
    if (this.still) { g.drawImage(crown.sprite, x - size / 2, y - size / 2, size, size); return; }
    // O vento atravessa a ilha: palmeiras vizinhas mexem-se quase juntas.
    const wind = 1 + this.rain * 0.8 + (state.status?.weather === 'rigor' ? 0.8 : 0), t = now / 1000 - x * 0.006 - y * 0.003;
    const turn = Math.round((Math.sin(t * 1.3) * 0.045 + Math.sin(t * 2.9 + x) * 0.015) * wind / TURN), px = 54 * scale <= 60 ? 60 : 54 * scale <= 108 ? 108 : 192, key2 = px * 100 + turn;
    // Rodar cada copa em cada imagem sai caro: guardam-se já rodadas, em poucos passos e três tamanhos.
    let img = crown.turned.get(key2);
    if (!img) {
      img = document.createElement('canvas'); img.width = img.height = px;
      const c = img.getContext('2d')!; c.imageSmoothingQuality = 'high'; c.translate(px / 2, px / 2); c.rotate(turn * TURN); c.drawImage(crown.sprite, -px / 2, -px / 2, px, px);
      crown.turned.set(key2, img);
    }
    g.drawImage(img, x - size / 2 + Math.sin(t * 1.3) * 0.9 * wind, y - size / 2, size, size);
  }
  private dressPalm(sprite: HTMLCanvasElement, dry: boolean): HTMLCanvasElement {
    const cv = document.createElement('canvas'); cv.width = cv.height = 192;
    const g = cv.getContext('2d')!; g.drawImage(sprite, 0, 0); g.globalCompositeOperation = 'source-atop'; g.translate(96, 96);
    if (dry) { g.fillStyle = 'rgba(206,150,52,.34)'; g.fillRect(-96, -96, 192, 192); return cv; }
    g.fillStyle = '#f4f8f6';
    for (let i = 0; i < 8; i++) { g.save(); g.rotate(i / 8 * TAU + (i % 2) * 0.16); g.beginPath(); g.ellipse(i % 2 ? 40 : 48, -4, i % 2 ? 17 : 21, 5, 0, 0, 7); g.fill(); g.restore(); }
    return cv;
  }

  // ---------- cada imagem ----------
  /** Desenha tudo o que fica entre o chão e a comida. Recebe e devolve a tela em coordenadas da ilha. */
  ground(g: CanvasRenderingContext2D, v: View): void {
    const dt = Math.min(200, v.now - this.now); this.now = v.now;
    if (v.cur !== this.last) { this.last = v.cur; if (v.prev) this.compare(v.prev, v.cur, v); }
    const each = v.each ?? once; each(() => this.drawSurf(g, v.now));
    this.drawWeather(g, v, dt);
    each(() => this.drawMarks(g, v));
    this.placeNames(g, v);
    g.globalAlpha = 1;
  }

  /** Quem apareceu, quem desapareceu e quem está a ser mordido, de um fotograma para o seguinte. */
  private compare(a: Frame, b: Frame, v: View): void {
    const ticks = b.tick - a.tick;
    if (ticks <= 0 || ticks > MAX_GAP) return;
    const fast = ticks > FAST_GAP, max = fast ? 24 : MAX_MARKS;
    const add = (kind: Mark['kind'], c: Critter) => { if (v.seen(c.x, c.y)) this.marks.push({ kind, id: c.id, x: c.x, y: c.y, r: c.r, at: v.now, life: LIFE[kind] * (fast ? 0.5 : 1) }); };
    const born = [...b.critters.values()].filter((c) => !a.critters.has(c.id)), gone = [...a.critters.values()].filter((c) => !b.critters.has(c.id));
    // Se mudou mais de metade da ilha, não morreram nem nasceram: é outra ilha ou outro momento.
    if (a.critters.size > 20 && born.length + gone.length > a.critters.size / 2) return;
    for (const c of born) add('birth', c);
    for (const c of gone) add('death', c);
    if (this.marks.length > max) this.marks.splice(0, this.marks.length - max);
    if (fast) return;
    const hurt: Critter[] = [], biters: Critter[] = [];
    // Quem come fruta também mexe a boca: só conta a dentada de quem gosta de carne.
    for (const c of b.critters.values()) if (v.seen(c.x, c.y)) { if (c.hurt) hurt.push(c); if (c.biting && c.diet > 0.25) biters.push(c); }
    for (const o of hurt) {
      if (v.now - (this.lastHit.get(o.id) ?? -1e9) < 450) continue;
      // A mesma regra de contacto do motor: perto e à frente da boca.
      const hit = biters.some((c) => { if (c === o) return false; const dx = gap(o.x - c.x), dy = o.y - c.y, d = Math.hypot(dx, dy); return d < c.r + o.r + 3 && dx * Math.cos(c.a) + dy * Math.sin(c.a) > 0.4 * d; });
      if (hit) { add('hit', o); this.lastHit.set(o.id, v.now); }
    }
    if (this.lastHit.size > 400) for (const [id, t] of this.lastHit) if (v.now - t > 450) this.lastHit.delete(id);
  }

  private drawMarks(g: CanvasRenderingContext2D, v: View): void {
    this.marks = this.marks.filter((m) => v.now - m.at < m.life);
    g.lineCap = 'round';
    for (const m of this.marks) {
      const t = (v.now - m.at) / m.life, live = m.kind === 'death' ? undefined : v.cur.critters.get(m.id), p = live ? v.at(live) : m;
      if (!v.seen(p.x, p.y)) continue;
      // Vistas de longe, as marcas encolhem com o mapa, para não o taparem num ecrã pequeno.
      const r = Math.max(m.r, Math.min(7, 2.5 + 5 * v.zoom) / v.zoom), line = Math.max(1.6, Math.min(1.6, 0.7 + v.zoom) / v.zoom);
      if (m.kind === 'birth') {
        // Salta de dentro para fora: um anel e seis traços
        const k = this.still ? 0.6 : 1 - (1 - t) ** 3; g.globalAlpha = this.still ? 1 : Math.min(1, (1 - t) * 2);
        g.beginPath(); g.arc(p.x, p.y, r * (1 + k * 0.9), 0, TAU); g.strokeStyle = WHITE; g.lineWidth = line * 1.3; g.stroke();
        this.rays(g, p, 6, 0.3, r * (1.5 + k * 0.9), r * (1.8 + k * 1.3)); g.strokeStyle = YELLOW; g.lineWidth = line * 1.5; g.stroke();
      } else if (m.kind === 'death') {
        // Uma cruz maior do que a carne que fica no lugar
        g.globalAlpha = this.still ? 0.7 : 0.85 * (1 - t); this.rays(g, p, 4, Math.PI / 4, r * 0.35, r * 1.15);
        g.strokeStyle = WHITE; g.lineWidth = line * 3; g.stroke(); g.strokeStyle = INK; g.lineWidth = line * 1.5; g.stroke();
      } else {
        const k = this.still ? 0.5 : t; g.globalAlpha = 1; this.rays(g, p, 5, m.id, r * (1.3 + k * 0.3), r * (1.7 + k * 0.3));
        g.strokeStyle = WHITE; g.lineWidth = line * 2.6; g.stroke(); g.strokeStyle = RED; g.lineWidth = line * 1.4; g.stroke();
      }
    }
  }
  private rays(g: CanvasRenderingContext2D, p: { x: number; y: number }, n: number, turn: number, from: number, to: number): void {
    g.beginPath(); for (let i = 0; i < n; i++) { const a = turn + i / n * TAU, c = Math.cos(a), s = Math.sin(a); g.moveTo(p.x + c * from, p.y + s * from); g.lineTo(p.x + c * to, p.y + s * to); }
  }

  /**
   * Escolhe onde escrever cada nome: por cima, por baixo ou ao lado do bicho, onde não tape ninguém nem comida.
   * Sem lugar livre, escreve-o já, por baixo de tudo. O fotograma só diz que o bicho tem nome; o nome pede-se à lista dos notáveis.
   */
  private placeNames(g: CanvasRenderingContext2D, v: View): void {
    let any = false, unknown = false; this.labels = [];
    const size = 14 / v.zoom;
    for (const c of v.cur.critters.values()) {
      if (!c.named) continue; any = true;
      const name = this.names.get(c.id); if (!name) { unknown = true; continue; }
      const p = v.at(c); if (!v.seen(p.x, p.y)) continue;
      this.font(g, size);
      const half = g.measureText(name).width / 2 + size * 0.2, r = c.r * 2.2;
      const spots = [[0, -r - size * 0.7], [0, r + size * 0.7], [r + half, 0], [-r - half, 0]].map(([x, y]) => ({ name, size, x: p.x + x!, y: p.y + y! }));
      const free = (l: Label) => {
        const hits = (x: number, y: number, m: number) => Math.abs(gap(x - l.x)) < half + m && Math.abs(y - l.y) < size * 0.6 + m;
        for (const o of v.cur.critters.values()) { if (o === c || Math.abs(gap(o.x - l.x)) > half + 60) continue; const q = v.at(o); if (hits(q.x, q.y, o.r * 1.2)) return false; }
        for (let i = 0; i < v.cur.nf; i++) if (hits(v.cur.food[i * 4]!, v.cur.food[i * 4 + 1]!, 6)) return false;
        return !this.labels.some((o) => Math.abs(gap(o.x - l.x)) < half * 2 && Math.abs(o.y - l.y) < size * 1.2);
      };
      // Fica do lado onde já estava enquanto puder, para não andar aos saltos.
      const old = this.side.get(c.id) ?? 0, pick = [old, 0, 1, 2, 3].find((i) => free(spots[i]!));
      if (pick === undefined) (v.each ?? once)(() => this.write(g, spots[old]!)); else { this.side.set(c.id, pick); this.labels.push(spots[pick]!); }
    }
    // De vez em quando pergunta outra vez, porque um bicho pode mudar de nome.
    if (any && v.now - this.askedAt > (unknown ? 2000 : 15000)) {
      this.askedAt = v.now;
      api<{ mine: { id: number; name: string }[] }>('notaveis').then((d) => { this.names = new Map(d.mine.map((m) => [m.id, m.name])); for (const id of this.side.keys()) if (!this.names.has(id)) this.side.delete(id); }).catch(() => { /* tenta outra vez a seguir */ });
    }
  }

  private font(g: CanvasRenderingContext2D, size: number): void { g.font = `700 ${size}px 'Bricolage Grotesque Variable', system-ui, sans-serif`; }
  private write(g: CanvasRenderingContext2D, l: Label): void {
    this.font(g, l.size); g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = l.size * 0.28;
    g.strokeStyle = INK; g.strokeText(l.name, l.x, l.y); g.fillStyle = WHITE; g.fillText(l.name, l.x, l.y);
  }
  /** Os nomes que têm lugar livre, por cima das copas e da noite. */
  top(g: CanvasRenderingContext2D, each: Each = once): void { each(() => { for (const l of this.labels) this.write(g, l); }); }

  // ---------- tempo ----------
  /** Quanto chove e quanto neva neste dia da ilha, de 0 a 1. */
  private sky(): { rain: number; snow: number } {
    const s = state.status; if (!s) return { rain: 0, snow: 0 };
    const luck = hash(Math.floor(s.tick / DAY));
    if (s.weather === 'seca') return { rain: 0, snow: 0 };
    if (s.season === WINTER) return { rain: 0, snow: s.weather === 'rigor' ? 1 : luck < 0.25 ? 0 : 0.3 + luck * 0.3 };
    const chance = (s.season === SPRING ? 0.4 : s.season === AUTUMN ? 0.5 : 0) + (s.weather === 'abundância' ? 0.25 : 0);
    return { rain: luck < chance ? 0.6 + 0.4 * hash(Math.floor(s.tick / DAY) + 7919) : 0, snow: 0 };
  }
  private drawWeather(g: CanvasRenderingContext2D, v: View, dt: number): void {
    const want = this.sky(), ease = 1 - Math.exp(-dt / 1200);
    this.rain += (want.rain - this.rain) * ease; this.snow += (want.snow - this.snow) * ease;
    // As gotas ficam presas à ilha quando o mapa se arrasta.
    const c = this.camera; c.ox += gap(v.x - c.x) * v.zoom; c.oy += (v.y - c.y) * v.zoom; c.x = v.x; c.y = v.y;
    const wind = this.still ? undefined : state.status?.wind;
    if (this.rain < 0.03 && this.snow < 0.03 && !wind) return;
    const d = v.dpr, w = g.canvas.width / d + 40, h = g.canvas.height / d + 40, area = w * h, t = this.still ? 0 : v.now / 1000;
    const px = (i: number, vx: number) => mod(hash(i * 2) * w + vx * t - c.ox, w) - 20, py = (i: number, vy: number) => mod(hash(i * 2 + 1) * h + vy * t - c.oy, h) - 20;
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.lineCap = 'round';
    if (wind) this.drawWind(g, wind, area, w, h, v.now / 1000);
    if (this.rain >= 0.03) {
      g.fillStyle = INK; g.globalAlpha = 0.13 * this.rain; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#e4f3f8'; g.globalAlpha = 0.6; g.lineWidth = 1.4; g.beginPath();
      for (let i = Math.floor(area / 7000 * this.rain); i > 0; i--) { const x = px(i, -190), y = py(i, 640), l = 0.7 + hash(i) * 0.6; g.moveTo(x, y); g.lineTo(x - 4.5 * l, y + 15 * l); }
      g.stroke();
      // Salpicos no chão
      g.lineWidth = 1.2; g.beginPath();
      for (let i = Math.floor(area / 18000 * this.rain); i > 0; i--) {
        const u = t * 1.6 + hash(i + 5000), n = Math.floor(u), r = 1.5 + (u - n) * 5, x = px(i * 977 + n * 131, 0), y = py(i * 977 + n * 131, 0);
        g.moveTo(x + r, y); g.ellipse(x, y, r, r * 0.6, 0, 0, TAU);
      }
      g.stroke();
    }
    if (this.snow >= 0.03) {
      const hard = state.status?.weather === 'rigor', n = Math.floor(area / 4200 * this.snow);
      g.globalAlpha = 0.95;
      if (hard) {
        // Nevão: riscos deitados pelo vento
        g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath();
        for (let i = n; i > 0; i--) { const k = 0.7 + hash(i + 300) * 0.6, x = px(i, 330 * k), y = py(i, 120 * k); g.moveTo(x, y); g.lineTo(x + 9 * k, y + 3.3 * k); }
        g.stroke();
      } else {
        g.fillStyle = '#ffffff'; g.beginPath();
        for (let i = n; i > 0; i--) { const k = hash(i + 300), r = 1.2 + k * 1.5, x = px(i, 14) + Math.sin(t * 0.9 + i) * 9, y = py(i, 34 + k * 30); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }
        g.fill();
      }
    }
    g.restore();
  }

  /** Riscos compridos e claros que correm com o vento, cada um a aparecer e a sumir-se. Onde sopra mais há mais e correm mais. */
  private drawWind(g: CanvasRenderingContext2D, [angle, force]: [number, number], area: number, w: number, h: number, t: number): void {
    const c = this.camera, cos = Math.cos(angle), sin = Math.sin(angle); g.strokeStyle = '#ffffff'; g.lineWidth = 1.3;
    for (let i = Math.min(60, Math.floor(area / 26000 * force)); i > 0; i--) {
      const u = t * (0.16 + 0.1 * hash(i + 40)) + hash(i + 80), n = Math.floor(u), k = u - n, run = (120 + 160 * force) * (k - 0.5), l = (26 + 34 * hash(i + 120)) * (0.5 + force);
      const x = mod(hash(i * 2 + n * 977) * w - c.ox, w) - 20 + cos * run, y = mod(hash(i * 2 + 1 + n * 977) * h - c.oy, h) - 20 + sin * run, bow = 5 * Math.sin(i + t);
      g.globalAlpha = 0.34 * Math.sin(Math.PI * k); g.beginPath(); g.moveTo(x - cos * l, y - sin * l); g.quadraticCurveTo(x - sin * bow, y + cos * bow, x + cos * l, y + sin * l); g.stroke();
    }
    g.globalAlpha = 1;
  }

  // ---------- rebentação ----------
  /** Curvas de nível do mar baixo, cada uma em duas versões com falhas em sítios diferentes. `up` é quanto o mar está acima do de hoje. */
  *traceSurf(up: number): Painting<[Path2D, Path2D][]> {
    const surf: [Path2D, Path2D][] = [];
    const { tw, th, tile } = this.hello, e = Uint8Array.from(atob(this.hello.elevation), (c) => c.charCodeAt(0)), S = 2, step = tile / S, round = globe.w > 0, nx = (round ? tw : tw - 1) * S, ny = (th - 1) * S;
    const at = new Float32Array((nx + 1) * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const fx = round ? i / S % tw : Math.min(tw - 1.001, i / S), fy = Math.min(th - 1.001, j / S), a = Math.floor(fx), b = Math.floor(fy), u = fx - a, w = fy - b, k = b * tw + a, r = round ? b * tw + (a + 1) % tw : k + 1;
      at[j * (nx + 1) + i] = ((e[k]! * (1 - u) + e[r]! * u) * (1 - w) + (e[k + tw]! * (1 - u) + e[r + tw]! * u) * w) / 255;
    }
    for (let l = 0; l < LEVELS; l++, yield) {
      const level = up + FROM + (TO - FROM) * l / (LEVELS - 1), pieces: [number[][], number[][]] = [[], []];
      for (let j = 0; j < ny; j++, yield) for (let i = 0; i < nx; i++) {
        const k = j * (nx + 1) + i, c = [at[k]!, at[k + 1]!, at[k + nx + 2]!, at[k + nx + 1]!], pts: number[] = [];
        for (let s = 0; s < 4; s++) {
          const a = c[s]!, b = c[(s + 1) % 4]!; if (a < level === b < level) continue;
          const f = (level - a) / (b - a), x = s === 0 ? f : s === 1 ? 1 : s === 2 ? 1 - f : 0, y = s === 0 ? 0 : s === 1 ? f : s === 2 ? 1 : 1 - f;
          pts.push((i + x) * step + tile / 2, (j + y) * step + tile / 2);
        }
        const gaps = Math.sin(i * 0.21 + j * 0.13) + Math.sin(j * 0.27 - i * 0.09);
        for (let q = 0; q + 3 < pts.length; q += 4) for (const [n, on] of [gaps > -0.5, gaps < 0.7].entries()) if (on) pieces[n]!.push(pts.slice(q, q + 4));
      }
      const first = chain(pieces[0]); yield; surf.push([first, chain(pieces[1])]);
    }
    return surf;
  }
  private drawSurf(g: CanvasRenderingContext2D, now: number): void {
    g.strokeStyle = '#eaf7f6'; g.lineCap = 'butt'; g.lineJoin = 'bevel';
    for (const n of [0, 1] as const) {
      const t = this.still ? 0.55 + n * 0.3 : mod(now / 5200 + n / 2, 1), up = 1 - (1 - t) ** 1.6;
      g.globalAlpha = 0.7 * Math.sin(Math.PI * t); g.lineWidth = 1.4 + 1.6 * t;
      g.stroke(this.surf[Math.min(LEVELS - 1, Math.floor(up * LEVELS))]![n]);
    }
    g.globalAlpha = 1;
  }
}
