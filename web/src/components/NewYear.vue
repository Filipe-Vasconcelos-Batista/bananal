<script setup lang="ts">
/** A passagem de ano, por cima de qualquer página, sem tapar os botões (ver newyear.ts). */
import { nextTick, onMounted, onUnmounted, ref } from 'vue';
import { burst, COUNT, fly, scene, sinceMidnight, type Spark } from '../newyear';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, trial = new URLSearchParams(location.search).has('passagem'), began = performance.now();
const since = () => trial ? (performance.now() - began) / 1000 - COUNT : sinceMidnight(new Date());
const year = (() => { const d = new Date(); return trial || d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(); })();
const now = ref<ReturnType<typeof scene>>(null), cv = ref<HTMLCanvasElement | null>(null); let clock = 0, raf = 0, was = 0, next = 0, sparks: Spark[] = [];
function look() {
  const s = scene(since()), had = now.value; if (JSON.stringify(s) !== JSON.stringify(had)) now.value = s;
  if ((s === 'voto' || s === 'fogo') && !raf && !still) nextTick(() => { was = performance.now(); raf = requestAnimationFrame(draw); });
}
function draw(t: number) {
  const c = cv.value; if (!c || !now.value) { raf = 0; sparks = []; return; } raf = requestAnimationFrame(draw);
  const dt = Math.min(0.05, (t - was) / 1000); was = t; const k = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
  if (t > next && !document.hidden && sparks.length < 400) { sparks.push(...burst(w * (0.12 + 0.76 * Math.random()), h * (0.1 + 0.38 * Math.random()), Math.min(w, h) * (0.35 + 0.25 * Math.random()), Math.random)); next = t + (now.value === 'voto' ? 350 : 900) * (0.6 + 0.8 * Math.random()); }
  sparks = fly(sparks, dt); const g = c.getContext('2d')!; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.lineWidth = Math.max(3, Math.min(w, h) / 130);
  for (const s of sparks) { g.globalAlpha = 1 - (s.age / s.life) ** 2; g.strokeStyle = s.colour; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 0.13, s.y - s.vy * 0.13); g.stroke(); }
}
onMounted(() => { look(); clock = window.setInterval(look, 200); }); onUnmounted(() => { clearInterval(clock); cancelAnimationFrame(raf); });
</script>
<template>
  <div v-if="now" class="newyear"><canvas ref="cv" aria-hidden="true" /><p v-if="typeof now === 'object'" class="tally" aria-hidden="true">{{ now.count }}</p><p v-else-if="now === 'voto'" role="status">Feliz {{ year }}!</p></div>
</template>
<style>
.newyear { position: fixed; inset: 0; z-index: 90; pointer-events: none; display: grid; place-items: center; } .newyear canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.newyear p { position: relative; font: 400 clamp(2.6rem, 12vw, 7rem)/1 'Bowlby One', sans-serif; color: var(--yellow); background: var(--blue); padding: .5em .9em .46em; border-radius: 50%; box-shadow: inset 0 0 0 5px var(--blue), inset 0 0 0 8px var(--white); text-align: center; } .newyear .tally { font-variant-numeric: tabular-nums; }
</style>
