import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { test } from 'node:test';
import { Camera, inside, path, type Pose } from '../src/camera.ts';
import { crowd, Director, doing, type Scene, type Shot } from '../src/director.ts';
import type { Bicho, Critter, Entry } from '../src/net.ts';
import { dateOf, narrate } from '../../server/src/chronicle.ts';
import { H, SEA, TH, TILE, TW, W } from '../../server/src/engine/config.ts';
import { G } from '../../server/src/engine/genome.ts';
import { tileAt } from '../../server/src/engine/terrain.ts';
import { World } from '../../server/src/engine/world.ts';

const BEAT = 200;
let ill = 0;
/** Uma ilha verdadeira, vista como o browser a vê. */
class Island {
  w: World; now = 1000; speed: number; entries: Entry[] = []; follow = 0; owed = 0; notables: Scene['notables'] = null;
  constructor(w: World, speed: number) { this.w = w; this.speed = speed; w.events.length = 0; this.add({ type: 'princípio', title: 'No princípio', text: 'Uma ilha.', weight: 3, ref: null }); }
  add(e: Omit<Entry, 'id' | 'tick' | 'date'>): void { this.entries.unshift({ ...e, id: (this.entries[0]?.id ?? 0) + 1, tick: this.w.tick, date: dateOf(this.w.tick) }); this.entries.length = Math.min(this.entries.length, 400); }
  scene(): Scene {
    const w = this.w, critters = new Map<number, Critter>();
    for (const c of w.creatures) critters.set(c.id, { id: c.id, x: c.x, y: c.y, a: c.a, r: c.r, hue: 0, pattern: 0, diet: c.genome[G.diet]!, aqua: c.genome[G.aqua]!, energy: c.energy / c.emax, biting: false, hurt: false, named: !!c.name, ill: c.plague ? 1 : 0, glow: Math.max(0, c.out[4]!), species: c.species });
    const food = new Float32Array(w.nf * 4); for (let i = 0; i < w.nf; i++) food[i * 4 + 2] = w.fk[i]!;
    const top = [...w.species.values()].filter((s) => s.recognised).sort((a, b) => b.count - a.count);
    return {
      now: this.now, frame: { at: 0, tick: w.tick, critters, food, nf: w.nf }, entries: this.entries, trees: w.trees.flatMap((t) => [t.x, t.y]), notables: this.notables,
      status: { tick: w.tick, date: dateOf(w.tick), season: w.season, light: w.light, weather: w.weather, speed: this.speed, pop: w.creatures.length, gen: w.maxGen, born: w.everBorn, trees: w.trees.length, tps: 0, species: top.slice(0, 12).map((s) => ({ id: s.id, name: s.name, count: s.count, ...w.portrait(s.id) })), speciesTotal: top.length },
      bicho: this.follow ? w.inspect(this.follow) as Bicho | null : null, lost: !!this.follow && !w.inspect(this.follow), wet: (x, y) => w.terrain.elevation[tileAt(x, y)]! <= SEA,
    };
  }
  beat(): void {
    this.now += BEAT; this.owed += BEAT / 1000 * 30 * this.speed;
    while (this.owed >= 1) { this.w.step(); this.owed--; for (const e of this.w.events) { const n = narrate(e); if (n) this.add(n); } this.w.events.length = 0; }
    if (this.now % 6000 < BEAT) this.notables = this.w.notables();
  }
}
/** Sorteio sempre igual, para as falhas se poderem repetir. */
const dice = (n: number) => () => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((n ^ (n >>> 13)) >>> 0) / 4294967296; };
/** Criar este mundo leva quase um minuto e dá sempre o mesmo. Com MUNDO_PRONTO, um ficheiro que quem corre as provas em partes só faz uma vez por versão do motor, lê-se em vez de se criar. */
const READY = process.env.MUNDO_PRONTO, grown = (() => { if (READY && existsSync(READY)) return readFileSync(READY, 'utf8'); const w = new World(7); while (w.tick < 14400 * 2.2) { w.step(); w.events.length = 0; } const c = w.creatures[5]!; w.apply({ type: 'name', id: c.id, name: 'Pipoca' }); const all = JSON.stringify(w.save()); if (READY) writeFileSync(READY, all); return all; })();
const island = (speed: number) => new Island(World.load(JSON.parse(grown)), speed);

function watch(speed: number, seconds: number, each?: (i: Island, d: Director) => void) {
  const i = island(speed), d = new Director(dice(speed + 5), () => 3500), shots: { shot: Shot; from: number; to: number }[] = [], said: { title: string; text: string }[] = []; let key = '';
  for (let t = 0; t < seconds * 1000; t += BEAT) {
    i.beat(); each?.(i, d); const s = i.scene(); d.step(s); const now = d.shot!, c = d.caption;
    if (shots.at(-1)?.shot !== now) { shots.push({ shot: now, from: i.now, to: i.now }); i.follow = now.id; }
    shots.at(-1)!.to = i.now;
    if (c?.text && c.key !== key) { key = c.key; said.push({ title: c.title, text: c.text }); }
    if (c) for (const x of [c.title, c.sub, c.text]) assert.doesNotMatch(x, /undefined|NaN|null|Infinity|\b1 (crias|refeições|presas|bichos|vivos)\b/, x);
    if (now.id && c && !now.died && !now.entry) {
      // O que a legenda afirma confere com o mundo.
      const b = i.w.byId.get(now.id)!; assert.equal(c.title, s.bicho!.name);
      const k = /[Tt]eve (\d+|uma) cria/.exec(c.text); if (k) assert.equal(k[1] === 'uma' ? 1 : +k[1]!, b.kids);
      const a = /^(?:Tem|Já viveu|Nasceu há) (\d+) dias\.$/.exec(c.text); if (a) assert.equal(+a[1]!, Math.floor((i.w.tick - b.born) / 1200));
      if (c.text.startsWith('Está doente')) { ill++; assert.ok(b.plague); }
      if (c.text === 'Está na água.') assert.ok(s.wet(b.x, b.y));
      if (c.text === 'Quem o gerou já morreu.') assert.ok(!i.w.byId.has(b.parent));
    }
  }
  if (process.env.LEGENDAS) console.log(`--- ${speed}×\n${shots.map((x) => `${x.shot.kind} ${((x.to - x.from) / 1000).toFixed(0)}s`).join(', ')}\n${said.map((x) => `${x.title}: ${x.text}`).join('\n')}`);
  for (let n = 1; n < shots.length; n++) { const a = shots[n - 1]!.shot, b = shots[n]!.shot; assert.notEqual(a.kind, b.kind); assert.ok(!b.id || a.id !== b.id); assert.notEqual(a.key, b.key); }
  return { i, d, shots, said };
}

test('dez minutos a 4×: planos variados, frases que não cansam e listas que não crescem', () => {
  const { d, shots, said } = watch(4, 600), kinds = new Set(shots.map((s) => s.shot.kind));
  assert.ok(shots.length > 25 && shots.length < 60, String(shots.length)); assert.ok(kinds.size >= 8, [...kinds].join());
  const lengths = shots.slice(0, -1).map((s) => (s.to - s.from) / 1000); assert.ok(Math.max(...lengths) < 25, String(Math.max(...lengths)));
  const times = new Map<string, number>(); for (const x of said) { const k = x.text.replace(/\d[\d\u00a0,]*/g, 'N'); times.set(k, (times.get(k) ?? 0) + 1); }
  assert.ok(said.length > 60, String(said.length)); assert.ok(times.size / said.length > 0.6, `${times.size} em ${said.length}`); assert.ok(Math.max(...times.values()) <= 5, JSON.stringify([...times].sort((a, b) => b[1] - a[1])[0]));
  for (const v of Object.values(d)) { if (Array.isArray(v)) assert.ok(v.length <= 12); if (v instanceof Map) assert.ok(v.size < 80, String(v.size)); }
});
for (const [speed, seconds] of [[0, 180], [1, 240], [16, 90], [64, 30]] as const) test(`funciona a ${speed}×`, () => { const { shots, i } = watch(speed, seconds); assert.ok(shots.length >= seconds / 25); if (!speed) assert.equal(i.w.tick, JSON.parse(grown).tick); });

test('com parasitas, diz quem está doente, e só esses', () => {
  watch(0, 200, (i, d) => { const c = i.w.byId.get(d.shot?.id ?? 0); if (c && d.shot!.n % 2) { c.plague = 1; c.key = 0.9; c.heals = i.w.tick + 600; } });
  assert.ok(ill > 0);
});
test('se o bicho morre, a legenda di-lo e o plano espera antes de sair', () => {
  let died = 0, name = '', left = 0, kept = '';
  watch(1, 240, (i, d) => {
    const t = d.shot; if (!t?.id || t.kind === 'crónica' && !died) return;
    if (!died && d.caption && i.now > t.arrive + 3000) { died = i.now; name = d.caption.title; const w = i.w, c = w.byId.get(t.id)!; w.creatures.splice(w.creatures.indexOf(c), 1); w.byId.delete(t.id); return; }
    if (died && !left) { if (t.died) kept = `${d.caption!.title}: ${d.caption!.text}`; if (i.now - died > 5000) { assert.ok(t.died, 'saiu cedo demais'); left = i.now; } }
  });
  assert.ok(died && left); assert.match(kept, new RegExp(`^${name}: .*Viveu .* e (teve|não teve) `));
});
test('a morte de um batizado conta-se com as palavras da crónica, uma só vez', () => {
  const i = island(0), d = new Director(dice(3), () => 0), pet = i.w.creatures.find((c) => c.name)!;
  i.notables = { mine: [{ id: pet.id, name: pet.name!, species: 'X', why: '' }], best: [] };
  const go = () => { i.beat(); i.notables = { mine: i.w.byId.has(pet.id) ? [{ id: pet.id, name: pet.name!, species: 'X', why: '' }] : [], best: [] }; d.step(i.scene()); i.follow = d.shot!.id; };
  for (let n = 0; n < 5000 && !(d.shot?.kind === 'batizado' && i.now > d.shot.arrive + 1000); n++) go();
  assert.equal(d.caption!.title, 'Pipoca');
  i.w.creatures.splice(i.w.creatures.indexOf(pet), 1); i.w.byId.delete(pet.id); i.add(narrate({ tick: i.w.tick, type: 'morte', data: { nome: 'Pipoca', causa: 'fome', idade: 5000, filhos: 2 } })!);
  go(); assert.equal(d.caption!.text, 'Morreu. Foi a fome. Viveu 4 dias e deixou 2 crias.');
  const shot = d.shot; for (let n = 0; n < 25; n++) go(); assert.equal(d.shot, shot);
  for (let n = 0; n < 600; n++) { go(); assert.notEqual(d.shot!.entry?.type, 'morte'); }
});
test('uma notícia nova interrompe o que havia, e o que já lá estava antes não conta', () => {
  const i = island(0), d = new Director(dice(9), () => 0); let kinds = 0;
  const go = () => { i.beat(); d.step(i.scene()); i.follow = d.shot!.id; };
  for (let n = 0; n < 400; n++) { go(); if (d.shot!.kind === 'crónica') kinds++; } assert.equal(kinds, 0);
  i.add({ type: 'extinção', title: 'Fim de Talus minor', text: 'Morreu o último.', weight: 3, ref: 99999 });
  let n = 0; while (d.shot!.kind !== 'crónica' && n++ < 200) go();
  assert.ok(n < 60, String(n)); assert.equal(d.caption!.title, 'Fim de Talus minor');
});
test('uma ilha vazia também se pode ver', () => {
  const w = new World(1, false); w.spontaneous = false; w.creatures.length = 0; w.byId.clear(); w.trees.length = 0; const i = new Island(w, 0), d = new Director(dice(1), () => 0);
  for (let n = 0; n < 500; n++) { i.beat(); d.step(i.scene()); assert.ok(d.shot); }
});
test('as palavras são as do painel, e a multidão encontra-se', () => {
  assert.equal(doing({ outputs: [0.7, 0, 0.4, 0, 0.5, 0, 0] } as unknown as Bicho), 'corre, morde e brilha');
  assert.equal(crowd([]), null); assert.equal(crowd([{ x: 5, y: 5 }, { x: 2000, y: 900 }, { x: 2010, y: 910 }])!.n, 2);
});
test('a câmara nunca dá saltos, mesmo atrás de quem corre, e não filma fora da ilha', () => {
  const vw = 1440, vh = 900, cam = new Camera({ x: 200, y: 200, zoom: 0.6 }), rnd = dice(4); let now = 0, worst = 0, was: Pose = cam.pose, zooms = 0;
  for (let n = 0; n < 12; n++) {
    let x = rnd() * W, y = rnd() * H; const zoom = 0.7 + rnd() * 3.5, ax = rnd() - 0.5, ay = rnd() - 0.5;
    const to = () => inside({ x, y, zoom }, vw, vh, W, H), took = cam.go(to(), now, vw); assert.ok(took >= 2600 && took <= 6500);
    for (let t = 0; t < took + 4000; t += 16) {
      now += 16; x += ax * 3; y += ay * 3; const p = cam.move(to(), now, vw, 0.35);
      worst = Math.max(worst, Math.hypot(p.x - was.x, p.y - was.y) * Math.min(p.zoom, was.zoom)); zooms = Math.max(zooms, Math.abs(Math.log(p.zoom / was.zoom))); was = p;
      assert.ok(Number.isFinite(p.x + p.y + p.zoom) && p.zoom > 0.2);
    }
    assert.ok(Math.hypot(was.x - to().x, was.y - to().y) * was.zoom < vw * 0.2);
  }
  assert.ok(worst < 40, `${worst} píxeis numa imagem`); assert.ok(zooms < 0.05, String(zooms));
  const same = path({ x: 1, y: 1, zoom: 1 }, { x: 1, y: 1, zoom: 2 }, vw); assert.ok(Math.abs(same.at(1).zoom - 2) < 1e-9);
  assert.equal(TW * TILE, W); assert.equal(TH * TILE, H);
});
test('quem pede um sítio fica lá até pedir outra coisa', () => {
  const i = new Island(new World(3), 1), d = new Director(() => 0.5, () => 500), go = (ms: number) => { for (let t = 0; t < ms; t += BEAT) { i.beat(); d.step(i.scene()); } }; go(2000);
  d.visit({ k: 'v1', name: 'Fornalha', note: 'a dormir', text: 'Está a dormir.', x: 700, y: 600, span: 170, fire: true }); go(3000); const n = d.shot!.n; assert.deepEqual([d.shot!.kind, d.shot!.x, d.caption!.title, d.caption!.text], ['vulcão', 700, 'Fornalha', 'Está a dormir.']);
  i.add({ type: 'extinção', title: 'Fim', text: 'Fim.', weight: 3, ref: null }); go(25_000); assert.equal(d.shot!.n, n); d.next(); go(1000); assert.notEqual(d.shot!.key, 'sítio-v1');
  d.visit({ k: 'i0', name: 'Canela', note: 'ilha', text: '', x: 300, y: 300, span: 420 }); go(3000); assert.equal(d.caption!.title, 'Canela'); assert.ok(d.caption!.text); d.look('tudo'); go(1000); assert.notEqual(d.shot!.key, 'sítio-i0');
  d.visit({ k: 'a1', name: 'Fogo', note: '', text: 'Arde.', x: 500, y: 500, span: 260, passing: true }); go(20_000); assert.equal(d.shot!.key, 'sítio-a1'); d.reset(); go(1000); assert.equal(d.shot!.key, 'sítio-a1'); assert.equal(d.focus, 'tudo'); d.done(); go(1000); assert.notEqual(d.shot!.key, 'sítio-a1');
});
