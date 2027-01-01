<script setup lang="ts">
import { ref } from 'vue';
import { outline } from '../outline';
import { MAP, type Lines, type Point, type Story } from '../stories';
defineProps<{ s: Story }>();
// ---------- os desenhos de linhas ----------
const WIDE = 640, HIGH = 250, L = 8, R = 8, T = 34, B = 26;
const span = (f: Lines) => { const y = f.series.flatMap((s) => s.points.map((p) => p[0])); return [Math.min(...y), Math.max(...y)] as const; };
const px = (f: Lines, year: number) => { const [a, b] = span(f); return L + (year - a) / (b - a) * (WIDE - L - R); }, py = (f: Lines, v: number) => HIGH - B - v / f.top * (HIGH - T - B);
const path = (f: Lines, p: Point[]) => p.map(([y, v], i) => `${i ? 'L' : 'M'}${px(f, y).toFixed(1)} ${py(f, v).toFixed(1)}`).join('');
const marks = (f: Lines) => { const [a, b] = span(f), step = b - a > 1500 ? 500 : b - a > 200 ? 200 : b - a > 100 ? 50 : b - a > 30 ? 10 : 5, first = Math.ceil(a / step); return Array.from({ length: Math.floor(b / step) - first + 1 }, (_, i) => (first + i) * step); };
/** O nome fica no fim da linha, por cima ou por baixo de tudo o que ela faz nesse canto. */
const label = (f: Lines, k: number) => { const s = f.series[k]!, x = px(f, s.points.at(-1)![0]), y = s.points.filter((p) => px(f, p[0]) > x - WIDE * 0.28).map((p) => py(f, p[1])); return { x, y: s.above ? Math.min(...y) - 12 : Math.max(...y) + 22 }; };
/** O ponto mais perto do ponteiro, para se ler o nome da espécie e o ano. */
const at = ref<{ f: Lines; k: number; i: number } | null>(null);
function near(e: PointerEvent, f: Lines) {
  const b = (e.currentTarget as SVGElement).getBoundingClientRect(), x = (e.clientX - b.left) / b.width * WIDE, y = (e.clientY - b.top) / b.height * HIGH; let best = Infinity;
  f.series.forEach((s, k) => s.points.forEach(([yr, v], i) => { const d = Math.hypot(px(f, yr) - x, (py(f, v) - y) * 0.6); if (d < best) { best = d; at.value = { f, k, i }; } }));
}
const told = (f: Lines) => { const a = at.value; if (a?.f !== f) return null; const s = f.series[a.k]!, [y, v, name] = s.points[a.i]!; return { x: px(f, y), y: py(f, v), colour: s.colour, text: f.top === 1 ? `${name}, ano ${Math.floor(y)}: ${v.toFixed(2).replace('.', ',')}` : `${s.name}, ano ${y}: ${read(f, v)}` }; };
// ---------- os mapas ----------
/** Cada fila de terra seguida é um retângulo só. */
const ground = (land: string) => { const on = [...land].flatMap((c) => [8, 4, 2, 1].map((b) => parseInt(c, 16) & b)); let d = ''; for (let i = 0; i < on.length; i++) { if (!on[i]) continue; const x = i % MAP; let n = 1; while (x + n < MAP && on[i + n]) n++; d += `M${x} ${Math.floor(i / MAP)}h${n}v1h${-n}z`; i += n - 1; } return d; };
// ---------- as formas do corpo ----------
const body = (genes: readonly number[]) => { const h = outline(genes, 1.12, 0.92), n = h.length / 2, at = (i: number, side: number) => `${h[2 * i]!.toFixed(3)} ${(side * h[2 * i + 1]!).toFixed(3)}`; return `M${Array.from({ length: n }, (_, i) => at(i, 1)).join('L')}L${Array.from({ length: n }, (_, i) => at(n - 1 - i, -1)).join('L')}Z`; };
function read(f: Lines, v: number) { const r = +(v - (f.zero ?? 0)).toFixed(2); return f.zero && r > 0 ? `+${r}` : `${r}`; }
const said = (f: Lines) => f.series.map((s) => `${s.name}: de ${read(f, s.points[0]![1])} no ano ${Math.floor(s.points[0]![0])} a ${read(f, s.points.at(-1)![1])} no ano ${Math.floor(s.points.at(-1)![0])}`).join('. ');
</script>
<template>
  <article>
    <h3>{{ s.title }}</h3><p class="lead">{{ s.lead }}</p>
    <p v-for="t in s.body" :key="t">{{ t }}</p>
    <figure v-for="f in s.figures" :key="f.title">
      <figcaption>{{ f.title }}</figcaption>
      <template v-if="f.kind === 'linhas'">
        <svg :viewBox="`0 0 ${WIDE} ${HIGH}`" role="img" :aria-label="`${f.title}. ${said(f)}`" @pointermove="near($event, f)" @pointerdown="near($event, f)" @pointerleave="at = null">
          <g class="grid"><path :d="`M${L} ${py(f, f.top)}H${WIDE - R}M${L} ${py(f, 0)}H${WIDE - R}`" /><text :x="L" :y="py(f, f.top) - 7">{{ f.high }}</text><text :x="L" :y="py(f, 0) - 7">{{ f.low }}</text>
            <text v-for="(y, i) in marks(f)" :key="y" :x="px(f, y)" :y="HIGH - 6" :text-anchor="px(f, y) < 24 ? 'start' : px(f, y) > WIDE - 24 ? 'end' : 'middle'">{{ i ? y : `ano ${y}` }}</text></g>
          <g v-for="(l, k) in f.series" :key="l.name"><path :d="path(f, l.points)" :stroke="l.colour" class="line" /><template v-if="f.top === 1"><circle v-for="p in l.points" :key="p[2]" :cx="px(f, p[0])" :cy="py(f, p[1])" r="4" :fill="l.colour" /></template>
            <text class="name" text-anchor="end" :x="label(f, k).x" :y="label(f, k).y" >{{ l.name }}</text></g>
          <g v-if="told(f)"><circle :cx="told(f)!.x" :cy="told(f)!.y" r="6.5" :fill="told(f)!.colour" class="ring" /></g>
        </svg>
        <p class="legend"><template v-if="told(f)">{{ told(f)!.text }}</template><template v-else><span v-for="l in f.series" :key="l.name"><i :style="{ background: l.colour }" />{{ l.name }}</span></template></p>
      </template>
      <ul v-else-if="f.kind === 'tentativas'" class="tries"><li v-for="[what, n, alive] in f.rows" :key="what"><span>{{ what }} <b>{{ n }}</b></span><div role="img" :aria-label="`${n} vezes, ${alive} com herdeiros`"><i v-for="i in n" :key="i" :class="{ lit: i > n - alive }" /></div></li></ul>
      <ol v-else-if="f.kind === 'momentos'" class="moments"><li v-for="[y, what] in f.list" :key="what"><b>Ano {{ y }}</b><span>{{ what }}</span></li></ol>
      <div v-else-if="f.kind === 'mapas'" class="maps" :class="{ one: f.maps.length === 1 }"><p v-for="[y, land, what, reef] in f.maps" :key="y"><svg :viewBox="`0 0 ${MAP} ${land.length * 4 / MAP}`" role="img" :aria-label="`Mapa do ano ${y}: ${what}`"><path :d="ground(land)" /><path v-if="reef" class="reef" :d="ground(reef)" /></svg><b>Ano {{ y }}</b>{{ what }}</p></div>
      <div v-else-if="f.kind === 'formas'" class="bodies"><p v-for="[who, genes] in f.shapes" :key="who"><svg viewBox="-2.7 -1.25 4.6 2.5" role="img" :aria-label="`Silhueta: ${who}`"><path :d="body(genes)" /></svg>{{ who }}</p></div>
      <div v-else class="two"><p v-for="[v, what] in f.sides" :key="what"><b>{{ v }}</b>{{ what }}</p></div>
    </figure>
    <p v-if="s.expected" class="unknown"><b>O que eu esperava.</b> {{ s.expected }}</p>
    <p class="unknown"><b>O que não sei.</b> {{ s.unknown }}</p>
  </article>
</template>
