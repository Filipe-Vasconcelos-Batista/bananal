<script setup lang="ts">
/** O filme do mundo na televisão: a terra, a floresta e os bichos desde a primeira folha do atlas até hoje, em meio minuto. No fim volta sozinho ao que se passa agora. */
import { onMounted, onUnmounted, ref } from 'vue';
import { paintRelief } from '../atlas';
import { frames, many, openSheet, sums, type Scene } from '../decades';
import { paintBeings } from '../draw';
import { api } from '../net';
import { yearOf } from '../river';
import { globe } from '../round';
import { LAP, lens, wrapUp, type Lens } from '../sphere';
export interface Reel { year: number; text: string; part: number }
const emit = defineEmits<{ close: []; year: [now: Reel] }>();
const K = 3, MOST = 70, still = matchMedia('(prefers-reduced-motion: reduce)').matches, PACE = still ? 2500 : 450, cv = ref<HTMLCanvasElement>(), said = ref('A abrir o filme…');
const sheet = document.createElement('canvas'); let timer = 0, gone = false, took = 0;
const open = async (t: number): Promise<Scene> => { const r = await fetch(`/api/atlas/folha?quando=${t}`); if (!r.ok) throw new Error(`HTTP ${r.status}`); return openSheet(await r.arrayBuffer()); };
const wait = (ms: number) => new Promise<void>((ok) => { timer = window.setTimeout(ok, ms); });
/** Num mundo que dá a volta, o filme passa numa bola a rodar. Se a televisão for lenta, a bola tem menos pontos. */
const ball = !!globe.w; let skin: ImageData | null = null, round: Lens | null = null, img: ImageData | null = null, size = 600, slow = 0, frame = 0;
function roll(now: number): void {
  frame = requestAnimationFrame(roll); const c = cv.value; if (!c || !skin) return; if (c.width !== size || !round || !img) { c.width = c.height = size; round = lens(size, 0.3); img = c.getContext('2d')!.createImageData(size, size); }
  const from = performance.now(); wrapUp(img.data, round, skin.data, skin.width, skin.height, still ? 0.5 : -now / 1000 / LAP); c.getContext('2d')!.putImageData(img, 0, 0); slow = slow * 0.8 + (performance.now() - from) * 0.2; if (slow > 40 && size > 240) { size = Math.round(size * 0.7); slow = 0; }
}
function paint(s: Scene): void {
  const c = ball ? sheet : cv.value; if (!c || !s.relief) return; if (c.width !== s.tw * K) { c.width = s.tw * K; c.height = s.th * K; } const g = c.getContext('2d')!, img = g.createImageData(c.width, c.height);
  paintRelief(img, s.relief, s.sea, s.tw, s.th, K, s.grass, s.cover); g.putImageData(img, 0, 0); paintBeings(g, s, K, ball ? 2.6 : 4); if (ball) { skin = g.getImageData(0, 0, c.width, c.height); if (!frame) frame = requestAnimationFrame(roll); }
}
const show = (s: Scene, part: number): void => { const n = sums(s); said.value = ''; paint(s); emit('year', { year: yearOf(s.tick), part, text: `${n.terra ?? 0}% de terra, ${many(n.arvores ?? 0, 'árvore', 'árvores')}, ${many(n.bichos, 'bicho', 'bichos')}` }); };
onMounted(async () => {
  try {
    const all = (await api<{ folhas: number[] }>('atlas')).folhas, t = frames(all, MOST); if (t.length < 3) { said.value = 'Este mundo ainda é novo demais para ter um filme.'; await wait(5000); emit('close'); return; }
    // Segue o relógio e não as imagens: numa televisão lenta salta algumas, e o filme dura o mesmo.
    let s = await open(t[0]!), i = 0; const began = performance.now() + 1500; if (gone) return;
    for (;;) {
      show(s, (s.tick - t[0]!) / (t.at(-1)! - t[0]!)); if (i >= t.length - 1) break; const from = performance.now(); i = Math.min(t.length - 1, Math.max(i + 1, Math.floor((from + took - began) / PACE)));
      s = await open(t[i]!); if (gone) return; took = took * 0.6 + (performance.now() - from) * 0.4; await wait(Math.max(40, began + i * PACE - performance.now())); if (gone) return;
    }
    await wait(6000);
  } catch { said.value = 'Não consegui passar o filme nesta televisão.'; await wait(5000); }
  if (!gone) emit('close');
});
onUnmounted(() => { gone = true; clearTimeout(timer); cancelAnimationFrame(frame); });
</script>
<template>
  <div :class="['tv-film', { ball: ball }]"><canvas ref="cv" role="img" aria-label="O filme do mundo" /><p v-if="said" class="tv-off" role="status">{{ said }}</p></div>
</template>
<style>
.tv-film { position: absolute; inset: 0; background: var(--ink); } .tv-film canvas { display: block; width: 100%; height: 100%; object-fit: contain; } .tv-film.ball canvas { padding: 3%; }
.tv-reel h1 { font: 400 3.6rem/1.05 'Bowlby One', sans-serif !important; color: var(--yellow); font-variant-numeric: tabular-nums; } .tv-reel .bar-of { display: block; height: .5rem; margin: 1rem 0; border-radius: 4px; background: rgba(255, 253, 245, .2); overflow: hidden; } .tv-reel .bar-of i { display: block; height: 100%; background: var(--yellow); }
</style>
