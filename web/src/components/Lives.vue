<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef } from 'vue';
import { bodyColor } from '../draw';
import { BANDS, bandOf, bandsOf, boxOf, census, DIETS, dotSize, FEW, placeOf, scatter, sizeOf, SIZES, tags, tell, type Band, type Box, type Dot, type Tag } from '../lives';
import { api, live, state, type Critter, type SpeciesRow } from '../net';
const emit = defineEmits<{ close: []; species: [id: number] }>();
interface Panel { band: Band; list: Critter[]; dots: Map<number, Dot>; tags: (Tag & { hue: number })[]; empty: Box[] }
const box = ref<HTMLDialogElement>(), plot = ref<HTMLDivElement>(), table = ref(false), size = ref({ w: 0, h: 0 }), panels = shallowRef<Panel[]>([]), counts = shallowRef(new Map<number, number[]>()), names = shallowRef(new Map<number, string>());
/** A espécie debaixo do ponteiro, em que meio, e onde. */
const at = ref<{ id: number; band: number; x: number; y: number } | null>(null);
let timer = 0, slow = 0, ro: ResizeObserver | null = null, d = 0, shape = '';

const bands = computed(() => bandsOf(state.hello)), slim = computed(() => size.value.w < 700);
// Com quatro meios, a terra e o ar ficam de um lado e a água do outro, cada um por cima do seu chão.
const cols = computed(() => slim.value ? 1 : bands.value.length === 4 ? 2 : bands.value.length), rows = computed(() => Math.ceil(bands.value.length / cols.value));
const PAD = { l: 66, t: 24, b: 20, gap: 14 };
const inner = computed(() => ({ w: Math.floor((size.value.w - PAD.gap * (cols.value - 1)) / cols.value - PAD.l - 2), h: Math.floor(Math.max(slim.value ? 96 : 130, (size.value.h - PAD.gap * (rows.value - 1)) / rows.value - PAD.t - PAD.b)) }));

function look() {
  const { w, h } = inner.value, cur = live.cur; if (!cur || !size.value.w || w < 40) return;
  const all = [...cur.critters.values()], n = census(all, bands.value), fit = dotSize(n, w, h), now = `${w} ${h} ${bands.value.length}`;
  // Os pontos só mudam de tamanho quando faz mesmo diferença, para o mapa não estremecer.
  const fresh = now !== shape || fit < d || fit > d + 1; if (fresh) { d = fit; shape = now; }
  const of = new Map<string, Critter[]>(), home = new Map<number, [number, number]>(); for (const c of all) { const k = `${c.species} ${bandOf(c)}`, l = of.get(k); if (l) l.push(c); else of.set(k, [c]); }
  // Cada espécie tem o nome escrito uma só vez, no meio em que tem mais gente.
  for (const [k, l] of of) { const [id, b] = k.split(' ').map(Number) as [number, number]; if (l.length >= FEW && l.length > (home.get(id)?.[1] ?? 0) && names.value.has(id)) home.set(id, [b, l.length]); }
  const area = w * h, most = Math.max(2, Math.min(4, Math.round(area / 40000)));
  panels.value = bands.value.map((band) => {
    const list = all.filter((c) => bandOf(c) === band.id), old = fresh ? undefined : panels.value.find((p) => p.band.id === band.id), dots = scatter(list, w, h, d, old?.dots), empty = n.get(band.id)!.flatMap((k, i) => k ? [] : [boxOf(i, w, h)]);
    // Quem já tem o nome escrito só o perde para uma espécie claramente maior.
    const had = new Set(panels.value.flatMap((p) => p.tags.map((t) => t.id))), rank = ([id, v]: [number, [number, number]]) => v[1] * (had.has(id) ? 1.25 : 1);
    const big = [...home].filter(([, v]) => v[0] === band.id).sort((a, b) => rank(b) - rank(a)).slice(0, most).map(([id]) => ({ id, name: names.value.get(id)!, dots: of.get(`${id} ${band.id}`)!.map((c) => dots.get(c.id)!) }));
    return { band, list, dots, empty, tags: tags(big, [...dots.values()], empty, w, h, old?.tags).map((t) => ({ ...t, hue: hueOf(of.get(`${t.id} ${band.id}`)!) })) };
  });
  counts.value = n; if (at.value && !all.some((c) => c.species === at.value!.id)) at.value = null; void nextTick(paint);
}
function paint() {
  const { w, h } = inner.value, id = at.value?.id, ratio = Math.min(3, devicePixelRatio || 1);
  panels.value.forEach((p) => {
    const c = plot.value?.querySelector<HTMLCanvasElement>(`canvas[data-band="${p.band.id}"]`); if (!c) return;
    if (c.width !== Math.round(w * ratio) || c.height !== Math.round(h * ratio)) { c.width = Math.round(w * ratio); c.height = Math.round(h * ratio); }
    const g = c.getContext('2d')!; g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, w, h);
    const draw = (l: Critter[], alpha: number) => { g.globalAlpha = alpha; g.lineWidth = Math.min(1, d / 6); g.strokeStyle = '#10213f'; for (const b of l) { const o = p.dots.get(b.id)!; g.beginPath(); g.arc(o.x, o.y, d / 2 - g.lineWidth / 2, 0, 7); g.fillStyle = bodyColor(b.hue); g.fill(); g.stroke(); } };
    if (id === undefined) draw(p.list, 1); else { draw(p.list.filter((b) => b.species !== id), 0.16); draw(p.list.filter((b) => b.species === id), 1); }
  });
}
async function call() { try { const r = await api<{ rows: SpeciesRow[] }>('especies'); names.value = new Map(r.rows.map((s) => [s.id, s.name])); if (!at.value) look(); } catch { /* sem nomes, os pontos veem-se na mesma */ } }
onMounted(() => {
  box.value!.showModal(); void call();
  // Enquanto alguém aponta para um bicho, o mapa não se mexe.
  timer = window.setInterval(() => { if (!at.value) look(); }, 1500); slow = window.setInterval(call, 10_000);
  ro = new ResizeObserver(([e]) => { const r = e!.contentRect; if (r.width) { size.value = { w: r.width, h: r.height }; look(); } }); ro.observe(plot.value!);
});
onUnmounted(() => { clearInterval(timer); clearInterval(slow); ro?.disconnect(); });

const show = (v: typeof at.value) => { if (v?.id === at.value?.id && v?.band === at.value?.band) { if (v) at.value = v; return; } at.value = v; paint();
  // No telemóvel a ficha fica em baixo: o painel tocado sobe, se ela o tapasse.
  if (v && slim.value) void nextTick(() => { const f = plot.value, a = f?.querySelector(`canvas[data-band="${v.band}"]`)?.closest('figure'), b = f?.querySelector('.tip'); if (f && a && b) f.scrollTop += Math.max(0, a.getBoundingClientRect().bottom - b.getBoundingClientRect().top + 4); });
};
/** A cor é um círculo: a média faz-se à volta dele. */
const hueOf = (l: Critter[]) => (Math.atan2(l.reduce((s, c) => s + Math.sin(c.hue * 2 * Math.PI), 0), l.reduce((s, c) => s + Math.cos(c.hue * 2 * Math.PI), 0)) / (2 * Math.PI) + 1) % 1;
const seen = computed(() => {
  const a = at.value; if (!a) return null; const all = panels.value.flatMap((p) => p.list.filter((c) => c.species === a.id)); if (!all.length) return null;
  const mean = (f: (c: Critter) => number) => all.reduce((s, c) => s + f(c), 0) / all.length, r = mean((c) => c.r), diet = mean((c) => c.diet), kind = placeOf({ r, diet, aqua: 0 });
  const where = panels.value.map((p) => ({ at: p.band.at, n: p.list.filter((c) => c.species === a.id).length })).filter((p) => p.n).sort((x, y) => y.n - x.n);
  return { id: a.id, named: names.value.has(a.id), name: names.value.get(a.id) ?? 'Ainda sem nome', n: all.length === 1 ? '1 bicho' : `${all.length} bichos`, hue: hueOf(all), eats: `${all.length === 1 ? 'Come' : 'Comem'} ${DIETS[Math.floor(kind / 3)]}. Tamanho: ${Math.round(sizeOf({ r }) * 100)} em 100.`, where: where.length === 1 ? `${all.length === 1 ? 'Vive' : 'Vivem todos'} ${where[0]!.at}.` : `${where.map((p) => `${p.n} ${p.at}`).join(', ')}.` };
});
const tip = computed(() => { const a = at.value; if (!a || slim.value) return {}; const i = bands.value.findIndex((b) => b.id === a.band), c = Math.floor(i / rows.value), r = i % rows.value, x = c * (PAD.l + inner.value.w + 2 + PAD.gap) + PAD.l + a.x, y = r * (PAD.t + inner.value.h + PAD.b + PAD.gap) + PAD.t + a.y, right = x > size.value.w / 2; return { left: right ? 'auto' : `${x + 16}px`, right: right ? `${size.value.w - x + 16}px` : 'auto', top: `${Math.max(0, Math.min(size.value.h - 130, y - 50))}px` }; });

let touch = false;
function find(e: PointerEvent, p: Panel) {
  const b = (e.currentTarget as HTMLElement).getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best: Critter | null = null, near = (e.pointerType === 'mouse' ? 10 : 22) ** 2;
  for (const c of p.list) { const o = p.dots.get(c.id)!, v = (o.x - x) ** 2 + (o.y - y) ** 2; if (v < near) { near = v; best = c; } }
  return best && { id: best.species, band: p.band.id, x, y };
}
const move = (e: PointerEvent, p: Panel) => { touch = e.pointerType !== 'mouse'; if (!touch) show(find(e, p)); };
// Com o dedo, o toque mostra quem é, e a ficha abre-se no botão.
const tap = (e: MouseEvent, p: Panel) => { const v = find(e as PointerEvent, p); if (touch || slim.value) show(v); else if (v) open(v.id); };
const label = (t: Tag, p: Panel) => { const v = { id: t.id, band: p.band.id, x: t.x, y: t.y + 74 }; if (touch || slim.value) show(v); else open(t.id); };
function open(id: number) { if (!names.value.has(id)) return; emit('species', id); box.value!.close(); }
const COLOURS = ['#e3f0f6', '#dfe9c6', '#bfe0ea', '#9cc3da'];
</script>
<template>
  <dialog ref="box" class="river lives" aria-labelledby="vidas" @close="emit('close')" @keydown.stop @pointerdown="(e) => { touch = e.pointerType !== 'mouse'; }">
    <header>
      <h2 id="vidas">O mapa das vidas</h2>
      <div class="tools"><button class="plain" :aria-pressed="table" @click="table = !table; at = null">{{ table ? 'Ver o mapa' : 'Ver em tabela' }}</button></div>
      <button class="solid" @click="box!.close()">Voltar à ilha</button>
      <p v-if="counts.size" class="said">{{ tell(counts) }}</p>
      <p class="how">Cada ponto é um bicho vivo, na sua cor. Para a direita, mais carne; para cima, maior corpo. Onde há muitos iguais, os pontos chegam-se para o lado.</p>
    </header>
    <div v-show="!table" ref="plot" class="field">
      <p v-if="!panels.length" class="wait">A abrir o mapa…</p>
      <div v-else class="bands" :style="{ gridTemplateRows: `repeat(${rows}, max-content)`, gap: `${PAD.gap}px` }">
        <figure v-for="p in panels" :key="p.band.id" :style="{ padding: `${PAD.t}px 2px ${PAD.b}px ${PAD.l}px` }">
          <figcaption :style="{ left: `${PAD.l}px` }"><b>{{ p.band.title }}</b> {{ p.list.length === 1 ? '1 bicho' : `${p.list.length} bichos` }}<small>{{ p.band.who }}</small></figcaption>
          <span v-for="(s, i) in SIZES" :key="s" class="tall" :style="{ top: `${PAD.t + inner.h * (2.5 - i) / 3}px`, width: `${PAD.l - 8}px` }">{{ s }}</span>
          <span v-for="(s, i) in DIETS" :key="s" class="eats" :style="{ left: `${PAD.l + boxOf(i * 3, inner.w, 1).x}px`, width: `${boxOf(i * 3, inner.w, 1).w}px` }">{{ s }}</span>
          <div class="ground" :style="{ width: `${inner.w}px`, height: `${inner.h}px`, background: COLOURS[BANDS.indexOf(p.band)] }" @pointermove="move($event, p)" @pointerleave="(e) => e.pointerType === 'mouse' && show(null)" @click="tap($event, p)">
            <i v-for="k in 9" :key="k" :style="{ left: `${boxOf(k - 1, inner.w, inner.h).x}px`, top: `${boxOf(k - 1, inner.w, inner.h).y}px`, width: `${boxOf(k - 1, inner.w, inner.h).w}px`, height: `${boxOf(k - 1, inner.w, inner.h).h}px` }" :class="{ nobody: !counts.get(p.band.id)?.[k - 1] }">{{ counts.get(p.band.id)?.[k - 1] ? '' : 'ninguém' }}</i>
            <canvas :data-band="p.band.id" :style="{ width: `${inner.w}px`, height: `${inner.h}px` }" role="img" :aria-label="`${p.band.title}: ${p.list.length} bichos. A tabela diz quantos há em cada lugar.`" />
            <button v-for="t in p.tags" :key="t.id" :class="{ far: at && at.id !== t.id }" :style="{ left: `${t.x}px`, top: `${t.y}px`, width: `${t.w}px` }" @click.stop="label(t, p)" @focus="(e) => (e.target as Element).matches(':focus-visible') && show({ id: t.id, band: p.band.id, x: t.x, y: t.y + 74 })" @pointerenter="(e) => e.pointerType === 'mouse' && show({ id: t.id, band: p.band.id, x: t.x, y: t.y + 74 })" @pointermove.stop><i :style="{ background: bodyColor(t.hue) }" />{{ t.name }}</button>
          </div>
        </figure>
      </div>
      <div v-if="seen" class="tip" :style="tip" role="status"><p><b>{{ seen.n }}</b> <i :style="{ background: bodyColor(seen.hue) }" /><em>{{ seen.name }}</em></p><p class="told">{{ seen.eats }}</p><p class="told">{{ seen.where }}</p>
        <button v-if="slim && seen.named" class="solid" @click="open(seen.id)">Abrir a ficha</button></div>
    </div>
    <div v-if="table" class="tables"><section><h3>Quantos vivem em cada lugar</h3><div class="scroll"><table><thead><tr><th>Comem</th><th>Tamanho</th><th v-for="b in bands" :key="b.id">{{ b.title }}</th></tr></thead>
      <tbody><tr v-for="k in 9" :key="k"><th scope="row">{{ DIETS[Math.floor((k - 1) / 3)] }}</th><td>{{ SIZES[(k - 1) % 3] }}</td><td v-for="b in bands" :key="b.id">{{ counts.get(b.id)?.[k - 1] ?? 0 }}</td></tr></tbody></table></div></section></div>
  </dialog>
</template>
