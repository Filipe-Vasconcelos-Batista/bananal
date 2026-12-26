<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { NO, think } from '../brain';
import { drawCritter } from '../draw';
import { state, type Bicho } from '../net';
import { breathe, paceOf } from '../stamina';
import { FRUIT } from '../taste';
/** Corre no browser uma cópia do cérebro do bicho, num mundo de brincar: nada disto toca na ilha. */
const props = defineProps<{ b: Bicho }>();
const W = 360, H = 270, S = 0.8, cv = ref<HTMLCanvasElement>();
type Key = 'fruta' | 'carne' | 'outro';
// A comida começa onde ele a consegue ver, um pouco de lado, para ter de virar.
const breath = props.b.breath, near = Math.min(170, props.b.sight * 0.65), side = Math.min(0.55, props.b.fov * 0.6);
const things = reactive<Record<Key, { on: boolean; x: number; y: number; label: string }>>({
  fruta: { on: true, x: near * Math.cos(side), y: -near * Math.sin(side), label: 'Fruta ou alga' }, carne: { on: false, x: 100, y: 80, label: 'Carne' }, outro: { on: false, x: 150, y: 10, label: 'Bicho grande' },
});
const energy = ref(0.4), night = ref(false), wet = ref(props.b.genes[5]! > 0.5), red = ref(false), brain = ref(props.b.weights);
watch(() => props.b.id, () => { brain.value = props.b.weights; });
/** Até onde vê ao meio-dia ou à meia-noite: os olhos de noite trocam uma coisa pela outra. */
const reach = (dark: boolean) => props.b.sight * (dark ? props.b.night?.midnight ?? 0.45 : props.b.night?.noon ?? 1);
const clamp = (v: number, a: number, z: number) => Math.max(a, Math.min(z, v));
const run = computed(() => {
  const w = brain.value, g = props.b.genes, light = night.value ? 0 : 1, range = reach(night.value), cosFov = Math.cos(props.b.fov), inp = new Float64Array(props.b.inputs.length), thirst = state.hello?.inputs.indexOf('sede') ?? -1, hid = new Float64Array(props.b.hidden.length), out = new Float32Array(NO), path = [[0, 0]];
  let x = 0, y = 0, a = 0, v = 0, wind = 1, bites = 0, ate: Key | null = null, saw = false;
  const put = (o: number, t: { x: number; y: number; on: boolean }) => { if (!t.on) return false; const dx = t.x - x, dy = t.y - y, d = Math.hypot(dx, dy) + 1e-6, c = Math.cos(a), s = Math.sin(a); if (d > range || (dx * c + dy * s) / d < cosFov && d > 20) return false; inp[o] = 1 - d / range; inp[o + 1] = (dy * c - dx * s) / d; inp[o + 2] = (dx * c + dy * s) / d; return true; };
  for (let t = 0; t < 300; t++) {
    if (t % 2 === 0) {
      inp.fill(0); inp[0] = 1; inp[1] = energy.value; inp[2] = 1; inp[3] = light; if (put(4, things.fruta)) { inp[7] = wet.value ? -1 : 0.5; if (props.b.taste && !wet.value) inp[21] = props.b.taste.likes[red.value ? 1 : 0]!; saw = true; } if (put(8, things.carne)) saw = true;
      if (put(11, things.outro)) saw = true, inp[14] = clamp((14 - props.b.r) / 6, -1, 1);
      inp[19] = out[5]!; inp[20] = out[6]!; if (breath) inp[16] = 1 - wind; if (props.b.water && thirst > 0) inp[thirst] = 1 - props.b.water.left;
      if (wet.value) inp[17] = inp[18] = 1;
      think(w, inp, hid, out);
    }
    // Onde correr cansa, começa com o fôlego cheio.
    const force = Math.max(0, out[0]!), pace = breath ? paceOf(breath, wind) : 1; if (breath) wind = breathe(wind, force, breath.lasts);
    a += out[1]! * 0.16; const wing = props.b.flight ? g[12]! : 0, m = (props.b.flight && props.b.flight.lift >= 1 && force > 0.5 && energy.value > 0.15 ? 1 : wet.value ? 0.25 + 0.75 * g[5]! * (1 - 0.5 * wing) : 1 - 0.55 * g[5]!) * (props.b.armour?.pace ?? 1); v += (force * props.b.vmax * (wet.value ? props.b.buoy?.pace ?? 1 : 1) * m * pace - v) * 0.2; x += Math.cos(a) * v; y += Math.sin(a) * v; path.push([x, y]);
    if (out[2]! > 0.3) bites++;
    for (const k of ['fruta', 'carne'] as const) if (things[k].on && Math.hypot(things[k].x - x, things[k].y - y) < props.b.r + 5) ate = k;
    if (ate) break;
  }
  return { saw, path, a, x, y, ate, bites, dist: Math.hypot(x, y), other: things.outro.on ? Math.hypot(things.outro.x - x, things.outro.y - y) - Math.hypot(things.outro.x, things.outro.y) : 0 };
});
const verdict = computed(() => {
  const r = run.value, s: string[] = [];
  if (r.ate) s.push(`Chega à ${r.ate === 'carne' ? 'carne' : wet.value ? 'alga' : 'banana'} em ${(r.path.length / 30).toFixed(1).replace('.', ',')} segundos`); else if (r.dist < 12) s.push(r.saw ? 'Vê, mas não sai do sítio' : 'Não vê nada e fica à espera'); else s.push(things.fruta.on || things.carne.on ? 'Anda, mas não chega à comida' : 'Anda por aí');
  if (things.outro.on) s.push(r.other > 40 ? 'afasta-se do outro' : r.other < -40 ? 'aproxima-se do outro' : 'não liga ao outro');
  if (r.bites > r.path.length / 3) s.push('vai de boca aberta para morder');
  return `${s.join(', ')}.`;
});
function draw() {
  const c = cv.value; if (!c) return; const g = c.getContext('2d')!; c.width = W * 2; c.height = H * 2; g.scale(2, 2);
  g.fillStyle = wet.value ? (night.value ? '#1c4a6b' : '#5cb8cf') : night.value ? '#3d6157' : '#86bb58'; g.fillRect(0, 0, W, H); g.translate(W / 2, H / 2); g.scale(S, S);
  const range = reach(night.value); g.fillStyle = 'rgba(255,253,245,.22)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, range, -props.b.fov, props.b.fov); g.fill();
  const r = run.value; g.strokeStyle = '#10213f'; g.lineWidth = 2.5; g.setLineDash([2, 6]); g.lineCap = 'round'; g.beginPath(); r.path.forEach(([x, y], i) => i ? g.lineTo(x!, y!) : g.moveTo(x!, y!)); g.stroke(); g.setLineDash([]);
  if (things.fruta.on && wet.value) { g.fillStyle = '#0d5a52'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(things.fruta.x + s * 4, things.fruta.y, 4, 11, -s * 0.5, 0, 7); g.fill(); } }
  else if (things.fruta.on) { g.strokeStyle = FRUIT[red.value ? 1 : 0][1]; g.lineWidth = 6; g.beginPath(); g.arc(things.fruta.x, things.fruta.y - 5, 10, 0.35, 2.5); g.stroke(); }
  if (things.carne.on) { g.fillStyle = '#c9403a'; g.beginPath(); g.arc(things.carne.x, things.carne.y, 8, 0, 7); g.fill(); g.fillStyle = '#ffe9df'; g.beginPath(); g.arc(things.carne.x - 2, things.carne.y - 2, 3, 0, 7); g.fill(); }
  if (things.outro.on) { g.save(); g.translate(things.outro.x, things.outro.y); g.rotate(Math.PI); drawCritter(g, { hue: 0.02, size: 1, diet: 0.8, aqua: 0, pattern: 0.9 }, 16, 0.5); g.restore(); }
  const q = props.b.genes, look = { size: q[0]!, diet: q[4]!, aqua: q[5]!, hue: q[8]!, pattern: q[9]!, wings: props.b.flight ? q[12]! : 0, shell: props.b.armour?.shell ?? 0, teeth: props.b.armour?.teeth ?? 0, dive: props.b.depths?.dive ?? 0, mane: props.b.display?.mane ?? 0, shape: props.b.shape?.v, dig: props.b.burrow?.claws ?? 0, kit: props.b.attacks?.genes, night: props.b.night?.gene, neck: props.b.leaves?.neck, legs: props.b.sea?.legs };
  g.save(); g.globalAlpha = 0.4; g.translate(r.x, r.y); g.rotate(r.a); drawCritter(g, look, props.b.r * 1.2, 0.5); g.restore(); drawCritter(g, look, props.b.r * 1.2, 0.5);
}
onMounted(draw); watch([run, night, wet, red], draw, { flush: 'post' });
let held: Key | null = null;
const at = (e: PointerEvent) => { const b = cv.value!.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width * W - W / 2) / S, y: ((e.clientY - b.top) / b.height * H - H / 2) / S }; };
function down(e: PointerEvent) { const p = at(e); let best = 45; held = null; for (const k of Object.keys(things) as Key[]) { const d = Math.hypot(things[k].x - p.x, things[k].y - p.y); if (things[k].on && d < best) { best = d; held = k; } } if (held) cv.value!.setPointerCapture(e.pointerId); }
function move(e: PointerEvent) { if (!held) return; const p = at(e); things[held].x = clamp(p.x, -W / 2 / S + 10, W / 2 / S - 10); things[held].y = clamp(p.y, -H / 2 / S + 10, H / 2 / S - 10); }
onUnmounted(() => { held = null; });
</script>
<template>
  <section aria-labelledby="lab">
    <h2 id="lab">Experimenta o cérebro</h2>
    <p class="quiet">Arrasta as coisas e vê por onde iria nos próximos dez segundos. É uma cópia: na ilha não acontece nada.</p>
    <canvas ref="cv" class="lab" role="img" :aria-label="verdict" @pointerdown="down" @pointermove="move" @pointerup="held = null" @pointercancel="held = null" />
    <p aria-live="polite"><strong>{{ verdict }}</strong></p>
    <div class="options"><label v-for="t in things" :key="t.label" class="check"><input v-model="t.on" type="checkbox" /> {{ t.label }}</label><label class="check"><input v-model="night" type="checkbox" /> Noite</label><label class="check"><input v-model="wet" type="checkbox" /> Na água</label><label v-if="b.taste" class="check"><input v-model="red" type="checkbox" /> Fruta vermelha</label></div>
    <label class="slide">Energia <input v-model.number="energy" type="range" min="0.05" max="1" step="0.05" /></label>
  </section>
</template>
