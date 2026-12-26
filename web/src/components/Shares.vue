<script setup lang="ts">
import { computed } from 'vue';
import { H, W, when, type Key } from '../chart';
import type { Stat } from '../net';
import { LINES, type Spring } from '../springs';
/** A parte de cada fonte ao longo do tempo: faixas empilhadas que enchem sempre até cima. O que sobra em cima veio de fora. */
const p = defineProps<{ rows: Stat[]; springs: Spring[]; hover: number | null }>(), emit = defineEmits<{ hover: [number | null] }>();
const keys = computed(() => p.springs.map((_, i) => `linha${i + 1}` as Key)), seen = computed(() => p.rows.filter((r) => r.linha1 !== null));
const a = computed(() => p.rows[0]!.tick), d = computed(() => Math.max(1, p.rows.at(-1)!.tick - a.value)), at = computed(() => p.rows[p.hover ?? p.rows.length - 1]!), x = (t: number) => (t - a.value) / d.value * W;
const bands = computed(() => keys.value.map((_, k) => {
  const low = (r: Stat, n: number) => { let s = 0; for (let i = 0; i < n; i++) s += r[keys.value[i]!] ?? 0; return H - Math.min(100, s) / 100 * H; }, v = seen.value;
  return v.length ? `M${v.map((r) => `${x(r.tick).toFixed(1)} ${low(r, k + 1).toFixed(1)}`).join('L')}L${[...v].reverse().map((r) => `${x(r.tick).toFixed(1)} ${low(r, k).toFixed(1)}`).join('L')}Z` : '';
}));
const pct = (r: Stat, i: number) => { const v = r[keys.value[i]!]; return v === null ? 'sem medida' : `${v}%`; };
function move(e: PointerEvent) {
  const b = (e.currentTarget as Element).getBoundingClientRect(), t = a.value + (e.clientX - b.left) / b.width * d.value; let best = 0;
  p.rows.forEach((r, i) => { if (Math.abs(r.tick - t) < Math.abs(p.rows[best]!.tick - t)) best = i; }); emit('hover', best);
}
function key(e: KeyboardEvent) { const by = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!by) return; e.preventDefault(); emit('hover', Math.max(0, Math.min(p.rows.length - 1, (p.hover ?? p.rows.length - 1) + by))); }
</script>
<template>
  <figure class="chart shares">
    <figcaption>De que fonte descendem</figcaption>
    <ul><li v-for="(s, i) in springs" :key="s.name"><i :style="{ background: LINES[i] }" /><span>{{ s.name }}</span><b>{{ pct(at, i) }}</b></li></ul>
    <svg :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none" role="img" tabindex="0" :aria-label="`De que fonte descendem, ${when(at.tick)}: ${springs.map((s, i) => `${s.name} ${pct(at, i)}`).join(', ')}.`" @pointermove="move" @pointerleave="emit('hover', null)" @keydown="key" @blur="emit('hover', null)">
      <path v-for="(b, i) in bands" :key="i" :d="b" :fill="LINES[i]" class="part" /><line v-if="hover !== null" :x1="x(at.tick)" :x2="x(at.tick)" y1="0" :y2="H" class="cross" />
    </svg>
    <div class="scale"><span>{{ when(rows[0]!.tick) }}</span><b v-if="hover !== null">{{ when(at.tick) }}</b><span v-else>de 0 a 100</span><span>{{ when(rows.at(-1)!.tick) }}</span></div>
    <p class="quiet">Em cada 100 bichos, os que descendem de cada fonte, contados pela linha das mães. Uma linha que cresce não prova que seja melhor: pode ter tido mais sorte, ou mais mar por perto.</p>
  </figure>
</template>
