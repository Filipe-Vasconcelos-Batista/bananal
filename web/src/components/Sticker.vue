<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { drawCritter } from '../draw';
import type { Look } from '../net';
const p = defineProps<{ look: Look; size?: number }>();
const cv = ref<HTMLCanvasElement>();
function paint() {
  const c = cv.value; if (!c) return;
  const w = p.size ?? 56, h = w * 0.78, d = 2; c.width = w * d; c.height = h * d; c.style.width = `${w}px`; c.style.height = `${h}px`;
  const g = c.getContext('2d')!; g.scale(d, d); g.translate(w / 2, h / 2);
  g.fillStyle = '#1746a2'; g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); g.fill();
  g.strokeStyle = '#fffdf5'; g.lineWidth = w * 0.03; g.beginPath(); g.ellipse(0, 0, w * 0.44, h * 0.42, 0, 0, 7); g.stroke();
  g.fillStyle = '#fffdf5'; g.beginPath(); g.ellipse(0, 0, w * 0.4, h * 0.375, 0, 0, 7); g.fill();
  g.translate(w * 0.04, 0); drawCritter(g, p.look, w * (0.13 + p.look.size * 0.07), 0.6);
}
onMounted(paint); watch(() => [p.look.hue, p.look.size, p.look.pattern, p.look.diet, p.look.aqua, p.size].map((v) => (v ?? 0).toFixed(2)).join(), paint);
</script>
<template><canvas ref="cv" class="sticker" aria-hidden="true" /></template>
