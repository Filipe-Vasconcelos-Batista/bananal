<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { api, type Stat } from '../net';
const YEAR = 14400, W = 340, H = 84;
const rows = ref<Stat[]>([]), hover = ref<number | null>(null), failed = ref(false);
const SERIES = [['pop', 'Habitantes'], ['skill', 'Sabem ir buscar comida (%)'], ['carn', 'Comem carne'], ['swim', 'Bons nadadores'], ['species', 'Espécies'], ['trees', 'Bananeiras']] as const;
const GENES = [['polpa', 'Polpa', 'pouca', 'muita'], ['casca', 'Casca', 'fina', 'grossa'], ['raiz', 'Raiz', 'curta', 'funda']] as const;
let timer = 0;
const load = async () => { try { const r = await api<Stat[]>('historico'); if (hover.value !== null && hover.value >= r.length) hover.value = null; rows.value = r; failed.value = false; } catch { failed.value = true; } };
onMounted(() => { void load(); timer = window.setInterval(load, 6000); });
onUnmounted(() => clearInterval(timer));
const span = computed(() => { const a = rows.value[0]?.tick ?? 0; return { a, d: Math.max(1, (rows.value.at(-1)?.tick ?? 1) - a) }; });
const x = (i: number) => (rows.value[i]!.tick - span.value.a) / span.value.d * W;
const charts = computed(() => SERIES.map(([key, label]) => {
  const v = rows.value.map((r) => r[key]), max = key === 'skill' ? 100 : Math.max(4, ...v.map((n) => n ?? 0)), y = (n: number) => H - 2 - n / max * (H - 10);
  return { key, label, max, y, line: v.map((n, i) => n === null ? '' : `${i && v[i - 1] !== null ? 'L' : 'M'}${x(i).toFixed(1)} ${y(n).toFixed(1)}`).join('') };
}));
/** Os três genes das bananeiras, na mesma escala; só existe se a ilha tiver medidas deles. */
const grove = computed(() => rows.value.filter((r) => r.polpa !== null).length < 3 ? null : GENES.map(([key, label, low, high]) => ({ key, label, low, high,
  line: rows.value.map((r, i) => { const n = r[key]; return n === null ? '' : `${i && rows.value[i - 1]![key] !== null ? 'L' : 'M'}${x(i).toFixed(1)} ${(H - 2 - n / 100 * (H - 10)).toFixed(1)}`; }).join('') })));
const at = computed(() => rows.value[hover.value ?? rows.value.length - 1]);
const when = (t: number) => `ano ${(t / YEAR + 1).toFixed(1).replace('.', ',')}`;
function move(e: PointerEvent) { const b = (e.currentTarget as Element).getBoundingClientRect(); const t = span.value.a + (e.clientX - b.left) / b.width * span.value.d; let best = 0; rows.value.forEach((r, i) => { if (Math.abs(r.tick - t) < Math.abs(rows.value[best]!.tick - t)) best = i; }); hover.value = best; }
function key(e: KeyboardEvent) { const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!d) return; e.preventDefault(); hover.value = Math.max(0, Math.min(rows.value.length - 1, (hover.value ?? rows.value.length - 1) + d)); }
</script>
<template>
  <section aria-label="Números da ilha">
    <p v-if="failed" class="quiet">Não consegui ler o histórico. Volto a tentar daqui a nada.</p>
    <p v-else-if="rows.length < 3" class="quiet">Ainda não há história suficiente para um gráfico.</p>
    <template v-else>
      <p class="quiet">{{ hover === null ? 'Agora' : when(at!.tick) }}<span v-if="hover === null">, {{ when(at!.tick) }}</span></p>
      <figure v-for="c in charts" :key="c.key" class="chart">
        <figcaption><span>{{ c.label }}</span><strong>{{ at![c.key] ?? 'sem dados' }}</strong></figcaption>
        <svg :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none" role="img" tabindex="0" :aria-label="`${c.label}: ${at![c.key]}, máximo ${c.max}`" @pointermove="move" @pointerleave="hover = null" @keydown="key" @blur="hover = null">
          <line x1="0" :x2="W" :y1="H - 2" :y2="H - 2" class="axis" /><line x1="0" :x2="W" :y1="c.y(c.max)" :y2="c.y(c.max)" class="grid" />
          <path :d="c.line" class="line" />
          <line v-if="hover !== null" :x1="x(hover)" :x2="x(hover)" y1="0" :y2="H" class="cross" />
        </svg>
        <div class="scale"><span>{{ when(rows[0]!.tick) }}</span><span>{{ c.key === 'skill' ? 'topo: 100' : `máx. ${c.max}` }}</span></div>
        <p v-if="c.key === 'skill'" class="quiet">Com comida à vista, quantos chegam lá. Cérebros ao acaso: cerca de 10.</p>
      </figure>
      <figure v-if="grove" class="chart grove">
        <figcaption><span>Genes das bananeiras</span></figcaption>
        <ul><li v-for="c in grove" :key="c.key" :class="c.key"><svg viewBox="0 0 24 8" aria-hidden="true"><path d="M0 4H24" class="line" /></svg><span>{{ c.label }}<small>{{ c.low }} → {{ c.high }}</small></span><strong>{{ at![c.key] ?? '–' }}</strong></li></ul>
        <svg class="plot" :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none" role="img" tabindex="0" :aria-label="`Genes das bananeiras, de 0 a 100: ${grove.map((c) => `${c.label} ${at![c.key] ?? 'sem dados'}`).join(', ')}`" @pointermove="move" @pointerleave="hover = null" @keydown="key" @blur="hover = null">
          <line x1="0" :x2="W" :y1="H - 2" :y2="H - 2" class="axis" /><line x1="0" :x2="W" y1="8" y2="8" class="grid" /><line x1="0" :x2="W" :y1="(H + 6) / 2" :y2="(H + 6) / 2" class="grid" />
          <path v-for="c in grove" :key="c.key" :d="c.line" class="line" :class="c.key" />
          <line v-if="hover !== null" :x1="x(hover)" :x2="x(hover)" y1="0" :y2="H" class="cross" />
        </svg>
        <div class="scale"><span>{{ when(rows[0]!.tick) }}</span><span>topo: 100</span></div>
        <p class="quiet">Médias de todas as árvores, de 0 a 100. Com 50, a bananeira é a de sempre.</p>
      </figure>
      <details><summary>Ver em tabela</summary>
        <div class="scroll"><table><thead><tr><th>Quando</th><th v-for="s in SERIES" :key="s[0]">{{ s[1] }}</th><template v-if="grove"><th v-for="s in GENES" :key="s[0]">{{ s[1] }}</th></template></tr></thead>
          <tbody><tr v-for="r in rows.filter((_, i) => i % Math.ceil(rows.length / 40) === 0)" :key="r.tick"><td>{{ when(r.tick) }}</td><td v-for="s in SERIES" :key="s[0]">{{ r[s[0]] ?? '' }}</td><template v-if="grove"><td v-for="s in GENES" :key="s[0]">{{ r[s[0]] ?? '' }}</td></template></tr></tbody></table></div>
      </details>
    </template>
  </section>
</template>
