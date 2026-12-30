<script setup lang="ts">
/** O mundo como uma bola a rodar, no ano que se escolher. Só para os que dão a volta. */
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import { bytesOf, landShare, paintRelief, type Sheet } from './atlas';
import { paintBeings } from './draw';
import { api } from './net';
import { yearOf } from './river';
import { LAP, lens, wrapUp, type Lens } from './sphere';
const K = 4, SIZE = 720, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = ref<HTMLCanvasElement>(), ticks = ref<number[]>([]), at = ref(0), page = shallowRef<Sheet | null>(null), round = ref<boolean | null>(null), ilha = ref(''), failed = ref(false), playing = ref(false), turning = ref(!still);
let skin: ImageData | null = null, ball: Lens | null = null, img: ImageData | null = null, facing = 0, was = 0, frame = 0, timer = 0, asked = 0, dirty = true, held: number | null = null;
const relief = shallowRef<Uint8Array>(new Uint8Array(0)), land = computed(() => page.value ? Math.round(landShare(relief.value, page.value.sea) * 100) : 0);
async function read(i: number): Promise<void> {
  const t = ticks.value[i]; if (t === undefined) return; const mine = ++asked;
  try { const s = await api<Sheet>(`atlas?quando=${t}`); if (mine !== asked) return; relief.value = bytesOf(s.relief); dress(s); page.value = s; failed.value = false; } catch { if (mine === asked) failed.value = true; }
}
/** Faz a pele: a terra desse ano, as árvores e quem lá vivia. */
function dress(s: Sheet): void {
  const c = document.createElement('canvas'); c.width = s.tw * K; c.height = s.th * K; const g = c.getContext('2d', { willReadFrequently: true })!, m = g.createImageData(c.width, c.height);
  paintRelief(m, relief.value, s.sea, s.tw, s.th, K, null, s.cover ? bytesOf(s.cover) : null); g.putImageData(m, 0, 0); paintBeings(g, s, K, 2.6); skin = g.getImageData(0, 0, c.width, c.height); dirty = true;
}
function tick(now: number): void {
  frame = requestAnimationFrame(tick); const dt = Math.min(0.1, (now - was) / 1000); was = now; if (turning.value && held === null) { facing -= dt / LAP; dirty = true; }
  const c = cv.value; if (!dirty || !skin || !c) return; dirty = false; const g = c.getContext('2d')!; ball ??= lens(SIZE, 0.3); img ??= g.createImageData(SIZE, SIZE); wrapUp(img.data, ball, skin.data, skin.width, skin.height, facing); g.putImageData(img, 0, 0);
}
onMounted(async () => {
  document.title = 'O mundo como um globo';
  try { const r = await api<{ folhas: number[]; volta?: boolean; ilha?: string }>('atlas'); ilha.value = r.ilha ?? ''; round.value = !!r.volta; if (!r.volta) return; ticks.value = r.folhas; at.value = Math.max(0, r.folhas.length - 1); await read(at.value); frame = requestAnimationFrame(tick); } catch { failed.value = true; }
});
onUnmounted(() => { cancelAnimationFrame(frame); clearTimeout(timer); });
watch(at, (i) => { if (!playing.value) void read(i); });
async function next(): Promise<void> { if (!playing.value) return; if (at.value >= ticks.value.length - 1) { playing.value = false; return; } at.value++; await read(at.value); timer = window.setTimeout(next, 160); }
function play(): void { playing.value = !playing.value; clearTimeout(timer); if (playing.value) { if (at.value >= ticks.value.length - 1) at.value = -1; void next(); } }
function drag(e: PointerEvent): void { if (held === null) return; facing -= (e.clientX - held) / cv.value!.clientWidth / Math.PI; held = e.clientX; dirty = true; }
function key(e: KeyboardEvent): void { const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (d) { e.preventDefault(); facing += d / 24; dirty = true; } }
</script>
<template>
  <main class="ball">
    <nav><a href="/">Voltar à ilha</a></nav>
    <h1>{{ ilha === 'pelago' ? 'Pélago' : ilha ? ilha[0]!.toUpperCase() + ilha.slice(1) : 'O globo' }}</h1>
    <p v-if="failed" role="status">Não consegui abrir este ano.</p>
    <p v-if="round === false">Este mundo acaba a leste e a oeste, por isso não cabe numa bola.</p>
    <p v-else-if="!page && !failed" role="status">A enrolar o mapa…</p>
    <template v-if="page">
      <canvas ref="cv" :width="SIZE" :height="SIZE" tabindex="0" role="img" :aria-label="`O mundo no ano ${yearOf(page.tick)}, visto como uma bola: ${land}% de terra. As setas rodam-no.`" @pointerdown="(e) => { held = e.clientX; cv!.setPointerCapture(e.pointerId); }" @pointermove="drag" @pointerup="held = null" @pointercancel="held = null" @keydown="key" />
      <p class="facts"><b>Ano {{ yearOf(page.tick) }}</b><span>{{ land }}% de terra</span><span>{{ page.trees.length }} árvores</span></p>
      <input v-model.number="at" type="range" min="0" :max="Math.max(0, ticks.length - 1)" :disabled="ticks.length < 2" aria-label="Ano" :aria-valuetext="`Ano ${yearOf(ticks[at] ?? 0)}`" @pointerdown="playing = false">
      <p class="do"><button @click="play">{{ playing ? 'Parar os anos' : 'Passar os anos' }}</button><button :aria-pressed="turning" @click="turning = !turning">{{ turning ? 'Parar a bola' : 'Rodar a bola' }}</button></p>
      <details><summary>O que é isto?</summary><p>É o mapa deste mundo enrolado numa bola. A leste e a oeste os lados são o mesmo sítio, e quem sai por um entra pelo outro. As margens só foram ligadas com o mundo já velho, e nos anos de antes pode ver-se a costura. A norte e a sul o mapa ainda acaba: quem lá vive não passa por cima do polo. Perto deles a terra parece mais estreita do que é.</p></details>
    </template>
  </main>
</template>
<style>
main.ball { min-height: 100vh; overflow: visible; padding: 20px 20px 80px; display: flex; flex-direction: column; align-items: center; gap: 12px; color: var(--white); background: var(--ink); } html:has(main.ball), html:has(main.ball) body, html:has(main.ball) #app { height: auto; overflow: visible; background: var(--ink); }
.ball nav { align-self: flex-start; } .ball a { color: var(--white); font-weight: 600; } .ball h1 { font: 400 clamp(2rem, 8vw, 3.2rem)/1 'Bowlby One', sans-serif; color: var(--yellow); }
.ball canvas { width: min(92vw, 62vh, 720px); aspect-ratio: 1; touch-action: pan-y; cursor: grab; border-radius: 50%; } .ball canvas:active { cursor: grabbing; }
.ball .facts { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 20px; font-variant-numeric: tabular-nums; } .ball input { width: min(92vw, 560px); accent-color: var(--yellow); min-height: 32px; }
.ball .do { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; } .ball button { background: var(--white); color: var(--ink); font-weight: 600; padding: 11px 18px; border-radius: 6px; } .ball details { max-width: 56ch; } .ball summary { cursor: pointer; font-weight: 600; text-align: center; padding: 8px 0; }
</style>
