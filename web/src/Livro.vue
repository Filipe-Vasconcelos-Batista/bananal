<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { api, type Entry } from './net';
type Line = Entry & { year: number }; interface Book { ilha: string; now: number; from: number; to: number; entries: Line[] }
const book = ref<Book | null>(null), from = ref(0), to = ref(0), failed = ref(false), busy = ref(false);
async function load(query = '') { busy.value = true; try { book.value = await api<Book>(`livro${query}`); from.value = book.value.from; to.value = book.value.to; failed.value = false; } catch { failed.value = true; } finally { busy.value = false; } }
onMounted(() => { document.documentElement.classList.add('reading'); document.title = 'Livro do Bananal'; void load(); });
/** O título do capítulo é o que esse ano teve de mais marcante. */
function titleOf(list: Line[]): string {
  const has = (t: string, title?: string) => list.find((e) => e.type === t && (!title || e.title === title));
  const gone = has('extinção') && list.filter((e) => e.type === 'extinção').sort((a, b) => b.weight - a.weight)[0], born = list.filter((e) => e.type === 'espécie');
  if (has('princípio')) return 'No princípio';
  if (has('clima', 'Praga nas bananeiras')) return 'O ano da praga';
  const back = has('regresso'); if (back) return back.title;
  if (gone && gone.weight === 3) return gone.title;
  if (has('clima', 'Seca')) return 'O ano da seca';
  if (born.length > 2) return `${born.length} nomes novos`;
  if (has('clima', 'Inverno rigoroso')) return 'O inverno comprido';
  if (born[0]) return `Chegam os ${born[0].title}`;
  if (has('clima', 'Estação de fartura')) return 'O ano da fartura';
  return 'Um ano sossegado';
}
const chapters = computed(() => { const m = new Map<number, Line[]>(); for (const e of book.value?.entries ?? []) m.set(e.year, [...(m.get(e.year) ?? []), e]); return [...m].map(([year, list]) => ({ year, list, title: titleOf(list) })); });
const roman = (n: number) => { let s = ''; for (const [v, r] of [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']] as const) while (n >= v) { s += r; n -= v; } return s; };
const print = () => window.print();
</script>
<template>
  <div class="book">
    <form class="bar" @submit.prevent="load(`?de=${from}&ate=${to}`)">
      <a href="/">Voltar à ilha</a>
      <label>Do ano <input v-model.number="from" type="number" min="1" :max="book?.now" /></label><label>ao ano <input v-model.number="to" type="number" min="1" :max="book?.now" /></label>
      <button class="solid" :disabled="busy">Abrir</button><button type="button" class="plain" @click="print">Imprimir ou guardar em PDF</button>
      <small>Até 30 anos de cada vez.</small>
    </form>
    <p v-if="failed" class="page">Não consegui abrir o livro. A ilha está ligada?</p>
    <article v-else-if="book">
      <header class="cover"><h1>Bananal</h1><p>História natural da ilha {{ book.ilha }}</p><p>{{ book.from === book.to ? `Ano ${book.from}` : `Do ano ${book.from} ao ano ${book.to}` }}</p></header>
      <nav v-if="chapters.length > 1" class="page"><h2>Capítulos</h2><ol><li v-for="c in chapters" :key="c.year"><a :href="`#ano-${c.year}`"><span>{{ roman(c.year) }}</span>{{ c.title }}</a></li></ol></nav>
      <section v-for="c in chapters" :id="`ano-${c.year}`" :key="c.year" class="page chapter">
        <h2><span>{{ roman(c.year) }}</span>{{ c.title }}</h2>
        <div v-for="e in c.list" :key="e.id" class="para"><h3>{{ e.title }}</h3><p>{{ e.text }}</p><time>{{ e.date.replace(/^Ano \d+, /, '') }}</time></div>
      </section>
    </article>
  </div>
</template>
