<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef } from 'vue';
import { bodyColor } from '../draw';
import { api } from '../net';
import { countAt, DAY, dateOf, hit, inkOn, layout, OTHERS, YEAR, yearOf, years, type Current, type RiverData } from '../river';
const emit = defineEmits<{ close: []; species: [id: number] }>();
const box = ref<HTMLDialogElement>(), plot = ref<HTMLDivElement>(), data = shallowRef<RiverData | null>(null), failed = ref(false), table = ref(false), range = ref(0), busy = ref(false);
const size = ref({ w: 0, h: 0 }), at = ref<{ id: number; i: number } | null>(null);
// Numa ilha com muitos séculos, cada espécie seria um risco: abre-se nos últimos cem anos.
let fresh = true;
let timer = 0, ro: ResizeObserver | null = null, asked = 0;
async function load() {
  const mine = ++asked; busy.value = true;
  try { const r = await api<RiverData>(`rio?anos=${range.value}`); if (mine === asked) { data.value = r; at.value = null; failed.value = false; if (fresh && r.since !== null && r.now - r.since > 300 * YEAR) setRange(100); fresh = false; } } catch { if (mine === asked) failed.value = true; } finally { if (mine === asked) busy.value = false; }
}
onMounted(() => {
  box.value!.showModal(); void load();
  // Enquanto alguém lê um ponto do rio, o rio não se mexe.
  timer = window.setInterval(() => { if (!at.value && !busy.value) void load(); }, 10_000);
  ro = new ResizeObserver(([e]) => { const r = e!.contentRect; if (r.width) size.value = { w: r.width, h: r.height }; }); ro.observe(plot.value!);
});
onUnmounted(() => { clearInterval(timer); ro?.disconnect(); });
const setRange = (v: number) => { range.value = v; void load(); };

const enough = computed(() => (data.value?.ticks.length ?? 0) >= 3);
const long = computed(() => { const d = data.value; return d?.since != null && d.now - d.since > 25 * YEAR; });
// Sem medidas ainda, a contagem começa agora.
const first = computed(() => data.value ? data.value.since ?? data.value.now : 0);
const by = computed(() => new Map(data.value?.currents.map((c) => [c.id, c])));
// Num ecrã estreito o rio corre para baixo: os nomes cabem deitados e o tempo tem mais espaço.
const down = computed(() => size.value.w < 640);
const pad = computed(() => down.value ? { l: 68, t: 26, r: 8, b: 142 } : { l: 72, t: 8, r: 14, b: 30 });
const inner = computed(() => ({ w: Math.max(10, size.value.w - pad.value.l - pad.value.r), h: Math.max(10, size.value.h - pad.value.t - pad.value.b) }));
const long1 = computed(() => down.value ? inner.value.h : inner.value.w);
const river = computed(() => enough.value && size.value.w ? layout(data.value!, long1.value, down.value ? inner.value.w : inner.value.h, down.value) : null);
const marks = computed(() => river.value ? years(river.value.from, river.value.to, long1.value, down.value ? 44 : 80) : []);
const ruler = computed(() => { const s = river.value?.scale ?? 1; return [500, 200, 100, 50, 20, 10, 5].find((n) => n * s <= 110) ?? 5; });

/** A família de uma corrente: antepassados e descendentes. O resto do rio apaga-se um pouco. */
const kin = computed(() => {
  const id = at.value?.id; if (!id) return null;
  const all = new Set<number>(); for (let c = by.value.get(id); c && !all.has(c.id); c = by.value.get(c.parent)) all.add(c.id);
  const add = (p: number) => { for (const c of data.value!.currents) if (c.parent === p && !all.has(c.id)) { all.add(c.id); add(c.id); } }; add(id);
  return all;
});
const seen = computed(() => {
  const a = at.value, d = data.value, r = river.value; if (!a || !d || !r) return null;
  const c = by.value.get(a.id), b = r.bands.find((x) => x.id === a.id); if (!b) return null;
  const n = c ? countAt(c, a.i) : d.others[a.i]!, t = r.along[a.i]!, m = (b.lo[a.i]! + b.hi[a.i]!) / 2, x = (down.value ? m : t) + pad.value.l, y = (down.value ? t : m) + pad.value.t;
  return { c, b, x, y, t, date: dateOf(d.ticks[a.i]!), n: n === 1 ? '1 bicho' : `${n} bichos`, name: c?.name ?? 'Outros', kids: c ? d.currents.filter((k) => k.parent === c.id).length : 0 };
});
const place = computed(() => { const s = seen.value; if (!s || down.value) return {}; const right = s.x > size.value.w / 2; return { left: right ? 'auto' : `${s.x + 18}px`, right: right ? `${size.value.w - s.x + 18}px` : 'auto', top: `${Math.max(4, Math.min(size.value.h - 150, s.y - 60))}px` }; });

let touch = false, was: number | null = null, start = { x: 0, y: 0 }, dragged = false;
function find(e: PointerEvent) {
  const r = river.value; if (!r) return null; const b = plot.value!.getBoundingClientRect(), x = e.clientX - b.left - pad.value.l, y = e.clientY - b.top - pad.value.t, t = down.value ? y : x, c = down.value ? x : y;
  if (t < -8 || t > r.along.at(-1)! + 8) return null;
  let i = 0; r.along.forEach((v, k) => { if (Math.abs(v - t) < Math.abs(r.along[i]! - t)) i = k; });
  const id = hit(r, i, c); return id === null ? null : { id, i };
}
function press(e: PointerEvent) { touch = e.pointerType !== 'mouse'; was = at.value?.id ?? null; start = { x: e.clientX, y: e.clientY }; dragged = false; at.value = find(e); }
function move(e: PointerEvent) { if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) dragged = true; at.value = find(e); }
function leave(e: PointerEvent) { if (e.pointerType === 'mouse') at.value = null; }
// Com o dedo, o primeiro toque mostra e o segundo abre.
function click() { const id = at.value?.id; if (id && (!touch || (was === id && !dragged))) open(id); }
function open(id: number) { emit('species', id); box.value!.close(); }

const span = (c: Current) => ({ a: c.start, b: c.start + c.counts.length - 1 });
const top = (c: Current) => { let k = 0; c.counts.forEach((n, i) => { if (n > c.counts[k]!) k = i; }); return c.start + k; };
/** Só uma corrente está no caminho da tecla Tab; as setas passam às outras. */
const main = computed(() => at.value?.id ?? [...data.value?.currents ?? []].sort((a, b) => b.counts.reduce((s, n) => s + n, 0) - a.counts.reduce((s, n) => s + n, 0))[0]?.id ?? OTHERS);
function focus(e: FocusEvent, id: number) { if (!(e.target as Element).matches(':focus-visible') || at.value?.id === id) return; const c = by.value.get(id); at.value = { id, i: c ? top(c) : data.value!.ticks.length - 1 }; }
function key(e: KeyboardEvent) {
  const a = at.value, r = river.value; if (!a || !r) return;
  if ((e.key === 'Enter' || e.key === ' ') && a.id) { e.preventDefault(); open(a.id); return; }
  const c = by.value.get(a.id), lim = c ? span(c) : { a: 0, b: data.value!.ticks.length - 1 }, [prev, next, less, more] = down.value ? ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] : ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  const step = e.shiftKey ? 10 : 1; let { id, i } = a;
  if (e.key === prev) i = Math.max(lim.a, i - step); else if (e.key === next) i = Math.min(lim.b, i + step); else if (e.key === 'Home') i = lim.a; else if (e.key === 'End') i = lim.b;
  else if (e.key === less || e.key === more) { const here = r.bands.filter((b) => b.hi[i]! > b.lo[i]!), k = here.findIndex((b) => b.id === id) + (e.key === more ? 1 : -1); id = here[k]?.id ?? id; }
  else return;
  e.preventDefault(); at.value = { id, i }; if (id !== a.id) void nextTick(() => plot.value?.querySelector<SVGElement>(`[data-id="${id}"]`)?.focus());
}
const told = (c: Current) => `${c.from ? `Descende de ${c.from}.` : 'Sem antepassado conhecido.'} ${c.died === null ? `Vive desde o ano ${yearOf(c.born)}` : `Viveu do ano ${yearOf(c.born)} ao ano ${yearOf(c.died)}`} e chegou a ${c.peak}.`;
const others = computed(() => `Bichos de espécies que não chegaram a 12 membros${data.value?.folded ? `, e ${data.value.folded === 1 ? 'mais uma espécie pequena' : `mais ${data.value.folded} espécies pequenas`}` : ''}.`);
/** Para a tabela: quem ia à frente, em cerca de trinta datas. */
const leaders = computed(() => {
  const d = data.value; if (!d) return []; const every = Math.ceil(d.ticks.length / 30), n = d.ticks.length - 1;
  return d.ticks.map((t, i) => ({ t, i })).filter(({ i }) => (n - i) % every === 0).reverse().map(({ t, i }) => { const list = d.currents.map((c) => ({ name: c.name, n: countAt(c, i) })).filter((c) => c.n).sort((a, b) => b.n - a.n); return { t, total: d.others[i]! + list.reduce((s, c) => s + c.n, 0), first: list.slice(0, 3), others: d.others[i]! }; });
});
const listed = computed(() => [...data.value?.currents ?? []].sort((a, b) => b.peak - a.peak));
</script>
<template>
  <dialog ref="box" class="river" aria-labelledby="rio" @close="emit('close')" @keydown.stop>
    <header>
      <h2 id="rio">O rio da vida</h2>
      <div class="tools">
        <div v-if="long" class="group" role="group" aria-label="Período"><button v-for="v in [0, 100, 20]" :key="v" :aria-pressed="range === v" @click="setRange(v)">{{ v ? `${v} anos` : 'Tudo' }}</button></div>
        <button v-if="enough" class="plain" :aria-pressed="table" @click="table = !table; at = null">{{ table ? 'Ver o rio' : 'Ver em tabela' }}</button>
      </div>
      <button class="solid" @click="box!.close()">Voltar à ilha</button>
      <p v-if="enough">Cada corrente é uma espécie: quanto mais larga, mais bichos. O tempo corre para {{ down ? 'baixo' : 'a direita' }}, e as novas nascem encostadas à espécie de que descendem.</p>
      <p v-if="first > DAY" class="since">A contar desde o ano {{ yearOf(first) }}. O que veio antes não ficou medido.</p>
    </header>
    <div v-show="!table" ref="plot" :class="['plot', { down, busy }]">
      <p v-if="failed && !data" class="wait">Não consegui ler o rio. Volto a tentar daqui a nada.</p>
      <p v-else-if="!data" class="wait">A abrir o rio…</p>
      <p v-else-if="!enough" class="wait">O rio ganha uma medida por dia da ilha e precisa de três para se ver. {{ data.ticks.length ? `Já há ${data.ticks.length}.` : 'Ainda não há nenhuma.' }} Aparece aqui sozinho.</p>
      <svg v-else-if="river" :width="size.w" :height="size.h" role="group" :aria-label="`Rio da vida, com ${data.currents.length} espécies. As setas mudam de data e de corrente, Enter abre a ficha.`" @pointerdown="press" @pointermove="move" @pointerleave="leave" @click="click" @keydown="key">
        <g :transform="`translate(${pad.l} ${pad.t})`">
          <g class="years" aria-hidden="true"><template v-for="m in marks" :key="m.year">
            <template v-if="down"><line x1="-6" :x2="inner.w" :y1="m.at" :y2="m.at" /><text x="-10" :y="m.at + 4" text-anchor="end">ano {{ m.year }}</text></template>
            <template v-else><line :x1="m.at" :x2="m.at" y1="0" :y2="inner.h + 6" /><text :x="m.at" :y="inner.h + 22" :text-anchor="m.at < 24 ? 'start' : m.at > inner.w - 24 ? 'end' : 'middle'">ano {{ m.year }}</text></template>
          </template></g>
          <path v-for="b in river.bands" :key="b.id" :d="b.path" :data-id="b.id" :class="['current', { others: !b.id, far: kin && !kin.has(b.id) }]" :style="b.id ? { fill: bodyColor(by.get(b.id)!.hue) } : {}" role="button" :aria-disabled="!b.id" :tabindex="b.id === main ? 0 : -1" :aria-label="b.id ? `${by.get(b.id)!.name}. ${told(by.get(b.id)!)}` : `Outros. ${others}`" @focus="focus($event, b.id)" />
          <template v-for="b in river.bands" :key="b.id"><text v-if="b.label" class="name" :class="{ far: kin && !kin.has(b.id) }" :x="down ? b.label.c : b.label.t" :y="down ? b.label.t : b.label.c" :font-size="b.label.size" :fill="inkOn(by.get(b.id)!.hue)" aria-hidden="true"><tspan v-for="(s, k) in b.label.lines" :key="k" :x="down ? b.label.c : b.label.t" :dy="k ? '1.05em' : b.label.lines.length > 1 ? '-.52em' : 0">{{ s }}</tspan></text></template>
          <g v-if="seen" class="mark" aria-hidden="true"><path :d="seen.b.path" />
            <line v-if="down" x1="0" :x2="inner.w" :y1="seen.t" :y2="seen.t" /><line v-else :x1="seen.t" :x2="seen.t" y1="0" :y2="inner.h" /><circle :cx="seen.x - pad.l" :cy="seen.y - pad.t" r="5" /></g>
          <g class="ruler" aria-hidden="true"><path v-if="down" :d="`M0 -10v-6h${ruler * river.scale}v6`" /><path v-else :d="`M-14 0h6v${ruler * river.scale}h-6`" /><text v-if="down" :x="ruler * river.scale + 6" y="-9">{{ ruler }} bichos</text><text v-else text-anchor="end" :y="ruler * river.scale / 2"><tspan x="-18">{{ ruler }}</tspan><tspan x="-18" dy="14">bichos</tspan></text></g>
        </g>
      </svg>
      <div v-if="enough && (seen || down)" class="tip" :style="place" role="status">
        <template v-if="seen"><p><b>{{ seen.n }}</b> <i v-if="seen.c" :style="{ background: bodyColor(seen.c.hue) }" /><em>{{ seen.name }}</em></p><p>{{ seen.date }}</p><p class="told">{{ seen.c ? told(seen.c) : others }}</p>
          <button v-if="seen.c && down" class="solid" @click="open(seen.c.id)">Abrir a ficha</button></template>
        <p v-else class="told">Toca numa corrente para saberes quem é. Toca outra vez para abrir a ficha.</p>
      </div>
    </div>
    <div v-if="table && data" class="tables">
      <section><h3>Quem ia à frente</h3>
      <div class="scroll"><table><thead><tr><th>Quando</th><th>Total</th><th>Primeira</th><th>Segunda</th><th>Terceira</th><th>Outros</th></tr></thead>
        <tbody><tr v-for="l in leaders" :key="l.t"><th scope="row">{{ dateOf(l.t) }}</th><td>{{ l.total }}</td><td v-for="k in 3" :key="k">{{ l.first[k - 1] ? `${l.first[k - 1]!.name}, ${l.first[k - 1]!.n}` : '' }}</td><td>{{ l.others }}</td></tr></tbody></table></div>
      <p class="quiet">Outros: {{ others.charAt(0).toLowerCase() + others.slice(1) }}</p></section>
      <section class="kinds"><h3>Espécies</h3>
      <div class="scroll"><table><thead><tr><th>Espécie</th><th>Descende de</th><th>Desde</th><th>Até</th><th>Máximo</th><th>Agora</th></tr></thead>
        <tbody><tr v-for="c in listed" :key="c.id"><th scope="row"><button class="link" @click="open(c.id)">{{ c.name }}</button></th><td>{{ c.from || 'ninguém conhecido' }}</td><td>ano {{ yearOf(c.born) }}</td><td>{{ c.died === null ? 'hoje' : `ano ${yearOf(c.died)}` }}</td><td>{{ c.peak }}</td><td>{{ c.now }}</td></tr></tbody></table></div></section>
    </div>
  </dialog>
</template>
