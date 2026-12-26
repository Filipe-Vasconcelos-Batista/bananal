<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef } from 'vue';
import { headline, mark, missing, story, tally, today, WORDS, type Inventions, type Mark, type Told } from '../inventions';
import { api } from '../net';
import { yearOf, years } from '../river';
import Sticker from './Sticker.vue';
const emit = defineEmits<{ close: []; species: [id: number] }>();
const box = ref<HTMLDialogElement>(), field = ref<HTMLDivElement>(), data = shallowRef<Inventions | null>(null), failed = ref(false), width = ref(0);
/** A marca debaixo do ponteiro, de que linha é, e onde pôr o que se diz dela. */
const at = shallowRef<{ key: string; m: Mark; x: number; y: number } | null>(null);
let timer = 0, ro: ResizeObserver | null = null, touch = false;
async function load() { try { data.value = await api<Inventions>('invencoes'); failed.value = false; } catch { failed.value = true; } }
onMounted(() => {
  // Enquanto alguém lê uma marca, as linhas não se mexem.
  box.value!.showModal(); void load(); timer = window.setInterval(() => { if (!at.value) void load(); }, 15_000);
  ro = new ResizeObserver(([e]) => { if (e!.contentRect.width) width.value = e!.contentRect.width; }); ro.observe(field.value!);
});
onUnmounted(() => { clearInterval(timer); ro?.disconnect(); });

const slim = computed(() => width.value < 760), shown = computed(() => data.value?.traits.filter((t) => t.marks.length) ?? []);
const place = (t: number) => Math.min(100, t / Math.max(1, data.value!.now) * 100), ticks = computed(() => data.value ? years(0, Math.max(1, data.value.now), 100, slim.value ? 18 : 9).filter((k) => k.at > 3).map((k) => ({ y: k.year, x: k.at })) : []);
function show(t: Told, m: Mark | null, track: HTMLElement) {
  if (!m) { at.value = null; return; }
  const a = track.getBoundingClientRect(), b = field.value!.getBoundingClientRect(); at.value = { key: t.key, m, x: a.left - b.left + place(m.born) / 100 * a.width, y: a.bottom - b.top + field.value!.scrollTop };
  // No telemóvel a ficha fica em baixo: a linha tocada sobe, se ela a tapasse.
  if (slim.value) void nextTick(() => { const tip = field.value?.querySelector('.tip'); if (tip) field.value!.scrollTop += Math.max(0, track.getBoundingClientRect().bottom - tip.getBoundingClientRect().top + 6); });
}
/** A marca mais perto do ponteiro. Entre duas à mesma distância ganha a que ainda tem herdeiros. */
function find(e: PointerEvent, t: Told): Mark | null {
  const b = (e.currentTarget as HTMLElement).getBoundingClientRect(), x = e.clientX - b.left; let best: Mark | null = null, near = e.pointerType === 'mouse' ? 12 : 28;
  for (const m of t.marks) { const v = Math.abs(place(m.born) / 100 * b.width - x) - (m.living ? 3 : 0); if (v < near) { near = v; best = m; } }
  return best;
}
const move = (e: PointerEvent, t: Told) => { touch = e.pointerType !== 'mouse'; if (!touch) show(t, find(e, t), e.currentTarget as HTMLElement); };
const tap = (e: MouseEvent, t: Told) => { const m = find(e as PointerEvent, t); if (touch || slim.value) show(t, m, e.currentTarget as HTMLElement); else if (m) open(m.id); };
/** Só uma marca de cada linha está no caminho da tecla Tab; as setas passam às outras. */
const main = (t: Told) => (at.value?.key === t.key ? at.value.m : t.marks.find((m) => m.living) ?? t.marks[0]!).id;
function key(e: KeyboardEvent, t: Told) {
  const i = t.marks.findIndex((m) => m.id === main(t)), to = t.marks[e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1], track = e.currentTarget as HTMLElement; if (!to) return;
  e.preventDefault(); show(t, to, track); void nextTick(() => track.querySelector<HTMLElement>(`[data-id="${to.id}"]`)?.focus());
}
const focus = (e: FocusEvent, t: Told, m: Mark) => { const b = e.target as HTMLElement; if (b.matches(':focus-visible')) show(t, m, b.parentElement!); };
const tip = computed(() => { const a = at.value; if (!a || slim.value) return {}; const right = a.x > width.value / 2; return { left: right ? 'auto' : `${a.x - 20}px`, right: right ? `${width.value - a.x - 20}px` : 'auto', top: `${a.y + 2}px` }; });
function open(id: number) { emit('species', id); box.value!.close(); }
</script>
<template>
  <dialog ref="box" class="river inventions" aria-labelledby="invencoes" @close="emit('close')" @keydown.stop @pointerdown="(e) => { touch = e.pointerType !== 'mouse'; }">
    <header>
      <h2 id="invencoes">As invenções</h2><span />
      <button class="solid" @click="box!.close()">Voltar à ilha</button>
      <p v-if="data" class="said">{{ headline(data) }}</p>
      <p v-if="shown.length" class="how">Cada marca é a primeira espécie de uma linha a ter o que a mãe não tinha. Só volta a contar quando a linha o perde a sério, até ficar com menos de metade.</p>
      <p v-if="shown.length" class="how marks"><span><i class="lit" />ainda tem herdeiros vivos</span> <span><i />já ninguém o tem</span> <span v-if="shown.some((t) => t.marks.some((m) => m.came))"><i class="came" />já chegou assim</span></p>
    </header>
    <div ref="field" class="field" @pointerleave="(e) => { if (e.pointerType === 'mouse') at = null; }" @click="(e) => { if (slim && !(e.target as Element).closest('.track, .tip')) at = null; }">
      <p v-if="!data" class="wait">{{ failed ? 'Não consegui ler a árvore da vida. Volto a tentar daqui a nada.' : 'A ler a árvore da vida…' }}</p>
      <template v-else>
        <p v-if="!shown.length && data.named" class="wait">As espécies de agora ainda são parecidas com as primeiras. Quando uma nascer com algo que a mãe não tinha, aparece aqui.</p>
        <ul v-if="shown.length" class="traits">
          <li class="rule" aria-hidden="true"><span /><div><b v-for="k in ticks" :key="k.y" :style="{ left: `${k.x}%` }">{{ k.x > (slim ? 86 : 94) ? '' : k === ticks[0] ? `ano ${k.y}` : k.y }}</b><b class="now">hoje</b></div></li>
          <li v-for="t in shown" :key="t.key">
            <div class="about"><h3>{{ WORDS[t.key]![0] }}</h3><p>{{ tally(t) }}</p><p>{{ today(t) }}</p><p class="eldest">Os primeiros foram os <button class="link" @click="open(t.marks[0]!.id)">{{ t.marks[0]!.name }}</button>, no ano {{ yearOf(t.marks[0]!.born) }}.</p></div>
            <div class="track" role="group" :aria-label="`${WORDS[t.key]![0]}: ${t.marks.length} marcas ao longo dos anos`" @pointermove="move($event, t)" @pointerleave="(e) => { if (e.pointerType === 'mouse') at = null; }" @click="tap($event, t)" @keydown="key($event, t)">
              <s v-for="k in ticks" :key="k.y" :style="{ left: `${k.x}%` }" />
              <button v-for="m in t.marks" :key="m.id" :data-id="m.id" :class="{ lit: m.living, came: m.came, on: at?.key === t.key && at.m.id === m.id }" :style="{ left: `${place(m.born)}%` }" :tabindex="m.id === main(t) ? 0 : -1" :aria-label="`${m.name}. ${mark(m)}`" @focus="focus($event, t, m)" @keydown.enter.prevent="open(m.id)" />
            </div>
          </li>
        </ul>
        <p v-if="shown.length && missing(data)" class="missing">{{ missing(data) }}</p>
        <p v-if="data.orphans" class="missing">De {{ data.orphans === 1 ? 'uma espécie' : `${data.orphans} espécies` }} já não se sabe quem foi a mãe. O que traziam conta como tendo chegado assim.</p>
        <section v-if="data.named > 1" class="pairs">
          <h3>Chegaram ao mesmo por caminhos diferentes</h3>
          <p v-if="!data.pairs.length" class="none">Hoje não há duas espécies vivas que vivam da mesma maneira e descendam de uma que vivia de outra.</p>
          <div v-else :class="['cards', { one: data.pairs.length === 1 }]">
            <figure v-for="p in data.pairs" :key="`${p.a.id} ${p.b.id}`">
              <div class="fork">
                <button class="old" @click="open(p.from.id)"><Sticker :look="p.from.look" :size="slim ? 84 : 104" /><em>{{ p.from.name }}</em><small>Ano {{ yearOf(p.from.born) }}</small></button>
                <svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100H34C70 100 50 48 100 48M34 100C70 100 50 152 100 152" /></svg>
                <span class="when">Separaram-se no ano {{ yearOf(p.parted) }}</span>
                <button v-for="f in [p.a, p.b]" :key="f.id" class="heir" @click="open(f.id)"><Sticker :look="f.look" :size="slim ? 84 : 104" /><em>{{ f.name }}</em></button>
              </div>
              <figcaption>{{ story(p) }}</figcaption>
            </figure>
          </div>
        </section>
        <div v-if="at" class="tip" :style="tip" role="status"><p><b>{{ at.m.name }}</b></p><p class="told">{{ mark(at.m) }}</p><button v-if="slim" class="solid" @click="open(at.m.id)">Abrir a ficha</button></div>
      </template>
    </div>
  </dialog>
</template>
