<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import { bodyColor } from '../draw';
import { BANDS, bandOf, bandsOf, between, boxOf, captions, census, DIETS, discs, dotSize, FEW, glance, kinOf, placeOf, placesIn, scatter, sizeOf, SIZES, tags, tell, unit, written, type Band, type Box, type Disc, type Dot, type Kin, type Memory, type Tag } from '../lives';
import { api, live, state, type Critter, type SpeciesRow } from '../net';
import { YEAR, yearOf } from '../river';
const emit = defineEmits<{ close: []; species: [id: number] }>();
interface Panel { band: Band; list: Critter[]; dots: Map<number, Dot>; tags: (Tag & { hue: number })[]; empty: Box[]; /** nos anos que passaram, um círculo por espécie em vez dos pontos */ discs?: Disc[] }
const box = ref<HTMLDialogElement>(), plot = ref<HTMLDivElement>(), table = ref(false), size = ref({ w: 0, h: 0 }), panels = shallowRef<Panel[]>([]), counts = shallowRef(new Map<number, number[]>()), names = shallowRef(new Map<number, string>());
/** A espécie debaixo do ponteiro, em que meio, e onde. */
const at = ref<{ id: number; band: number; x: number; y: number } | null>(null);
let timer = 0, slow = 0, ro: ResizeObserver | null = null, d = 0, shape = '';

/** O que ficou guardado dos anos que passaram, e onde se está: 0 é o ano mais antigo e o último passo é hoje. Entre dois anos, `pos` não é inteiro. */
const kept = shallowRef<Memory | null>(null), pos = ref(0), goal = ref(0), playing = ref(false), today = shallowRef<Kin[]>([]), end = computed(() => kept.value?.ticks.length ?? 0), past = computed(() => pos.value < end.value);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const step = computed(() => Math.round(pos.value)), tickOf = (i: number) => kept.value?.ticks[i] ?? state.status?.tick ?? 0, year = computed(() => yearOf(tickOf(step.value)));
const hues = computed(() => new Map(kept.value?.species.map((s) => [s.id, s.hue]))), called = computed(() => new Map(kept.value?.species.map((s) => [s.id, s.name]))), nameOf = (id: number) => names.value.get(id) ?? called.value.get(id);
const kinAt = (i: number): Kin[] => kept.value?.kin[i] ?? today.value, biggest = computed(() => Math.max(0, ...[...kept.value?.kin ?? [], today.value].flatMap((k) => k.map((s) => s[1]))));

const bands = computed(() => bandsOf(state.hello)), slim = computed(() => size.value.w < 700);
// Com quatro meios, a terra e o ar ficam de um lado e a água do outro, cada um por cima do seu chão.
const cols = computed(() => slim.value ? 1 : bands.value.length === 4 ? 2 : bands.value.length), rows = computed(() => Math.ceil(bands.value.length / cols.value));
const PAD = { l: 66, t: 24, b: 20, gap: 14 };
const inner = computed(() => ({ w: Math.floor((size.value.w - PAD.gap * (cols.value - 1)) / cols.value - PAD.l - 2), h: Math.floor(Math.max(slim.value ? 96 : 130, (size.value.h - PAD.gap * (rows.value - 1)) / rows.value - PAD.t - PAD.b)) }));

function look() {
  if (past.value) return;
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
/** Um instante de um ano que passou, ou do caminho entre dois. */
function recall() {
  const { w, h } = inner.value, i = Math.floor(pos.value), old = panels.value; counts.value = kept.value!.places[step.value] ? placesIn(kept.value!.places[step.value]!, bands.value) : census(live.cur?.critters.values() ?? [], bands.value); if (w < 40) return;
  const all = discs(between(kinAt(i), kinAt(i + 1), pos.value - i), w, h, unit(biggest.value, w, h)), had = new Set(old.flatMap((p) => p.tags.map((t) => t.id))), rank = (c: Disc) => c.n * (had.has(c.id) ? 1.25 : 1), most = Math.max(2, Math.min(4, Math.round(w * h / 40000)));
  panels.value = bands.value.map((band) => {
    const mine = all.filter((c) => c.band === band.id), big = mine.filter((c) => c.alpha > 0.5 && c.n >= FEW).sort((a, b) => rank(b) - rank(a)).slice(0, most).map((c) => ({ ...c, name: nameOf(c.id) ?? '' }));
    return { band, list: [], dots: new Map(), empty: [], discs: mine, tags: captions(big, mine, w, h, written(counts.value.get(band.id)!, w, h), old.find((p) => p.band.id === band.id)?.tags).map((t) => ({ ...t, hue: hue(t.id) })) };
  });
  void nextTick(paint);
}
const hue = (id: number) => hues.value.get(id) ?? hueOf([...live.cur?.critters.values() ?? []].filter((c) => c.species === id));
let raf = 0, then = 0, wait = 0;
/** Os anos passam todos em menos de um minuto, mas nunca tão depressa que não se vejam nem tão devagar que cansem. */
const pace = computed(() => Math.max(110, Math.min(900, 45_000 / Math.max(1, end.value))));
function run() { if (!raf) { then = performance.now(); raf = requestAnimationFrame(tick); } }
function tick(now: number) {
  const dt = Math.min(250, Math.max(0, now - then)); then = now; raf = 0;
  if (!playing.value) { const far = goal.value - pos.value; pos.value = still || Math.abs(far) < 0.01 ? goal.value : pos.value + far * (1 - Math.exp(-dt / 90)); }
  // Quem pediu menos movimento vê um ano parado de cada vez, em vez de os ver deslizar.
  else if (still) { if ((wait += dt) > 700) { wait = 0; pos.value = Math.min(end.value, Math.round(pos.value) + Math.ceil(end.value / 80)); } }
  else pos.value = Math.min(end.value, pos.value + dt / pace.value);
  if (playing.value) { goal.value = pos.value; if (!past.value) playing.value = false; }
  if (past.value) recall(); else { shape = ''; look(); }
  if (playing.value || pos.value !== goal.value) raf = requestAnimationFrame(tick);
}
/** Vai a um ano. Para um passo pequeno ou grande, o mapa desliza até lá. */
function go(i: number) { recount(); at.value = null; playing.value = false; goal.value = i; run(); }
function play() { if (playing.value) { go(Math.ceil(pos.value)); return; } recount(); at.value = null; if (!past.value) pos.value = 0; wait = 0; playing.value = true; run(); }
const recount = () => { if (!past.value) today.value = kinOf(live.cur?.critters.values() ?? [], (id) => names.value.has(id)); };
async function remember() {
  try {
    const m = await api<Memory>('memoria'), was = kept.value, now = !past.value, shift = (v: number) => { const i = Math.floor(v), t = was?.ticks[i]; if (t === undefined) return m.ticks.length; const k = m.ticks.findIndex((x) => x >= t); return Math.min(m.ticks.length, (k < 0 ? m.ticks.length : k) + v - i); };
    const p = now ? m.ticks.length : shift(pos.value), g = now ? m.ticks.length : shift(goal.value); kept.value = m; pos.value = p; goal.value = playing.value ? p : g;
  } catch { /* sem memória, o mapa de hoje vê-se na mesma */ }
}
/** A frase muda de tamanho de ano para ano: guarda-se a altura da maior, para o mapa não saltar. */
const said = ref<HTMLParagraphElement>(), tall = ref(0), words = computed(() => playing.value ? glance(counts.value, year.value) : tell(counts.value, past.value ? year.value : undefined));
watch(words, () => { if (end.value) tall.value = Math.max(tall.value, said.value?.offsetHeight ?? 0); }, { flush: 'post' });
watch(() => size.value.w, () => { tall.value = 0; });

function paint() {
  const { w, h } = inner.value, id = at.value?.id, ratio = Math.min(3, devicePixelRatio || 1);
  panels.value.forEach((p) => {
    const c = plot.value?.querySelector<HTMLCanvasElement>(`canvas[data-band="${p.band.id}"]`); if (!c) return;
    if (c.width !== Math.round(w * ratio) || c.height !== Math.round(h * ratio)) { c.width = Math.round(w * ratio); c.height = Math.round(h * ratio); }
    const g = c.getContext('2d')!; g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, w, h);
    const draw = (l: Critter[], alpha: number) => { g.globalAlpha = alpha; g.lineWidth = Math.min(1, d / 6); g.strokeStyle = '#10213f'; for (const b of l) { const o = p.dots.get(b.id)!; g.beginPath(); g.arc(o.x, o.y, d / 2 - g.lineWidth / 2, 0, 7); g.fillStyle = bodyColor(b.hue); g.fill(); g.stroke(); } };
    if (p.discs) { g.strokeStyle = '#10213f'; for (const o of p.discs) { g.globalAlpha = o.alpha * (id === undefined ? 0.82 : o.id === id ? 1 : 0.16); g.lineWidth = o.r > 6 ? 1.2 : 0.8; g.beginPath(); g.arc(o.x, o.y, o.r, 0, 7); g.fillStyle = bodyColor(hue(o.id)); g.fill(); g.stroke(); } return; }
    if (id === undefined) draw(p.list, 1); else { draw(p.list.filter((b) => b.species !== id), 0.16); draw(p.list.filter((b) => b.species === id), 1); }
  });
}
async function call() { try { const r = await api<{ rows: SpeciesRow[] }>('especies'); names.value = new Map(r.rows.map((s) => [s.id, s.name])); if (!at.value) look(); } catch { /* sem nomes, os pontos veem-se na mesma */ }
  if (!kept.value || (state.status?.tick ?? 0) - (kept.value.ticks.at(-1) ?? 0) >= YEAR) await remember(); }
onMounted(() => {
  box.value!.showModal(); void call();
  // Enquanto alguém aponta para um bicho, o mapa não se mexe.
  timer = window.setInterval(() => { if (!at.value) look(); }, 1500); slow = window.setInterval(call, 10_000);
  ro = new ResizeObserver(([e]) => { const r = e!.contentRect; if (r.width) { size.value = { w: r.width, h: r.height }; if (past.value) recall(); else look(); } }); ro.observe(plot.value!);
});
onUnmounted(() => { cancelAnimationFrame(raf); clearInterval(timer); clearInterval(slow); ro?.disconnect(); });

const show = (v: typeof at.value) => { if (v && past.value && (playing.value || pos.value !== goal.value)) return; if (v?.id === at.value?.id && v?.band === at.value?.band) { if (v) at.value = v; return; } at.value = v; paint();
  // No telemóvel a ficha fica em baixo: o painel tocado sobe, se ela o tapasse.
  if (v && slim.value) void nextTick(() => { const f = plot.value, a = f?.querySelector(`canvas[data-band="${v.band}"]`)?.closest('figure'), b = f?.querySelector('.tip'); if (f && a && b) f.scrollTop += Math.max(0, a.getBoundingClientRect().bottom - b.getBoundingClientRect().top + 4); });
};
/** A cor é um círculo: a média faz-se à volta dele. */
const hueOf = (l: Critter[]) => (Math.atan2(l.reduce((s, c) => s + Math.sin(c.hue * 2 * Math.PI), 0), l.reduce((s, c) => s + Math.cos(c.hue * 2 * Math.PI), 0)) / (2 * Math.PI) + 1) % 1;
const seen = computed(() => {
  const a = at.value; if (!a) return null;
  if (past.value) { const k = kinAt(step.value).find((s) => s[0] === a.id); if (!k) return null; const kind = placeOf({ r: 4 + k[3] / 10, diet: k[2] / 100, aqua: 0 });
    return { id: a.id, named: true, name: nameOf(a.id) ?? '', n: k[1] === 1 ? '1 bicho' : `${Math.round(k[1])} bichos`, hue: hue(a.id), eats: `No ano ${year.value} ${k[1] === 1 ? 'comia' : 'comiam'} ${DIETS[Math.floor(kind / 3)]}. Tamanho médio: ${Math.round(k[3])} em 100.`, where: `Viviam sobretudo ${BANDS[k[4]]!.at}.` }; }
  const all = panels.value.flatMap((p) => p.list.filter((c) => c.species === a.id)); if (!all.length) return null;
  const mean = (f: (c: Critter) => number) => all.reduce((s, c) => s + f(c), 0) / all.length, r = mean((c) => c.r / (c.stage || 1)), diet = mean((c) => c.diet), kind = placeOf({ r, diet, aqua: 0 });
  const where = panels.value.map((p) => ({ at: p.band.at, n: p.list.filter((c) => c.species === a.id).length })).filter((p) => p.n).sort((x, y) => y.n - x.n);
  return { id: a.id, named: names.value.has(a.id), name: names.value.get(a.id) ?? 'Ainda sem nome', n: all.length === 1 ? '1 bicho' : `${all.length} bichos`, hue: hueOf(all), eats: `${all.length === 1 ? 'Come' : 'Comem'} ${DIETS[Math.floor(kind / 3)]}. Tamanho: ${Math.round(sizeOf({ r }) * 100)} em 100.`, where: where.length === 1 ? `${all.length === 1 ? 'Vive' : 'Vivem todos'} ${where[0]!.at}.` : `${where.map((p) => `${p.n} ${p.at}`).join(', ')}.` };
});
const tip = computed(() => { const a = at.value; if (!a || slim.value) return {}; const i = bands.value.findIndex((b) => b.id === a.band), c = Math.floor(i / rows.value), r = i % rows.value, x = c * (PAD.l + inner.value.w + 2 + PAD.gap) + PAD.l + a.x, y = r * (PAD.t + inner.value.h + PAD.b + PAD.gap) + PAD.t + a.y, right = x > size.value.w / 2; return { left: right ? 'auto' : `${x + 16}px`, right: right ? `${size.value.w - x + 16}px` : 'auto', top: `${Math.max(0, Math.min(size.value.h - 130, y - 50))}px` }; });

let touch = false;
function find(e: PointerEvent, p: Panel) {
  const b = (e.currentTarget as HTMLElement).getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
  if (p.discs) { const slack = e.pointerType === 'mouse' ? 3 : 12, o = playing.value ? undefined : p.discs.findLast((c) => Math.hypot(c.x - x, c.y - y) <= c.r + slack); return o ? { id: o.id, band: p.band.id, x, y } : null; }
  let best: Critter | null = null, near = (e.pointerType === 'mouse' ? 10 : 22) ** 2;
  for (const c of p.list) { const o = p.dots.get(c.id)!, v = (o.x - x) ** 2 + (o.y - y) ** 2; if (v < near) { near = v; best = c; } }
  return best && { id: best.species, band: p.band.id, x, y };
}
const move = (e: PointerEvent, p: Panel) => { touch = e.pointerType !== 'mouse'; if (!touch) show(find(e, p)); };
// Com o dedo, o toque mostra quem é, e a ficha abre-se no botão.
const tap = (e: MouseEvent, p: Panel) => { if (playing.value) { play(); return; } const v = find(e as PointerEvent, p); if (touch || slim.value) show(v); else if (v) open(v.id); };
const label = (t: Tag, p: Panel) => { const v = { id: t.id, band: p.band.id, x: t.x, y: t.y + 74 }; if (touch || slim.value) show(v); else open(t.id); };
function open(id: number) { if (nameOf(id) === undefined) return; emit('species', id); box.value!.close(); }
const people = (p: Panel) => { const n = p.discs ? counts.value.get(p.band.id)?.reduce((s, k) => s + k, 0) ?? 0 : p.list.length; return n === 1 ? '1 bicho' : `${n} bichos`; };
const COLOURS = ['#e3f0f6', '#dfe9c6', '#bfe0ea', '#9cc3da'];
</script>
<template>
  <dialog ref="box" class="river lives" aria-labelledby="vidas" @close="emit('close')" @keydown.stop @pointerdown="(e) => { touch = e.pointerType !== 'mouse'; }">
    <header>
      <h2 id="vidas">O mapa das vidas</h2>
      <div class="tools"><button class="plain" :aria-pressed="table" @click="table = !table; at = null">{{ table ? 'Ver o mapa' : 'Ver em tabela' }}</button></div>
      <button class="solid" @click="box!.close()">Voltar à ilha</button>
      <p v-if="counts.size" ref="said" class="said" :style="end ? { minHeight: `${tall}px` } : {}">{{ words }}</p>
      <p v-if="past" class="how">Cada círculo é uma espécie, posta onde estava a média da sua gente: quanto maior, mais bichos. Os números dizem quantos havia em cada lugar, com os que não têm nome.</p>
      <p v-else class="how">Cada ponto é um bicho vivo, na sua cor. Para a direita, mais carne; para cima, maior corpo. Onde há muitos iguais, os pontos chegam-se para o lado.</p>
    </header>
    <div v-show="!table" ref="plot" class="field">
      <p v-if="!panels.length" class="wait">A abrir o mapa…</p>
      <div v-else class="bands" :style="{ gridTemplateRows: `repeat(${rows}, max-content)`, gap: `${PAD.gap}px` }">
        <figure v-for="p in panels" :key="p.band.id" :style="{ padding: `${PAD.t}px 2px ${PAD.b}px ${PAD.l}px` }">
          <figcaption :style="{ left: `${PAD.l}px` }"><b>{{ p.band.title }}</b> {{ people(p) }}<small>{{ p.band.who }}</small></figcaption>
          <span v-for="(s, i) in SIZES" :key="s" class="tall" :style="{ top: `${PAD.t + inner.h * (2.5 - i) / 3}px`, width: `${PAD.l - 8}px` }">{{ s }}</span>
          <span v-for="(s, i) in DIETS" :key="s" class="eats" :style="{ left: `${PAD.l + boxOf(i * 3, inner.w, 1).x}px`, width: `${boxOf(i * 3, inner.w, 1).w}px` }">{{ s }}</span>
          <div class="ground" :style="{ width: `${inner.w}px`, height: `${inner.h}px`, background: COLOURS[BANDS.indexOf(p.band)] }" @pointermove="move($event, p)" @pointerleave="(e) => e.pointerType === 'mouse' && show(null)" @click="tap($event, p)">
            <i v-for="k in 9" :key="k" :style="{ left: `${boxOf(k - 1, inner.w, inner.h).x}px`, top: `${boxOf(k - 1, inner.w, inner.h).y}px`, width: `${boxOf(k - 1, inner.w, inner.h).w}px`, height: `${boxOf(k - 1, inner.w, inner.h).h}px` }" :class="{ nobody: !counts.get(p.band.id)?.[k - 1] }">{{ counts.get(p.band.id)?.[k - 1] ? '' : 'ninguém' }}<b v-if="p.discs && counts.get(p.band.id)?.[k - 1]">{{ counts.get(p.band.id)![k - 1] }}</b></i>
            <canvas :data-band="p.band.id" :style="{ width: `${inner.w}px`, height: `${inner.h}px` }" role="img" :aria-label="`${p.band.title}: ${people(p)}. A tabela diz quantos há em cada lugar.`" />
            <button v-for="t in p.tags" :key="t.id" :class="{ far: at && at.id !== t.id }" :style="{ left: `${t.x}px`, top: `${t.y}px`, width: `${t.w}px` }" @click.stop="label(t, p)" @focus="(e) => (e.target as Element).matches(':focus-visible') && show({ id: t.id, band: p.band.id, x: t.x, y: t.y + 74 })" @pointerenter="(e) => e.pointerType === 'mouse' && show({ id: t.id, band: p.band.id, x: t.x, y: t.y + 74 })" @pointermove.stop><i :style="{ background: bodyColor(t.hue) }" />{{ t.name }}</button>
          </div>
        </figure>
      </div>
      <div v-if="seen" class="tip" :style="tip" role="status"><p><b>{{ seen.n }}</b> <i :style="{ background: bodyColor(seen.hue) }" /><em>{{ seen.name }}</em></p><p class="told">{{ seen.eats }}</p><p class="told">{{ seen.where }}</p>
        <button v-if="slim && seen.named" class="solid" @click="open(seen.id)">Abrir a ficha</button></div>
    </div>
    <div v-if="table" class="tables"><section><h3>{{ past ? `Quantos viviam em cada lugar no ano ${year}` : 'Quantos vivem em cada lugar' }}</h3><div class="scroll"><table><thead><tr><th>Comem</th><th>Tamanho</th><th v-for="b in bands" :key="b.id">{{ b.title }}</th></tr></thead>
      <tbody><tr v-for="k in 9" :key="k"><th scope="row">{{ DIETS[Math.floor((k - 1) / 3)] }}</th><td>{{ SIZES[(k - 1) % 3] }}</td><td v-for="b in bands" :key="b.id">{{ counts.get(b.id)?.[k - 1] ?? 0 }}</td></tr></tbody></table></div></section>
      <section v-if="past" class="kinds"><h3>Espécies do ano {{ year }}</h3><div class="scroll"><table><thead><tr><th>Espécie</th><th>Vivia</th><th>Bichos</th><th>Carne na dieta</th><th>Tamanho</th></tr></thead>
        <tbody><tr v-for="k in kinAt(step)" :key="k[0]"><th scope="row"><button class="link" @click="open(k[0])">{{ nameOf(k[0]) }}</button></th><td>{{ BANDS[k[4]]!.at }}</td><td>{{ k[1] }}</td><td>{{ Math.round(k[2]) }}%</td><td>{{ Math.round(k[3]) }}</td></tr></tbody></table></div></section></div>
    <div v-if="end" class="past" role="group" aria-label="Os anos que passaram">
      <button class="solid" @click="play">{{ playing ? 'Parar' : 'Ver os anos' }}</button><b>Ano {{ year }}</b>
      <input type="range" min="0" :max="end" :step="playing ? 'any' : 1" :value="playing ? pos : goal" aria-label="Ano do mapa" :aria-valuetext="past ? `Ano ${year}` : `Hoje, ano ${year}`" @input="go(+($event.target as HTMLInputElement).value)" />
      <button class="plain" :aria-pressed="!past" @click="go(end)">Hoje</button>
    </div>
  </dialog>
</template>
