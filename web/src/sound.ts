import type { Critter, Frame } from './net';
import { gap } from './round';

/** Escalas pentatónicas por estação: nunca desafinam, por muitos que nasçam ao mesmo tempo. */
const SCALES = [[0, 2, 4, 7, 9], [0, 2, 5, 7, 9], [0, 3, 5, 7, 10], [0, 3, 5, 8, 10]];

/** A ilha toca-se a si própria: cada nascimento é uma nota, cada morte uma nota grave, o mar é ruído e a noite são grilos. */
export class IslandSound {
  private ctx = new AudioContext();
  private out: GainNode; private sea: GainNode; private crickets: GainNode;
  private known: Map<number, Critter> | null = null;
  private timer: number; private nextNote = 0; private lastTick = -1;
  constructor(getFrame: () => Frame | null, getSky: () => { season: number; light: number }, getEar: () => { x: number; y: number; radius: number }) {
    const c = this.ctx, limiter = c.createDynamicsCompressor();
    this.out = c.createGain(); this.out.gain.value = 0.5; this.out.connect(limiter).connect(c.destination);
    const noise = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = noise.getChannelData(0); let v = 0;
    for (let i = 0; i < d.length; i++) { v = v * 0.985 + (Math.random() * 2 - 1) * 0.06; d[i] = v; }
    const src = c.createBufferSource(); src.buffer = noise; src.loop = true; this.sea = c.createGain(); this.sea.gain.value = 0;
    const swell = c.createOscillator(), depth = c.createGain(); swell.frequency.value = 0.11; depth.gain.value = 0.05; swell.connect(depth).connect(this.sea.gain); swell.start();
    src.connect(this.sea).connect(this.out); src.start();
    const chirp = c.createOscillator(), trem = c.createOscillator(), tg = c.createGain(), cg = c.createGain(); this.crickets = c.createGain(); this.crickets.gain.value = 0;
    chirp.frequency.value = 4300; trem.type = 'square'; trem.frequency.value = 13; tg.gain.value = 0.5; cg.gain.value = 0.5; trem.connect(tg).connect(cg.gain); chirp.connect(cg).connect(this.crickets).connect(this.out); chirp.start(); trem.start();
    this.timer = window.setInterval(() => {
      const f = getFrame(), sky = getSky(), t = c.currentTime;
      this.sea.gain.setTargetAtTime(0.16, t, 1); this.crickets.gain.setTargetAtTime(sky.season === 3 ? 0 : Math.max(0, 0.35 - sky.light) * 0.05, t, 0.8);
      if (!f || f.tick === this.lastTick) return; this.lastTick = f.tick;
      const ear = getEar(), born: Critter[] = [], died: Critter[] = [];
      if (this.known) { for (const x of f.critters.values()) if (!this.known.has(x.id)) born.push(x); for (const x of this.known.values()) if (!f.critters.has(x.id)) died.push(x); }
      this.known = f.critters;
      for (const [list, high] of [[born, true], [died, false]] as const) for (const x of list.slice(0, 3)) this.note(x, high, sky.season, ear);
    }, 80);
  }
  private note(x: Critter, high: boolean, season: number, ear: { x: number; y: number; radius: number }): void {
    const c = this.ctx, t = Math.max(c.currentTime, this.nextNote);
    if (t > c.currentTime + 0.6) return;
    this.nextNote = t + 0.075;
    const near = Math.max(0.12, 1 - Math.hypot(gap(x.x - ear.x), x.y - ear.y) / (ear.radius * 1.6)), scale = SCALES[season]!;
    // Pequenos cantam agudo; a cor escolhe a nota, por isso cada espécie tem a sua melodia.
    const step = Math.floor(x.hue * 10), midi = (high ? 57 : 36) + Math.max(-1, Math.round((14 - x.r) / 10 * 12 / 12)) * 12 + scale[step % 5]! + (step > 4 ? 12 : 0);
    const o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner();
    o.type = x.aqua > 0.55 ? 'sine' : 'triangle'; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    p.pan.value = Math.max(-0.9, Math.min(0.9, (x.x - ear.x) / ear.radius));
    const len = high ? 0.7 : 1.4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((high ? 0.16 : 0.1) * near, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    o.connect(g).connect(p).connect(this.out); o.start(t); o.stop(t + len);
  }
  /** Volume real a sair, para testes. */
  get running(): boolean { return this.ctx.state === 'running'; }
  stop(): void { clearInterval(this.timer); void this.ctx.close(); }
}
