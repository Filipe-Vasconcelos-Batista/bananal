<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { api, send, state, type SpeciesRow } from '../net';
import { origin, type Root } from '../origin';
import Change from './Change.vue';
import Duel from './Duel.vue';
import Lineage from './Lineage.vue';
import Sticker from './Sticker.vue';
const YEAR = 14400, props = defineProps<{ selected: number }>();
const emit = defineEmits<{ select: [id: number] }>();
const rows = ref<SpeciesRow[]>([]), total = ref(0), roots = ref<Root[]>([]); let timer = 0;
const load = async () => { try { const r = await api<{ total: number; rows: SpeciesRow[]; roots?: Root[] }>(`especies?escolhida=${props.selected}`); rows.value = r.rows; total.value = r.total; roots.value = r.roots ?? []; } catch { /* tenta outra vez a seguir */ } };
onMounted(() => { void load(); timer = window.setInterval(load, 5000); }); onUnmounted(() => clearInterval(timer));
watch(() => props.selected, (id) => { if (id && !rows.value.some((r) => r.id === id)) void load(); });
const now = computed(() => state.status?.tick ?? 0);
const ROW = 22, LW = 340;
/** Mostra as linhagens mais numerosas, com os seus antepassados, e ordena-as como uma árvore. */
const tree = computed(() => {
  const by = new Map(rows.value.map((r) => [r.id, r])), keep = new Set<number>();
  if (props.selected) keep.add(props.selected);
  for (const r of [...rows.value].sort((a, b) => (b.count ? 1e6 : 0) + b.peak - (a.count ? 1e6 : 0) - a.peak)) {
    if (keep.size >= 34) break;
    for (let s: SpeciesRow | undefined = r; s && !keep.has(s.id); s = by.get(s.parent)) keep.add(s.id);
  }
  const kids = new Map<number, SpeciesRow[]>();
  for (const id of keep) { const r = by.get(id); if (!r) continue; const p = by.has(r.parent) ? r.parent : 0; kids.set(p, [...(kids.get(p) ?? []), r]); }
  const out: { r: SpeciesRow; y: number; from: number | null }[] = [], ys = new Map<number, number>();
  const walk = (id: number) => { for (const r of (kids.get(id) ?? []).sort((a, b) => b.recognised - a.recognised)) { const y = out.length * ROW + 14; ys.set(r.id, y); out.push({ r, y, from: ys.get(r.parent) ?? null }); walk(r.id); } };
  walk(0); return out;
});
const start = computed(() => Math.min(...tree.value.map((n) => n.r.recognised), now.value));
const x = (t: number) => 4 + (t - start.value) / Math.max(1, now.value - start.value) * (LW - 8);
const chosen = computed(() => rows.value.find((r) => r.id === props.selected));
const yr = (t: number) => Math.floor(t / YEAR) + 1;
const pick = (r: SpeciesRow) => emit('select', props.selected === r.id ? 0 : r.id);
</script>
<template>
  <section aria-label="Espécies">
    <ul class="living">
      <li v-for="s in state.status?.species" :key="s.id"><button :class="{ on: selected === s.id }" :aria-pressed="selected === s.id" @click="emit('select', selected === s.id ? 0 : s.id)">
        <Sticker :look="s" :size="58" /><span><em>{{ s.name }}</em><small>{{ s.count }} vivos</small></span></button></li>
    </ul>
    <div v-if="chosen" class="card">
      <Sticker :look="state.status?.species.find((s) => s.id === chosen!.id) ?? chosen.look" :size="96" />
      <div><h3><em>{{ chosen.name }}</em></h3><p>{{ chosen.died === null ? `Vivos desde o ano ${yr(chosen.recognised)}. São ${chosen.count}, já foram ${chosen.peak}.` : `Viveram do ano ${yr(chosen.recognised)} ao ano ${yr(chosen.died)}. Chegaram a ser ${chosen.peak}.` }}</p>
        <button v-if="chosen.died !== null" class="plain" @click="send({ t: 'revive', id: chosen.id })">Trazer 12 de volta</button></div>
    </div>
    <Change v-if="chosen" :id="chosen.id" />
    <Lineage v-if="chosen" :id="chosen.id" :rows="rows" @select="(id) => emit('select', id)" />
    <Duel :rows="rows" :selected="selected" />
    <h2>Árvore da vida</h2>
    <p class="quiet">{{ total }} espécies reconhecidas até hoje. O tempo corre para a direita; as linhas que chegam ao fim ainda vivem.</p>
    <p v-if="origin(roots)" class="quiet">{{ origin(roots) }}</p>
    <svg v-if="tree.length" :viewBox="`0 0 ${LW} ${tree.length * ROW + 8}`" class="tree">
      <g v-for="n in tree" :key="n.r.id" :class="{ on: selected === n.r.id, dead: n.r.died !== null }" role="button" tabindex="0" :aria-label="n.r.name" @click="pick(n.r)" @keydown.enter="pick(n.r)">
        <rect x="0" :y="n.y - 13" :width="LW" :height="ROW" class="hit" />
        <path v-if="n.from !== null" :d="`M${x(n.r.recognised)} ${n.from}V${n.y}`" class="branch" />
        <line :x1="x(n.r.recognised)" :x2="Math.max(x(n.r.recognised) + 2, x(n.r.died ?? now))" :y1="n.y" :y2="n.y" class="span" :stroke-width="2 + Math.min(6, n.r.peak / 40)" />
        <text :x="x(n.r.recognised) > LW * 0.55 ? x(n.r.recognised) - 4 : x(n.r.recognised) + 3" :y="n.y - 5" :text-anchor="x(n.r.recognised) > LW * 0.55 ? 'end' : 'start'">{{ n.r.name }}</text>
      </g>
    </svg>
  </section>
</template>
