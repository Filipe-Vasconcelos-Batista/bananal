<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { drawSticker } from '../sticker';
import type { Look } from '../net';
const p = defineProps<{ look: Look; size?: number; grow?: number }>();
const cv = ref<HTMLCanvasElement>();
function paint() {
  const c = cv.value; if (!c) return;
  const w = p.size ?? 56, h = w * 0.78, d = 2; c.width = w * d; c.height = h * d; c.style.width = `${w}px`; c.style.height = `${h}px`;
  const g = c.getContext('2d')!; g.scale(d, d); g.translate(w / 2, h / 2);
  drawSticker(g, p.look, w, p.grow);
}
onMounted(paint); watch(() => [p.look.hue, p.look.size, p.look.pattern, p.look.diet, p.look.aqua, p.look.wings, p.look.shell, p.look.teeth, p.look.night, p.look.dive, p.look.neck, p.look.dig, p.look.legs, p.look.mane, ...[p.look.shape ?? []].flat(), ...(p.look.kit ?? []), p.size].map((v) => (v ?? 0).toFixed(2)).join(), paint);
</script>
<template><canvas ref="cv" class="sticker" aria-hidden="true" /></template>
