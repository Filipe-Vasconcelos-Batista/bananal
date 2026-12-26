<script setup lang="ts">
/** Um mundo, década a década: a coluna inteira são as espécies que receberam nome, e o pé azul as que duraram. A altura de cada espécie é a mesma em todos os mundos. */
import { computed, ref } from 'vue';
import { finished, reading, rows, type Decades } from '../sidebyside';
const p = defineProps<{ name: string; world: Decades; /** décadas por linha */ width: number; /** o valor mais alto de todos os mundos */ top: number }>();
/** Píxeis da coluna mais alta de todas. */
const TALL = 180;
const picked = ref<number | null>(null), list = computed(() => p.world.decadas), lines = computed(() => rows(list.value, p.width)), folded = computed(() => lines.value.length > 1);
const px = (n: number) => n / p.top * TALL, own = computed(() => Math.max(1, ...list.value.map((d) => d.nomes)));
/** Onde a história se dobra, corta-se o vazio por cima das colunas; a régua não muda. */
const high = computed(() => folded.value ? Math.max(34, px(own.value) + 4) : TALL);
const marks = computed(() => { const most = folded.value ? own.value : p.top, step = [10, 20, 50, 100, 200, 500, 1000].find((s) => px(s) >= 16 && most / s < 4) ?? 1000; return Array.from({ length: Math.floor(most / step) + 1 }, (_, i) => i * step); });
const ages = (row: number) => { const from = row * p.width * 10, out: number[] = []; for (let y = Math.ceil(from / 50) * 50; y <= from + p.width * 10; y += 50) if (!row || y > from) out.push(y); return out.map((y) => ({ y, at: (y - from) / p.width * 10 })); };
const text = computed(() => picked.value === null ? '' : reading(list.value[picked.value]!, p.world.agora));
const go = (i: number) => { picked.value = Math.max(0, Math.min(list.value.length - 1, i)); };
function point(e: PointerEvent, row: number) { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / r.width * p.width); if (i >= 0 && i < lines.value[row]!.length) go(row * p.width + i); }
function key(e: KeyboardEvent) {
  const at = picked.value, end = list.value.length - 1, to = ({ ArrowRight: (at ?? -1) + 1, ArrowUp: (at ?? -1) + 1, ArrowLeft: (at ?? end + 1) - 1, ArrowDown: (at ?? end + 1) - 1, Home: 0, End: end } as Record<string, number>)[e.key];
  if (to !== undefined) { e.preventDefault(); go(to); }
}
</script>
<template>
  <div class="decades" role="slider" tabindex="0" :aria-label="`Décadas de ${name}`" aria-valuemin="1" :aria-valuemax="list.length" :aria-valuenow="(picked ?? 0) + 1" :aria-valuetext="text || 'Nenhuma década escolhida'" @keydown="key">
    <div v-for="(line, r) in lines" :key="r" class="line" :style="{ height: `${high}px` }" @pointermove="point($event, r)" @pointerdown="point($event, r)">
      <i v-for="m in marks" :key="m" class="mark" :class="{ zero: !m }" :style="{ bottom: `${px(m)}px` }"><span>{{ m }}</span></i>
      <div class="cols" :style="{ gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))` }">
        <div v-for="(d, i) in line" :key="d.de" class="col" :class="{ on: picked === r * width + i, half: !finished(d, world.agora) }">
          <b v-if="d.cedo" class="early" :style="{ height: `${px(d.cedo)}px` }"></b><b v-if="d.nomes - d.cedo - d.duraram" class="gone" :style="{ height: `${px(d.nomes - d.cedo - d.duraram)}px` }"></b><b v-if="d.duraram" class="kept" :style="{ height: `${px(d.duraram)}px` }"></b>
        </div>
      </div>
      <span v-for="a in ages(r)" :key="a.y" class="age" :style="{ left: `${a.at}%` }">{{ a.y }}</span>
    </div>
  </div>
  <p class="read">{{ text || 'Toca numa década para ler os números dela.' }}</p>
</template>
<style>
.decades { margin-top: 12px; padding: 4px 0 1px 32px; } .decades .line { position: relative; margin-bottom: 30px; touch-action: pan-y; cursor: pointer; }
.decades .mark { position: absolute; left: 0; right: 0; height: 1px; background: rgb(16 33 63 / .16); font-style: normal; } .decades .mark.zero { background: var(--ink); } .decades .mark span { position: absolute; right: calc(100% + 6px); bottom: -.5em; font-size: .8125rem; line-height: 1; color: var(--soft); font-variant-numeric: tabular-nums; }
.decades .cols { position: absolute; inset: 0; display: grid; } .decades .col { display: flex; flex-direction: column; justify-content: flex-end; padding: 0 1px 1px; } .decades .col.on { background: var(--pale); } .decades .col b { display: block; flex: none; } .decades .col b:first-child { border-radius: 3px 3px 0 0; }
.gone { background: #ae8716; } .kept { background: var(--blue); } .early { background: repeating-linear-gradient(135deg, #ae8716 0 1.5px, var(--white) 1.5px 4px); }
.decades .age { position: absolute; top: calc(100% + 5px); transform: translateX(-50%); font-size: .8125rem; line-height: 1; color: var(--soft); font-variant-numeric: tabular-nums; }
.read { margin-top: 6px; min-height: 5.8em; font-size: .9375rem; background: var(--pale); border-radius: 8px; padding: 10px 14px; } @media (min-width: 680px) { .read { min-height: 4.4em; } }
</style>
