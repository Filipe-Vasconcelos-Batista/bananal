<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import { chance, descent, edge, fit, lasted, rock, rowsOf, type Fossil, type MuseumData } from '../museum';
import { api } from '../net';
import { dateOf, yearOf } from '../river';
import Bone from './Fossil.vue';
import Sticker from './Sticker.vue';
const emit = defineEmits<{ close: [] }>();
const box = ref<HTMLDialogElement>(), ground = ref<HTMLDivElement>(), data = shallowRef<MuseumData | null>(null), failed = ref(false), chosen = ref(0), size = ref({ w: 0, h: 0 });
let timer = 0, ro: ResizeObserver | null = null;
async function load() { try { data.value = await api<MuseumData>('museu'); failed.value = false; } catch { failed.value = true; } }
onMounted(() => {
  box.value!.showModal(); void load(); timer = window.setInterval(load, 20_000);
  ro = new ResizeObserver(([e]) => { const r = e!.contentRect; if (r.width) size.value = { w: r.width, h: r.height }; }); ro.observe(ground.value!);
});
onUnmounted(() => { clearInterval(timer); ro?.disconnect(); });

const narrow = computed(() => size.value.w < 500);
/** Largura da rocha, sem a coluna dos anos nem as margens. */
const room = computed(() => size.value.w - (narrow.value ? 62 : 96) - 24);
const cell = computed(() => fit(data.value?.layers.map((l) => l.fossils.length) ?? [], room.value, size.value.h - 60));
const layers = computed(() => { const l = data.value?.layers ?? []; return l.map((x, i) => ({ ...x, now: i === l.length - 1, rows: rowsOf(x.fossils.length, cell.value, room.value) })).reverse(); });
const by = computed(() => new Map(layers.value.flatMap((l) => l.fossils).map((f) => [f.id, f])));
const seen = computed(() => by.value.get(chosen.value));
const records = computed(() => { const d = data.value, a = by.value.get(d?.longest ?? 0), b = by.value.get(d?.largest ?? 0); return a && b ? [{ f: a, title: 'A que durou mais', value: lasted(a) }, { f: b, title: 'A mais numerosa', value: `${b.peak} bichos` }] : []; });
const honours = computed(() => records.value.filter((r) => r.f.id === chosen.value).map((r) => `${r.title} entre as extintas.`));
const told = (f: Fossil) => `${f.name}, do ano ${yearOf(f.born)} ao ano ${yearOf(f.died)}`;
const pose = (id: number) => ({ transform: `translateY(${((chance(id) - 0.5) * 6).toFixed(1)}px) rotate(${((chance(id, 1) - 0.5) * 50).toFixed(0)}deg)` });
// Ao abrir a ficha num ecrã estreito sobra menos rocha: o escolhido continua à vista.
watch(chosen, () => nextTick(() => ground.value?.querySelector(`[data-id="${chosen.value}"]`)?.scrollIntoView({ block: 'nearest' })));

/** Só um fóssil está no caminho da tecla Tab; as setas passam aos outros. */
const main = computed(() => seen.value?.id ?? layers.value.find((l) => l.fossils.length)?.fossils[0]!.id);
function key(e: KeyboardEvent) {
  const beds = layers.value.map((l) => l.fossils).filter((l) => l.length), id = Number((e.target as HTMLElement).dataset.id), y = beds.findIndex((b) => b.some((f) => f.id === id)); if (y < 0) return;
  const flat = beds.flat(), i = flat.findIndex((f) => f.id === id), x = beds[y]!.findIndex((f) => f.id === id), near = (b?: Fossil[]) => b?.[Math.round(x / Math.max(1, beds[y]!.length - 1) * (b.length - 1))];
  const to = ({ ArrowLeft: () => flat[i - 1], ArrowRight: () => flat[i + 1], ArrowUp: () => near(beds[y - 1]), ArrowDown: () => near(beds[y + 1]) } as Record<string, () => Fossil | undefined>)[e.key]; if (!to) return;
  e.preventDefault(); const f = to(); if (!f) return;
  chosen.value = f.id; void nextTick(() => ground.value?.querySelector<HTMLElement>(`[data-id="${f.id}"]`)?.focus());
}
</script>
<template>
  <dialog ref="box" class="river museum" aria-labelledby="museu" @close="emit('close')" @keydown.stop>
    <header>
      <h2 id="museu">Museu</h2><span />
      <button class="solid" @click="box!.close()">Voltar à ilha</button>
      <p v-if="data?.total">{{ data.total === 1 ? 'Uma espécie com nome já se extinguiu' : `${data.total} espécies com nome já se extinguiram` }}. Cada uma está na camada dos anos em que desapareceu, as mais antigas em baixo.</p>
    </header>
    <div class="hall">
      <div ref="ground" :class="['ground', { narrow }]" @keydown="key">
        <p v-if="!data" class="wait">{{ failed ? 'Não consegui abrir o museu. Volto a tentar daqui a nada.' : 'A abrir o museu…' }}</p>
        <template v-else>
          <div class="layer surface"><span>Hoje</span><p>{{ data.living === 1 ? 'Vive 1 espécie com nome' : data.living ? `Vivem ${data.living} espécies com nome` : 'Não vive nenhuma espécie com nome' }}</p></div>
          <div v-for="(l, i) in layers" :key="l.from" :class="['layer', { bare: !l.fossils.length }]" role="group" :aria-label="`Anos ${l.from} a ${l.now ? 'hoje' : l.to}`" :style="{ flexGrow: data.total ? l.rows : 1 }">
            <span><template v-if="!narrow">Anos </template>{{ l.from }} a {{ l.now ? 'hoje' : l.to }}</span>
            <div class="rock" :style="{ background: rock(i, layers.length) }">
              <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path :d="edge(l.from)" :fill="rock(i, layers.length)" /></svg>
              <button v-for="f in l.fossils" :key="f.id" :data-id="f.id" class="bone" :title="f.name" :aria-label="told(f)" :aria-pressed="chosen === f.id" :tabindex="f.id === main ? 0 : -1" @click="chosen = chosen === f.id ? 0 : f.id">
                <Bone :look="f.look" :size="cell" :amber="f.id === data.longest || f.id === data.largest" :style="pose(f.id)" /></button>
              <p v-if="l.hidden" class="more">e mais {{ l.hidden }}</p>
              <p v-if="!data.total && !i" class="none">Ainda não há fósseis. Quando uma espécie com nome se extinguir, fica guardada aqui.</p>
            </div>
          </div>
        </template>
      </div>
      <section v-if="data?.total" class="label" aria-live="polite">
        <template v-if="seen">
          <Sticker :look="seen.look" :size="narrow ? 96 : 190" />
          <div><h3><em>{{ seen.name }}</em></h3><p v-for="h in honours" :key="h" class="honour">{{ h }}</p></div>
          <dl>
            <div><dt>Nasceu</dt><dd>{{ dateOf(seen.born) }}</dd></div>
            <div><dt>Extinguiu-se</dt><dd>{{ dateOf(seen.died) }}</dd></div>
            <div><dt>Durou</dt><dd>{{ lasted(seen) }}</dd></div>
            <div><dt>Chegou a ter</dt><dd>{{ seen.peak }} bichos</dd></div>
            <div><dt>Descendia de</dt><dd>{{ seen.from === seen.name ? 'Outra espécie com o mesmo nome' : seen.from || 'Ninguém conhecido' }}</dd></div>
            <div><dt>Descendentes</dt><dd>{{ descent(seen) }}</dd></div>
          </dl>
        </template>
        <template v-else>
          <p class="hint">Escolhe um fóssil para veres como era em vida. Em âmbar estão as recordistas.</p>
          <button v-for="r in records" :key="r.title" class="best" @click="chosen = r.f.id"><Sticker :look="r.f.look" :size="narrow ? 56 : 84" /><span>{{ r.title }}<em>{{ r.f.name }}</em><b>{{ r.value }}</b></span></button>
        </template>
      </section>
    </div>
  </dialog>
</template>
