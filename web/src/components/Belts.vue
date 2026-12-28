<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue';
import { across, frame, names, nearest, trace, up, walked, warm, ZONE, zones, type BeltsData, type Line } from '../belts';
import { bodyColor } from '../draw';
import { api, live } from '../net';
import { dateOf, YEAR, yearOf, years } from '../river';
const emit = defineEmits<{ close: []; species: [id: number] }>();
const box = ref<HTMLDialogElement>(), plot = ref<HTMLDivElement>(), data = shallowRef<BeltsData | null>(null), failed = ref(false), busy = ref(false), table = ref(false), range = ref(0), size = ref({ w: 0, h: 0 }), at = ref<{ id: number; k: number } | null>(null);
let timer = 0, ro: ResizeObserver | null = null, asked = 0, touch = false;
async function load() {
  const mine = ++asked; busy.value = true;
  try { const r = await api<BeltsData>(`faixas?anos=${range.value}`); if (mine === asked) { data.value = r; at.value = null; failed.value = false; } } catch { if (mine === asked) failed.value = true; } finally { if (mine === asked) busy.value = false; }
}
onMounted(() => {
  box.value!.showModal(); void load();
  // Enquanto alguém lê uma linha, o desenho não se mexe.
  timer = window.setInterval(() => { if (!at.value && !busy.value && !table.value) void load(); }, 12_000);
  ro = new ResizeObserver(([e]) => { const r = e!.contentRect; if (r.width) size.value = { w: r.width, h: r.height }; }); ro.observe(plot.value!);
});
onUnmounted(() => { clearInterval(timer); ro?.disconnect(); });
const setRange = (v: number) => { range.value = v; void load(); };
const ranges = computed(() => { const d = data.value, age = d?.since != null ? (d.now - d.since) / YEAR : 0; return [0, ...[200, 50].filter((v) => v < age * 0.7)]; });
const enough = computed(() => (data.value?.ticks.length ?? 0) >= 3 && !!data.value!.lines.length), small = computed(() => size.value.w < 640);
const pad = computed(() => small.value ? { l: 20, t: 6, r: 6, b: 202 } : { l: 26, t: 8, r: 190, b: 28 });
const inner = computed(() => ({ w: Math.max(10, size.value.w - pad.value.l - pad.value.r), h: Math.max(10, size.value.h - pad.value.t - pad.value.b) }));
const f = computed(() => enough.value && size.value.w ? frame(data.value!, inner.value.w, inner.value.h) : null);
const by = computed(() => new Map(data.value?.lines.map((l) => [l.id, l])));
const mild = computed(() => f.value ? warm(f.value, data.value!, -ZONE, live.craters?.skies, live.craters?.gas) : ''), hot = computed(() => f.value ? warm(f.value, data.value!, ZONE, live.craters?.skies, live.craters?.gas) : '');
// Primeiro as que já acabaram, para as vivas ficarem por cima.
const drawn = computed(() => f.value ? [...data.value!.lines].sort((a, b) => +(a.died === null) - +(b.died === null) || a.now - b.now).map((l) => ({ l, d: trace(f.value!, data.value!, l, by.value.get(l.parent)) })) : []);
const marks = computed(() => f.value ? years(f.value.from, f.value.to, f.value.w, small.value ? 56 : 80) : []);
const labels = computed(() => f.value && !small.value ? names(f.value, data.value!, 16) : []);
/** A linha escolhida e as de quem descende. */
const kin = computed(() => { const all = new Set<number>(); for (let l = by.value.get(at.value?.id ?? 0); l && !all.has(l.id); l = by.value.get(l.parent)) all.add(l.id); return all; });
const seen = computed(() => {
  const l = by.value.get(at.value?.id ?? 0), p = l?.at[at.value!.k]; if (!l || !p || !f.value) return null; const tick = data.value!.ticks[p[0]]!;
  return { l, p, x: across(f.value, tick), y: up(f.value, p[2] / 100), date: dateOf(tick), n: `${p[1]} bichos, em média a ${p[2]}% do caminho entre o equador e as pontas.` };
});
const place = computed(() => { const s = seen.value; if (!s || small.value) return {}; const x = s.x + pad.value.l, right = x > size.value.w / 2; return { left: right ? 'auto' : `${x + 18}px`, right: right ? `${size.value.w - x + 18}px` : 'auto', top: `${Math.max(4, Math.min(size.value.h - 210, s.y - 60))}px` }; });
function find(e: PointerEvent) { if (!f.value) return null; const b = plot.value!.getBoundingClientRect(); return nearest(f.value, data.value!, e.clientX - b.left - pad.value.l, e.clientY - b.top - pad.value.t, e.pointerType === 'mouse' ? 22 : 36); }
function point(e: PointerEvent) { touch = e.pointerType !== 'mouse'; const name = (e.target as Element).closest('[data-name]'); at.value = name ? last(by.value.get(+name.getAttribute('data-name')!)!) : find(e); }
function leave(e: PointerEvent) { if (e.pointerType === 'mouse') at.value = null; }
// Com o dedo mostra-se primeiro, e abre-se no botão.
function click() { if (at.value && !touch) open(at.value.id); }
function open(id: number) { emit('species', id); box.value!.close(); }
const last = (l: Line) => ({ id: l.id, k: l.at.length - 1 }), living = computed(() => data.value?.lines.filter((l) => l.died === null).sort((a, b) => b.now - a.now || a.id - b.id) ?? []);
function focus(e: FocusEvent) { const l = living.value[0]; if ((e.target as Element).matches(':focus-visible') && !at.value && l) at.value = last(l); }
/** Para os lados muda-se de data, e do princípio de uma espécie passa-se à de que descende. Para cima e para baixo muda-se de espécie. */
function key(e: KeyboardEvent) {
  const a = at.value, l = by.value.get(a?.id ?? 0); if (!a || !l) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(a.id); return; }
  const go = e.shiftKey ? 10 : 1;
  if (e.key === 'ArrowLeft') { const m = by.value.get(l.parent); at.value = a.k ? { id: a.id, k: Math.max(0, a.k - go) } : m ? last(m) : a; } else if (e.key === 'ArrowRight') at.value = { id: a.id, k: Math.min(l.at.length - 1, a.k + go) };
  else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { const i = living.value.findIndex((v) => v.id === a.id), next = living.value[(i + (e.key === 'ArrowDown' ? 1 : -1) + living.value.length) % living.value.length]; if (next) at.value = last(next); } else return;
  e.preventDefault();
}
const from = (l: Line) => by.value.get(l.parent)?.name;
</script>
<template>
  <dialog ref="box" class="river belts" aria-labelledby="faixas" @close="emit('close')" @keydown.stop>
    <header>
      <h2 id="faixas">Atrás do calor</h2>
      <div class="tools">
        <div v-if="ranges.length > 1" class="group" role="group" aria-label="Período"><button v-for="v in ranges" :key="v" :aria-pressed="range === v" @click="setRange(v)">{{ v ? `${v} anos` : 'Tudo' }}</button></div>
        <button v-if="enough" class="plain" :aria-pressed="table" @click="table = !table; at = null">{{ table ? 'Ver o desenho' : 'Ver em tabela' }}</button>
      </div>
      <button class="solid" @click="box!.close()">Voltar à ilha</button>
      <template v-if="enough">
        <p>Cada linha é uma espécie que vive hoje, ou uma de que ela descende. Quanto mais acima, mais longe do equador vivem, para norte ou para sul.{{ data!.eras || live.craters?.gas ? ' As manchas do fundo são o clima, que aquece e arrefece.' : '' }}</p>
        <p class="how"><span><i class="cold" />frio</span><span><i class="mild" />ameno</span><span><i class="hot" />quente</span></p>
      </template>
    </header>
    <div v-show="!table" ref="plot" :class="['plot', { down: small, busy }]">
      <p v-if="!data" class="wait">{{ failed ? 'Não consegui ler por onde andam. Volto a tentar daqui a nada.' : 'A ver por onde andam…' }}</p>
      <p v-else-if="!enough" class="wait">Mede-se uma vez por estação, e só as espécies com pelo menos doze bichos. São precisas três medidas para haver desenho. Aparece aqui sozinho.</p>
      <svg v-else-if="f" :width="size.w" :height="size.h" tabindex="0" role="group" aria-label="A distância de cada espécie ao equador, ao longo do tempo. As setas para os lados mudam a data, para cima e para baixo a espécie, Enter abre a ficha. O botão Ver em tabela mostra tudo em texto." @mousedown.prevent @pointerdown="point" @pointermove="point" @pointerleave="leave" @click="click" @focus="focus" @keydown="key">
        <g :transform="`translate(${pad.l} ${pad.t})`" aria-hidden="true">
          <rect class="cold" :width="f.w" :height="f.h" /><path class="mild" :d="mild" /><path class="hot" :d="hot" />
          <g class="years"><template v-for="m in marks" :key="m.year"><line :x1="m.at" :x2="m.at" y1="0" :y2="f.h + 6" /><text :x="m.at" :y="f.h + 21" :text-anchor="m.at < 24 ? 'start' : m.at > f.w - 24 ? 'end' : 'middle'">ano {{ m.year }}</text></template>
            <text :transform="`translate(-8 ${f.h}) rotate(-90)`">equador</text><text :transform="'translate(-8 0) rotate(-90)'" text-anchor="end">{{ f.top === 1 ? 'pontas' : 'para as pontas' }}</text></g>
          <g v-for="{ l, d } in drawn" :key="l.id" :class="['way', { gone: l.died !== null, far: at && !kin.has(l.id) }]"><path class="edge" :d="d" /><path :d="d" :style="{ stroke: bodyColor(l.hue, 48) }" /></g>
          <g v-for="n in labels" :key="n.l.id" class="leaf" :data-name="n.l.id"><path :d="`M${f.w + 2} ${n.from}C${f.w + 12} ${n.from} ${f.w + 8} ${n.y} ${f.w + 18} ${n.y}`" /><rect :x="f.w" :y="n.y - 8" width="190" height="16" /><circle :cx="f.w + 26" :cy="n.y" r="4.5" :fill="bodyColor(n.l.hue, 48)" /><text :x="f.w + 36" :y="n.y + 4.5">{{ n.l.name }}</text></g>
          <g v-if="seen" class="mark"><line :x1="seen.x" :x2="seen.x" y1="0" :y2="f.h" /><circle :cx="seen.x" :cy="seen.y" r="5.5" /></g>
        </g>
      </svg>
      <div v-if="enough && (seen || small)" class="tip" :style="place" role="status">
        <template v-if="seen"><p><i :style="{ background: bodyColor(seen.l.hue, 48) }" /><b>{{ seen.l.name }}</b></p><p>{{ seen.date }}</p><p class="told">{{ seen.n }} {{ zones(seen.p) }}</p><p class="told">{{ walked(seen.p, data!.eras, data!.ticks[seen.p[0]]!) }}</p>
          <button v-if="small" class="solid" @click="open(seen.l.id)">Abrir a ficha</button></template>
        <p v-else class="told">Toca numa linha para saberes quem é. Uma linha que acompanha a mancha não prova que alguém tenha viajado: também se muda de sítio a morrer mais de um lado e a nascer mais do outro.</p>
      </div>
    </div>
    <p v-if="enough && !small && !table" class="quiet">Uma linha que acompanha a mancha não prova que alguém tenha viajado: também se muda de sítio a morrer mais de um lado e a nascer mais do outro. A ficha de cada ponto diz quanto foi andado.</p>
    <div v-if="table && data" class="tables"><section class="kinds"><h3>Onde vivem hoje</h3>
      <div class="scroll"><table><thead><tr><th>Espécie</th><th>Descende de</th><th>Desde</th><th>Bichos</th><th>Do equador (0) às pontas (100)</th><th>No frio</th><th>No quente</th></tr></thead>
        <tbody><tr v-for="l in living" :key="l.id"><th scope="row"><button class="link" @click="open(l.id)">{{ l.name }}</button></th><td>{{ from(l) ?? 'ninguém medido' }}</td><td>ano {{ yearOf(l.born) }}</td><td>{{ l.at.at(-1)![1] }}</td><td>{{ l.at.length > 1 ? `${l.at[0]![2]} no princípio, ` : '' }}{{ l.at.at(-1)![2] }} agora</td><td>{{ l.at.at(-1)![4] }}%</td><td>{{ l.at.at(-1)![5] }}%</td></tr></tbody></table></div></section></div>
  </dialog>
</template>
