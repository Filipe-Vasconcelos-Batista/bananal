<script setup lang="ts">
/** O filme do mundo: a terra, a erva, as árvores e os bichos, de dez em dez anos. Só lê o que a ilha já guardou, e não manda nada para lá. */
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import { paintRelief } from './atlas';
import { changes, many, openSheet, pickEvery, readDots, span, sums, type Scene } from './decades';
import { paintBeings } from './draw';
import { api } from './net';
import { yearOf } from './river';
document.documentElement.classList.add('reading'); document.title = 'O filme do mundo';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, WIDE = 960;
const cv = ref<HTMLCanvasElement>(), sheets = ref<number[]>([]), dots = shallowRef<Scene[]>([]), every = ref(10), at = ref(0), playing = ref(false), failed = ref(false), missed = ref(false);
const now = shallowRef<Scene | null>(null), before = shallowRef<Scene | null>(null), kept = new Map<number, Scene>(); let timer = 0, asked = 0;
const bytes = async (path: string) => { const r = await fetch(`/api/${path}`); if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.arrayBuffer(); };
const all = computed(() => [...dots.value.map((d) => d.tick), ...sheets.value]), ticks = computed(() => pickEvery(all.value, every.value)), last = computed(() => ticks.value.length - 1);
async function scene(t: number): Promise<Scene> {
  const old = kept.get(t) ?? dots.value.find((d) => d.tick === t); if (old) return old;
  const s = await openSheet(await bytes(`atlas/folha?quando=${t}`)); kept.set(t, s); if (kept.size > 60) kept.delete(kept.keys().next().value!); return s;
}
async function show(i: number) {
  const mine = ++asked, t = ticks.value[i]; if (t === undefined) return;
  try { const [a, b] = await Promise.all([i ? scene(ticks.value[i - 1]!) : null, scene(t)]); if (mine !== asked) return; before.value = a; now.value = b; missed.value = false; } catch { if (mine === asked) { missed.value = true; stop(); } }
}
const load = async () => {
  failed.value = false;
  try {
    sheets.value = (await api<{ folhas: number[] }>('atlas')).folhas; if (!sheets.value.length) return; const first = await scene(sheets.value[0]!);
    // Sem os anos antigos o filme vê-se na mesma, a partir da primeira folha.
    try { dots.value = readDots(await bytes('filme/antes'), first.tw, first.th); } catch { dots.value = []; }
    at.value = last.value; await show(at.value);
  } catch { failed.value = true; }
};
onMounted(load); onUnmounted(() => clearTimeout(timer));
// O passo mais curto passa depressa; quem pediu menos movimento tem mais tempo entre imagens.
const pace = computed(() => every.value === 1 ? still ? 1500 : 450 : still ? 4000 : 2200);
const stop = () => { playing.value = false; clearTimeout(timer); };
async function turn() { if (!playing.value) return; if (at.value >= last.value) { stop(); return; } at.value++; await show(at.value); if (at.value < last.value) void scene(ticks.value[at.value + 1]!).catch(() => {}); if (playing.value) timer = window.setTimeout(turn, at.value >= last.value ? 0 : pace.value); }
async function play() { if (playing.value) { stop(); return; } playing.value = true; if (at.value >= last.value) { at.value = 0; await show(0); } if (playing.value) timer = window.setTimeout(turn, pace.value); }
function slide(e: Event) { stop(); at.value = +(e.target as HTMLInputElement).value; void show(at.value); }
/** Muda o passo sem sair do sítio: fica na imagem mais perto daquela em que se estava. */
function step(n: number) { const t = ticks.value[at.value] ?? 0; stop(); every.value = n; at.value = ticks.value.reduce((best, x, i) => Math.abs(x - t) < Math.abs(ticks.value[best]! - t) ? i : best, 0); void show(at.value); }
const sum = computed(() => now.value && sums(now.value)), told = computed(() => before.value && now.value ? changes(before.value, now.value) : []), fast = computed(() => playing.value && every.value === 1);
const caption = computed(() => { const s = sum.value; return s ? `O mundo no ano ${yearOf(now.value!.tick)}: ${many(s.bichos, 'bicho', 'bichos')}${s.arvores === null ? ', sem o mapa da terra' : `, ${many(s.arvores, 'árvore', 'árvores')}, ${s.terra}% de terra`}` : ''; });
watch([now, cv], () => {
  const s = now.value, c = cv.value; if (!s || !c) return; const k = Math.max(1, Math.round(WIDE / s.tw)); if (c.width !== s.tw * k) c.width = s.tw * k; if (c.height !== s.th * k) c.height = s.th * k; const g = c.getContext('2d')!;
  if (s.relief) { const img = g.createImageData(c.width, c.height); paintRelief(img, s.relief, s.sea, s.tw, s.th, k, s.grass, s.cover); g.putImageData(img, 0, 0); } else { g.fillStyle = '#e4dfcb'; g.fillRect(0, 0, c.width, c.height); }
  paintBeings(g, s, k, 5);
}, { flush: 'post' });
</script>
<template>
  <nav class="bar" aria-label="Página"><a href="/">Voltar à ilha</a><a href="#como">Como se lê</a></nav>
  <main class="reel">
    <h1>O filme do mundo</h1>
    <p v-if="failed" role="status">Não consegui abrir o filme. <button class="link" @click="load">Tentar outra vez</button></p>
    <p v-else-if="!now" role="status">A abrir o filme…</p>
    <template v-else>
      <p v-if="all.length < 2" class="start" role="status">O filme ainda vai no princípio: só há uma imagem. Guarda-se outra no fim de cada ano deste mundo.</p>
      <figure><canvas ref="cv" role="img" :aria-label="caption" /></figure>
      <div v-if="all.length > 1" class="deck">
        <b class="year">Ano {{ yearOf(now.tick) }}</b><button class="solid" @click="play">{{ playing ? 'Parar' : 'Ver' }}</button>
        <label><span>Do ano {{ yearOf(ticks[0]!) }} ao ano {{ yearOf(ticks[last]!) }}</span><input type="range" min="0" :max="last" :value="at" :aria-valuetext="`Ano ${yearOf(ticks[at] ?? 0)}`" @input="slide" /></label>
        <div class="steps" role="group" aria-label="De quanto em quanto tempo"><button :aria-pressed="every === 10" @click="step(10)">De 10 em 10 anos</button><button :aria-pressed="every === 1" @click="step(1)">Todas as imagens</button></div>
      </div>
      <b v-else class="year">Ano {{ yearOf(now.tick) }}</b>
      <p v-if="missed" role="status">Não consegui abrir essa imagem. Tenta outra vez.</p>
      <dl v-if="sum" class="sums"><div><dt>Bichos</dt><dd>{{ sum.bichos }}</dd></div><template v-if="sum.especies"><div><dt>Espécies com nome</dt><dd>{{ sum.especies.size }}</dd></div><div><dt>Árvores</dt><dd>{{ sum.arvores }}</dd></div><div><dt>Terra</dt><dd>{{ sum.terra }}%</dd></div></template></dl>
      <p v-if="!now.relief" class="blank">Deste ano só ficou guardado onde estavam os bichos. O mapa da terra começa no ano {{ yearOf(sheets[0]!) }}.</p>
      <section v-if="all.length > 1" class="told" aria-labelledby="f-mudou"><h2 id="f-mudou">O que mudou</h2>
        <p v-if="fast">Carrega em «Parar» para leres o que mudou nesse ano.</p>
        <p v-else-if="!before">É a primeira imagem que há deste mundo.</p>
        <template v-else><p><b>{{ span(before.tick, now.tick) }}.</b> {{ told.join(' ') }}</p><p v-if="now.cover && !before.cover && before.relief">A partir desta imagem vê-se também o verde rasteiro na rocha. Antes não ficava guardado.</p><p v-else-if="now.grass && !before.grass">A partir desta imagem vê-se também a erva. Antes não ficava guardada, e o verde era só terra baixa.</p></template></section>
      <section id="como" aria-labelledby="f-como"><h2 id="f-como">Como se lê</h2>
        <ul><li><i class="dot" />Cada bola é um bicho, com a cor do corpo dele.</li><li v-if="now.relief"><i class="tree" />Cada triângulo é uma árvore.</li><template v-if="now.cover"><li><i class="grass" />Quanto mais verde, mais coberto está o chão.</li><li><i class="bare" />Rocha nua.</li></template><template v-else-if="now.grass"><li><i class="grass" />Quanto mais verde, mais erva.</li><li><i class="bare" />Terra sem erva.</li></template><li v-else-if="now.relief"><i class="grass" />Nesta imagem o verde é só terra baixa: não ficou guardada a erva.</li></ul>
        <p>Cada imagem mostra um só instante desse ano. O que se passou entre duas imagens não se vê aqui: está no <a href="/livro">Livro</a>.</p></section>
    </template>
  </main>
</template>
<style>
main.reel { overflow: visible; max-width: 760px; margin: 0 auto; padding: 20px 16px 96px; } main.reel :focus-visible { outline-color: var(--ink); } .reel h1 { font: 400 clamp(1.7rem, 7.8vw, 3.2rem)/1.05 'Bowlby One', sans-serif; color: var(--blue); } .reel h2 { font: 400 1.3rem/1.2 'Bowlby One', sans-serif; margin: 26px 0 8px; } .reel section { scroll-margin-top: 60px; }
.reel .start { margin-top: 12px; background: var(--pale); border-radius: 8px; padding: 12px 16px; } .reel figure { margin: 14px -16px 0; } .reel canvas { display: block; width: 100%; height: auto; }
.deck { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 12px; margin-top: 14px; } .reel .year { font: 400 1.9rem/1 'Bowlby One', sans-serif; font-variant-numeric: tabular-nums; } .reel > .year { display: block; margin-top: 14px; } .deck .solid { min-width: 7em; min-height: 46px; } .deck label { grid-column: 1 / -1; } .deck label span { font-size: .875rem; color: var(--soft); } .deck input { display: block; width: 100%; height: 34px; margin: 0; accent-color: var(--blue); cursor: pointer; }
.steps { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; box-shadow: inset 0 0 0 2px var(--ink); border-radius: 8px; padding: 4px; } .steps button { padding: 9px 6px; border-radius: 5px; font-weight: 600; } .steps button[aria-pressed=true] { background: var(--ink); color: var(--white); }
.sums { display: grid; grid-template-columns: repeat(4, auto); justify-content: space-between; gap: 6px 14px; margin-top: 18px; min-height: 3.6em; } .sums div { display: flex; flex-direction: column-reverse; justify-content: flex-end; } .sums dt { font-size: .875rem; line-height: 1.2; color: var(--soft); } .sums dd { font-weight: 700; font-size: 1.35rem; font-variant-numeric: tabular-nums; } .told { min-height: 9.5em; } .told p + p { margin-top: 8px; }
.reel .blank { margin: -3.6em 0 0 6.2em; min-height: 3.6em; font-size: .9rem; line-height: 1.35; }
#como li { display: flex; align-items: center; gap: 10px; padding: 5px 0; } #como li + li { border-top: 1px solid var(--line); } #como i { flex: none; width: 16px; height: 16px; } #como .dot { border-radius: 50%; background: #e0523d; border: 1.5px solid var(--ink); } #como .tree { background: #1c5430; clip-path: polygon(50% 0, 100% 100%, 0 100%); } #como .grass { background: #5fa34d; } #como .bare { background: #d5b87f; } #como ul + p { margin-top: 12px; }
@media (min-width: 760px) { .reel figure { margin-inline: 0; } .reel canvas { border-radius: 8px; } }
</style>
