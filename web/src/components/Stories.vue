<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { STORIES, type Lines, type Point } from '../stories';
const emit = defineEmits<{ close: [] }>(), box = ref<HTMLDialogElement>(), pages = ref<HTMLElement>();
onMounted(() => box.value!.showModal());
const go = (key: string) => pages.value?.querySelector(`#h-${key}`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
// ---------- os desenhos de linhas ----------
const WIDE = 640, HIGH = 250, L = 8, R = 8, T = 34, B = 26;
const span = (f: Lines) => { const y = f.series.flatMap((s) => s.points.map((p) => p[0])); return [Math.min(...y), Math.max(...y)] as const; };
const px = (f: Lines, year: number) => { const [a, b] = span(f); return L + (year - a) / (b - a) * (WIDE - L - R); }, py = (f: Lines, v: number) => HIGH - B - v / f.top * (HIGH - T - B);
const path = (f: Lines, p: Point[]) => p.map(([y, v], i) => `${i ? 'L' : 'M'}${px(f, y).toFixed(1)} ${py(f, v).toFixed(1)}`).join('');
const marks = (f: Lines) => { const [a, b] = span(f), step = b - a > 30 ? 10 : 5; return Array.from({ length: 20 }, (_, i) => i * step).filter((y) => y >= a && y <= b); };
/** O nome fica no fim da linha, por cima ou por baixo de tudo o que ela faz nesse canto. */
const label = (f: Lines, k: number) => { const s = f.series[k]!, y = s.points.filter((p) => px(f, p[0]) > WIDE * 0.72).map((p) => py(f, p[1])); return { x: WIDE - R, y: s.above ? Math.min(...y) - 12 : Math.max(...y) + 22 }; };
/** O ponto mais perto do ponteiro, para se ler o nome da espécie e o ano. */
const at = ref<{ f: Lines; k: number; i: number } | null>(null);
function near(e: PointerEvent, f: Lines) {
  const b = (e.currentTarget as SVGElement).getBoundingClientRect(), x = (e.clientX - b.left) / b.width * WIDE, y = (e.clientY - b.top) / b.height * HIGH; let best = Infinity;
  f.series.forEach((s, k) => s.points.forEach(([yr, v], i) => { const d = Math.hypot(px(f, yr) - x, (py(f, v) - y) * 0.6); if (d < best) { best = d; at.value = { f, k, i }; } }));
}
const told = (f: Lines) => { const a = at.value; if (a?.f !== f) return null; const s = f.series[a.k]!, [y, v, name] = s.points[a.i]!; return { x: px(f, y), y: py(f, v), colour: s.colour, text: f.top === 1 ? `${name}, ano ${Math.floor(y)}: ${v.toFixed(2).replace('.', ',')}` : `${s.name}, ano ${y}: ${v}` }; };
const said = (f: Lines) => f.series.map((s) => `${s.name}: de ${s.points[0]![1]} no ano ${Math.floor(s.points[0]![0])} a ${s.points.at(-1)![1]} no ano ${Math.floor(s.points.at(-1)![0])}`).join('. ');
</script>
<template>
  <dialog ref="box" class="river stories" aria-labelledby="historias" @close="emit('close')" @keydown.stop>
    <header><h2 id="historias">Histórias</h2><span /><button class="solid" @click="box!.close()">Voltar à ilha</button>
      <p class="how">A crónica conta tudo o que acontece. Aqui está só o que me pareceu bonito, em qualquer dos mundos.</p></header>
    <div ref="pages" class="pages">
      <nav aria-label="Histórias"><button v-for="s in STORIES" :key="s.key" @click="go(s.key)"><b>{{ s.title }}</b><span>{{ s.where }}</span></button></nav>
      <div>
        <article v-for="s in STORIES" :id="`h-${s.key}`" :key="s.key">
          <h3>{{ s.title }}</h3><p class="lead">{{ s.lead }}</p>
          <p v-for="t in s.body" :key="t">{{ t }}</p>
          <figure v-for="f in s.figures" :key="f.title">
            <figcaption>{{ f.title }}</figcaption>
            <template v-if="f.kind === 'linhas'">
              <svg :viewBox="`0 0 ${WIDE} ${HIGH}`" role="img" :aria-label="`${f.title}. ${said(f)}`" @pointermove="near($event, f)" @pointerdown="near($event, f)" @pointerleave="at = null">
                <g class="grid"><path :d="`M${L} ${py(f, f.top)}H${WIDE - R}M${L} ${py(f, 0)}H${WIDE - R}`" /><text :x="L" :y="py(f, f.top) - 7">{{ f.high }}</text><text :x="L" :y="py(f, 0) - 7">{{ f.low }}</text>
                  <text v-for="(y, i) in marks(f)" :key="y" :x="px(f, y)" :y="HIGH - 6" text-anchor="middle">{{ i ? y : `ano ${y}` }}</text></g>
                <g v-for="(l, k) in f.series" :key="l.name"><path :d="path(f, l.points)" :stroke="l.colour" class="line" /><template v-if="f.top === 1"><circle v-for="p in l.points" :key="p[2]" :cx="px(f, p[0])" :cy="py(f, p[1])" r="4" :fill="l.colour" /></template>
                  <text class="name" text-anchor="end" :x="label(f, k).x" :y="label(f, k).y" >{{ l.name }}</text></g>
                <g v-if="told(f)"><circle :cx="told(f)!.x" :cy="told(f)!.y" r="6.5" :fill="told(f)!.colour" class="ring" /></g>
              </svg>
              <p class="legend"><template v-if="told(f)">{{ told(f)!.text }}</template><template v-else><span v-for="l in f.series" :key="l.name"><i :style="{ background: l.colour }" />{{ l.name }}</span></template></p>
            </template>
            <ul v-else-if="f.kind === 'tentativas'" class="tries"><li v-for="[what, n, alive] in f.rows" :key="what"><span>{{ what }} <b>{{ n }}</b></span><div role="img" :aria-label="`${n} vezes, ${alive} com herdeiros`"><i v-for="i in n" :key="i" :class="{ lit: i > n - alive }" /></div></li></ul>
            <ol v-else-if="f.kind === 'momentos'" class="moments"><li v-for="[y, what] in f.list" :key="what"><b>Ano {{ y }}</b><span>{{ what }}</span></li></ol>
            <div v-else class="two"><p v-for="[v, what] in f.sides" :key="what"><b>{{ v }}</b>{{ what }}</p></div>
          </figure>
          <p v-if="s.expected" class="unknown"><b>O que eu esperava.</b> {{ s.expected }}</p>
          <p class="unknown"><b>O que não sei.</b> {{ s.unknown }}</p>
        </article>
      </div>
    </div>
  </dialog>
</template>
