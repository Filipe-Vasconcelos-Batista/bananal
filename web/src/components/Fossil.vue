<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { CELL, drawFossil } from '../museum';
import type { Look } from '../net';
const p = defineProps<{ look: Look; size: number; amber: boolean }>(), cv = ref<HTMLCanvasElement>();
function paint() {
  const c = cv.value; if (!c) return;
  const w = p.size, h = w * CELL, d = 2; c.width = w * d; c.height = h * d; c.style.width = `${w}px`; c.style.height = `${h}px`;
  const g = c.getContext('2d')!; g.scale(d, d); drawFossil(g, p.look, w, h, d, p.amber);
}
onMounted(paint); watch(() => [...Object.values(p.look), p.size, p.amber].join(), paint);
</script>
<template><canvas ref="cv" aria-hidden="true" /></template>
