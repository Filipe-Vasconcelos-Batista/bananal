<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue';
import { across, along, ancestry, changed, descentPath, fate, frame, layout, lived, missing, nearest, origin, spread, step, tally, thick, trace, WAYS, type Branch, type DescentData } from '../descent';
import { genesOf } from '../genes';
import { api, state } from '../net';
import { YEAR, yearOf, years } from '../river';
const emit = defineEmits<{ close: []; species: [id: number] }>();
const box = ref<HTMLDialogElement>(), plot = ref<HTMLDivElement>(), data = shallowRef<DescentData | null>(null), failed = ref(false), busy = ref(false), table = ref(false), range = ref(0), size = ref({ w: 0, h: 0 }), at = ref(0);
let timer = 0, ro: ResizeObserver | null = null, asked = 0, touch = false;
// Num ecrã estreito a árvore cresce para cima, como as outras, e leva menos ramos.
const up = computed(() => size.value.w < 640);
async function load() {
  const mine = ++asked; busy.value = true;
  try { const r = await api<DescentData>(`arvore?anos=${range.value}&ate=${innerWidth < 680 ? 800 : 2000}`); if (mine === asked) { data.value = r; failed.value = false; } } catch { if (mine === asked) failed.value = true; } finally { if (mine === asked) busy.value = false; }
}
onMounted(() => {
  box.value!.showModal(); void load();
  // Enquanto alguém lê um ramo, a árvore não se mexe.
  timer = window.setInterval(() => { if (!at.value && !busy.value && !table.value) void load(); }, 15_000);
  ro = new ResizeObserver(([e]) => { const r = e!.contentRect; if (r.width) size.value = { w: r.width, h: r.height }; }); ro.observe(plot.value!);
});
onUnmounted(() => { clearInterval(timer); ro?.disconnect(); });
const setRange = (v: number) => { range.value = v; at.value = 0; void load(); };
const ranges = computed(() => { const age = (data.value?.now ?? 0) / YEAR; return [0, ...[200, 50].filter((v) => v < age * 0.7)]; });

const LEAF = 15, pad = computed(() => up.value ? { l: 38, t: 150, r: 6, b: 184 } : { l: 8, t: 10, r: 176, b: 28 });
const inner = computed(() => ({ w: Math.max(10, size.value.w - pad.value.l - pad.value.r), h: Math.max(10, size.value.h - pad.value.t - pad.value.b) }));
const tree = computed(() => data.value && layout(data.value.twigs, data.value.from, data.value.now));
const f = computed(() => tree.value && size.value.w ? frame(tree.value, up.value ? inner.value.h : inner.value.w, up.value ? inner.value.w : inner.value.h, up.value) : null);
const path = (n: Branch) => trace(f.value!, n, tree.value!.by.get(n.mother));
/** As extintas sem descendência vão todas num só traço: são quase todas, e assim o telemóvel aguenta. */
const dead = computed(() => f.value ? tree.value!.branches.filter((n) => !n.heirs).map(path).join('') : '');
// Os grossos por baixo, para um tronco nunca tapar uma ponta.
const alive = computed(() => f.value ? tree.value!.branches.filter((n) => n.heirs).sort((a, b) => b.heirs - a.heirs || a.id - b.id).map((n) => ({ n, d: path(n), w: thick(n, f.value!) })) : []);
const marks = computed(() => { const d = data.value; return d && f.value ? years(d.from, d.now, f.value.long, up.value ? 44 : 80).map((m) => ({ year: m.year, at: up.value ? f.value!.long - m.at : m.at })) : []; });
/** O nome das vivas, na ponta de cada uma. Se não couberem todos, ficam os das que chegaram a ser mais. */
const leaves = computed(() => {
  const g = f.value; if (!g) return []; const room = up.value ? inner.value.w : inner.value.h, fit = Math.floor(room / LEAF);
  const all = tree.value!.branches.filter((n) => n.died === null).sort((a, b) => b.peak - a.peak).slice(0, fit).sort((a, b) => a.y - b.y), c = spread(all.map((n) => across(g, n.y)), LEAF, 6, room - 6);
  return all.map((n, i) => ({ n, from: across(g, n.y), c: c[i]! }));
});
/** Onde estão as antepassadas de quem tudo descende, se nasceram dentro do que se mostra. */
const stems = computed(() => { const g = f.value; return g ? data.value!.families.flatMap((x) => { const n = x.living > 1 ? tree.value!.by.get(x.last.id) : undefined; if (!n || n.born < data.value!.from) return []; const a = along(g, n.a), c = across(g, n.y); return [{ n, x: up.value ? c : a, y: up.value ? a : c }]; }) : []; });

const which = computed(() => genesOf(state.hello));
const line = computed(() => at.value && tree.value ? ancestry(tree.value.by, at.value) : []);
const seen = computed(() => {
  const n = line.value[0], g = f.value; if (!n || !g) return null; const a = along(g, (n.a + n.reach) / 2), c = across(g, n.y);
  return { n, d: descentPath(g, line.value), own: path(n), x: (up.value ? c : a) + pad.value.l, y: (up.value ? a : c) + pad.value.t };
});
const told = (n: Branch) => `${lived(n)} ${changed(n, tree.value?.by.get(n.mother)?.name ?? '', which.value)} ${fate(n)}`;
// O caminho até ao princípio vem sempre da esquerda: a ficha fica à direita enquanto couber, para não o tapar.
const place = computed(() => { const s = seen.value; if (!s || up.value) return {}; const right = s.x > size.value.w - 320; return { left: right ? 'auto' : `${s.x + 22}px`, right: right ? `${size.value.w - s.x + 22}px` : 'auto', top: `${Math.max(4, Math.min(size.value.h - 200, s.y - 60))}px` }; });
const long = computed(() => { const n = line.value.length - 1; return n < 1 ? '' : n === 1 ? 'Uma antepassada até ao princípio da linha.' : `${n} antepassadas até ao princípio da linha.`; });

function find(e: PointerEvent) { if (!f.value) return 0; const b = plot.value!.getBoundingClientRect(); return nearest(tree.value!, f.value, e.clientX - b.left - pad.value.l, e.clientY - b.top - pad.value.t, e.pointerType === 'mouse' ? 16 : 30); }
function point(e: PointerEvent) { touch = e.pointerType !== 'mouse'; const leaf = (e.target as Element).closest('[data-leaf]'); at.value = leaf ? +leaf.getAttribute('data-leaf')! : find(e); }
function leave(e: PointerEvent) { if (e.pointerType === 'mouse') at.value = 0; }
// Com o dedo mostra-se primeiro, e abre-se no botão.
function click() { if (at.value && !touch) open(at.value); }
function open(id: number) { emit('species', id); box.value!.close(); }
const first = computed(() => data.value?.families[0]?.last.id ?? 0), start = () => tree.value?.by.has(first.value) ? first.value : tree.value?.branches.find((n) => n.heirs)?.id ?? tree.value?.branches[0]?.id ?? 0;
function focus(e: FocusEvent) { if ((e.target as Element).matches(':focus-visible') && !at.value) at.value = start(); }
function key(e: KeyboardEvent) {
  if (!tree.value) return; if ((e.key === 'Enter' || e.key === ' ') && at.value) { e.preventDefault(); open(at.value); return; }
  const go = (up.value ? { ArrowDown: 'mother', ArrowUp: 'child', ArrowLeft: 'less', ArrowRight: 'more' } : { ArrowLeft: 'mother', ArrowRight: 'child', ArrowUp: 'less', ArrowDown: 'more' } as const)[e.key as 'ArrowUp'] as 'mother' | undefined;
  if (e.key === 'Home') at.value = start(); else if (go) at.value = at.value ? step(tree.value, at.value, go) : start(); else return; e.preventDefault();
}
const used = computed(() => WAYS.map((w, i) => ({ ...w, i })).filter(({ i }) => tree.value?.branches.some((n) => n.heirs && n.medium === i)));
const groups = computed(() => { const all = [...tree.value?.branches ?? []].sort((a, b) => b.peak - a.peak || a.id - b.id); return [['Vivem hoje', all.filter((n) => n.died === null)], ['Já acabaram, mas têm descendentes vivos', all.filter((n) => n.died !== null && n.heirs)], ['Já ninguém descende deles: as que foram mais', all.filter((n) => !n.heirs).slice(0, 100)]].filter(([, l]) => l!.length) as [string, Branch[]][]; });
</script>
<template>
  <dialog ref="box" class="river descent" aria-labelledby="arvore" @close="emit('close')" @keydown.stop>
    <header>
      <h2 id="arvore">A árvore da vida</h2>
      <div class="tools">
        <div v-if="ranges.length > 1" class="group" role="group" aria-label="Período"><button v-for="v in ranges" :key="v" :aria-pressed="range === v" @click="setRange(v)">{{ v ? `${v} anos` : 'Tudo' }}</button></div>
        <button v-if="data?.twigs.length" class="plain" :aria-pressed="table" @click="table = !table; at = 0">{{ table ? 'Ver a árvore' : 'Ver em lista' }}</button>
      </div>
      <button class="solid" @click="box!.close()">Voltar à ilha</button>
      <template v-if="data">
        <p v-if="data.total" class="said"><i v-if="stems.length && !table" class="dot" />{{ origin(data) }}</p>
        <p v-if="data.total" class="lost">{{ tally(data) }}</p>
        <p v-if="data.twigs.length && (!up || table)" class="how"><span v-for="w in used" :key="w.i"><i :style="{ background: w.colour }" />{{ w.now }}</span><span><i class="gone" />já ninguém descende deles</span><span v-if="missing(data)" class="left">{{ missing(data) }}</span></p>
      </template>
    </header>
    <div v-show="!table" ref="plot" :class="['plot', { down: up, busy }]">
      <p v-if="!data" class="wait">{{ failed ? 'Não consegui ler a árvore. Volto a tentar daqui a nada.' : 'A ler a árvore da vida…' }}</p>
      <p v-else-if="!data.twigs.length" class="wait">{{ data.total ? 'Neste período não viveu cá nenhuma espécie com nome.' : 'A árvore começa quando a primeira espécie juntar doze bichos. Aparece aqui sozinha.' }}</p>
      <template v-else-if="f">
      <!-- Os ramos ficam numa folha à parte: apagam-se um pouco quando se escolhe um, sem se voltarem a desenhar. -->
      <svg :class="['growth', { up, dim: at }]" :width="size.w" :height="size.h" aria-hidden="true"><g :transform="`translate(${pad.l} ${pad.t})`">
          <path class="ended" :d="dead" />
          <path v-for="b in alive" :key="b.n.id" class="lives" :d="b.d" :stroke="WAYS[b.n.medium]!.colour" :stroke-width="b.w" />
      </g></svg>
      <svg :width="size.w" :height="size.h" tabindex="0" role="group" :aria-label="`Árvore da vida. ${tally(data)} ${origin(data)} As setas seguem os ramos, Enter abre a ficha. O botão Ver em lista mostra tudo em texto.`" @mousedown.prevent @pointerdown="point" @pointermove="point" @pointerleave="leave" @click="click" @focus="focus" @keydown="key">
        <g :transform="`translate(${pad.l} ${pad.t})`" aria-hidden="true">
          <g class="years"><template v-for="m in marks" :key="m.year">
            <template v-if="up"><line x1="-4" :x2="inner.w" :y1="m.at" :y2="m.at" /><text x="-8" :y="m.at + 4" text-anchor="end">{{ m.year }}</text></template>
            <template v-else><line :x1="m.at" :x2="m.at" y1="0" :y2="inner.h + 6" /><text :x="m.at" :y="inner.h + 22" :text-anchor="m.at < 24 ? 'start' : 'middle'">ano {{ m.year }}</text></template>
          </template><text v-if="up" x="-8" :y="f.long + 4" text-anchor="end">ano</text></g>
          <g v-for="l in leaves" :key="l.n.id" :data-leaf="l.n.id" :class="['leaf', { dim: at && at !== l.n.id }]">
            <template v-if="up"><path :d="`M${l.from} -1C${l.from} -9 ${l.c} -5 ${l.c} -13`" /><rect :x="l.c - LEAF / 2" y="-150" :width="LEAF" height="138" /><circle :cx="l.from" cy="0" r="3" :fill="WAYS[l.n.medium]!.colour" /><text :transform="`translate(${l.c + 4} -16) rotate(-90)`">{{ l.n.name }}</text></template>
            <template v-else><path :d="`M${f.long + 2} ${l.from}C${f.long + 12} ${l.from} ${f.long + 8} ${l.c} ${f.long + 18} ${l.c}`" /><rect :x="f.long" :y="l.c - LEAF / 2" width="176" :height="LEAF" /><circle :cx="f.long" :cy="l.from" r="3.5" :fill="WAYS[l.n.medium]!.colour" /><text :x="f.long + 22" :y="l.c + 4.5">{{ l.n.name }}</text></template>
          </g>
          <g v-if="seen" class="blood"><path class="halo" :d="seen.d" /><path :d="seen.d" /><path class="own" :d="seen.own" :stroke="WAYS[seen.n.medium]!.colour" /></g>
          <g v-for="s in stems" :key="s.n.id" class="stem"><circle :cx="s.x" :cy="s.y" r="7" /></g>
        </g>
      </svg>
      </template>
      <div v-if="data?.twigs.length && (seen || up)" :class="['tip', { idle: !seen }]" :style="place" role="status">
        <template v-if="seen"><p><b>{{ seen.n.name }}</b></p><p class="told">{{ told(seen.n) }}</p><p v-if="long" class="told far">{{ long }}</p>
          <button v-if="up" class="solid" @click="open(seen.n.id)">Abrir a ficha</button></template>
        <template v-else><p class="told">Em baixo está o princípio e em cima hoje. Toca num ramo para saberes quem é e por onde veio.</p>
          <p class="how"><span v-for="w in used" :key="w.i"><i :style="{ background: w.colour }" />{{ w.now }}</span><span><i class="gone" />já ninguém descende deles</span></p><p v-if="missing(data)" class="told far">{{ missing(data) }}</p></template>
      </div>
    </div>
    <ul v-if="tree && !table" class="unseen" aria-label="Espécies que vivem hoje"><li v-for="n in groups[0]?.[1].filter((k) => k.died === null)" :key="n.id">{{ n.name }}. {{ told(n) }}</li></ul>
    <div v-if="table && data" class="tables">
      <section v-for="[title, all] in groups" :key="title" class="kinds"><h3>{{ title }}</h3>
        <div class="scroll"><table><thead><tr><th>Espécie</th><th>Descende de</th><th>Desde</th><th>Até</th><th>No auge</th></tr></thead>
          <tbody><tr v-for="n in all" :key="n.id"><th scope="row"><button class="link" @click="open(n.id)">{{ n.name }}</button></th><td>{{ tree?.by.get(n.mother)?.name ?? (n.mother ? 'uma espécie de antes' : 'ninguém conhecido') }}</td><td>ano {{ yearOf(n.born) }}</td><td>{{ n.died === null ? 'hoje' : `ano ${yearOf(n.died)}` }}</td><td>{{ n.peak }}</td></tr></tbody></table></div></section>
    </div>
  </dialog>
</template>
