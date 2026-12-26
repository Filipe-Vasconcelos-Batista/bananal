<script setup lang="ts">
import { computed } from 'vue';
import { H, height, shown, spread, trace, W, when, YEAR, type Line } from '../chart';
import type { Stat } from '../net';
/** Um gráfico ao longo do tempo, com uma só escala e até quatro linhas. */
const p = defineProps<{ title: string; note: string; rows: Stat[]; lines: Line[]; /** topo da escala; sem ele, é o maior valor */ top?: number; hover: number | null; /** anos com a terra partida */ bands: [number, number][] }>();
const emit = defineEmits<{ hover: [number | null] }>();
const a = computed(() => p.rows[0]!.tick), d = computed(() => Math.max(1, p.rows.at(-1)!.tick - a.value));
const x = (tick: number) => (tick - a.value) / d.value * W;
const max = computed(() => p.top ?? Math.max(4, ...p.rows.flatMap((r) => p.lines.map((l) => r[l.key] ?? 0))));
const at = computed(() => p.rows[p.hover ?? p.rows.length - 1]!);
const drawn = computed(() => {
  const ends = p.lines.map((l) => { const r = p.rows.findLast((r) => r[l.key] !== null); return r ? height(r[l.key]!, max.value) : H / 2; }), names = spread(ends);
  return p.lines.map((l, i) => ({ ...l, d: trace(p.rows, l.key, x, max.value), end: ends[i]!, name: names[i]! }));
});
/** Quando a medida começou muito depois da ilha, diz-se desde quando. */
const since = computed(() => { const r = p.rows.find((r) => p.lines.some((l) => r[l.key] !== null)); return r && r.tick - a.value > d.value * 0.04 ? Math.floor(r.tick / YEAR) + 1 : 0; });
function move(e: PointerEvent) {
  const b = (e.currentTarget as Element).getBoundingClientRect(), t = a.value + (e.clientX - b.left) / b.width * d.value; let best = 0;
  p.rows.forEach((r, i) => { if (Math.abs(r.tick - t) < Math.abs(p.rows[best]!.tick - t)) best = i; }); emit('hover', best);
}
function key(e: KeyboardEvent) { const by = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!by) return; e.preventDefault(); emit('hover', Math.max(0, Math.min(p.rows.length - 1, (p.hover ?? p.rows.length - 1) + by))); }
</script>
<template>
  <figure class="chart">
    <figcaption>{{ title }}</figcaption>
    <ul v-if="lines.length > 1"><li v-for="l in lines" :key="l.key" :class="l.key"><svg viewBox="0 0 24 8" aria-hidden="true"><path d="M0 4H24" class="line" /></svg><span>{{ l.label }}<small v-if="l.hint">{{ l.hint }}</small></span><strong>{{ shown(at[l.key]) }}</strong></li></ul>
    <div class="frame">
      <svg :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none" role="img" tabindex="0" :aria-label="`${title}, ${when(at.tick)}: ${lines.map((l) => `${lines.length > 1 ? `${l.label} ` : ''}${shown(at[l.key], 'sem medida')}`).join(', ')}. Escala de 0 a ${shown(max)}.`" @pointermove="move" @pointerleave="emit('hover', null)" @keydown="key" @blur="emit('hover', null)">
        <g v-for="b in bands" :key="b[0]" class="band"><rect :x="x(b[0])" y="0" :width="x(b[1]) - x(b[0])" :height="H - 2" /><line v-for="t in b" :key="t" :x1="x(t)" :x2="x(t)" y1="0" :y2="H - 2" /></g>
        <line x1="0" :x2="W" :y1="H - 2" :y2="H - 2" class="axis" /><line x1="0" :x2="W" :y1="height(max, max)" :y2="height(max, max)" class="grid" /><line x1="0" :x2="W" :y1="height(max / 2, max)" :y2="height(max / 2, max)" class="grid" />
        <path v-for="l in drawn" :key="l.key" :d="l.d" class="line" :class="l.key" />
        <line v-if="hover !== null" :x1="x(at.tick)" :x2="x(at.tick)" y1="0" :y2="H" class="cross" />
      </svg>
      <div class="ends">
        <strong v-if="lines.length === 1" :class="{ none: at[lines[0]!.key] === null }">{{ shown(at[lines[0]!.key], 'sem medida') }}</strong>
        <template v-else><svg :viewBox="`0 0 10 ${H}`" aria-hidden="true"><path v-for="l in drawn" :key="l.key" :d="`M0 ${l.end}L9 ${l.name}`" /></svg><span v-for="l in drawn" :key="l.key" :style="{ top: `${l.name}px` }">{{ l.label }}</span></template>
      </div>
    </div>
    <div class="scale"><span>{{ when(rows[0]!.tick) }}</span><b v-if="hover !== null">{{ when(at.tick) }}</b><span v-else>de 0 a {{ shown(max) }}</span><span>{{ when(rows.at(-1)!.tick) }}</span></div>
    <p class="quiet">{{ note }}<template v-if="since"> Mede-se desde o ano {{ since }}.</template></p>
  </figure>
</template>
