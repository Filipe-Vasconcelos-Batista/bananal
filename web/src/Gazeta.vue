<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import Sticker from './components/Sticker.vue';
import { api, type Look } from './net';
interface News { kind: string; title: string; lead: string; more: string[] }
interface Obituary { id: number; name: string; nth: number; years: string; year: number; peak: number; heirs: string; look: Look }
interface Edition { number: number; from: number; to: number; head: News; portrait: { id: number; name: string; look: Look; caption: string } | null; news: News[]; obituaries: Obituary[]; also: string[]; people: { years: number[]; mean: number; before: number | null } | null; weather: string; living: string[] }
interface Paper { ilha: string; decade: number; last: number; edition: Edition | null }
const paper = ref<Paper | null>(null), failed = ref(false), e = computed(() => paper.value?.edition);
onMounted(async () => {
  document.documentElement.classList.add('reading'); document.title = 'Gazeta do Bananal';
  const asked = Number(new URLSearchParams(location.search).get('decada')) || 0;
  try { paper.value = await api<Paper>(`gazeta?decada=${asked}`); if (e.value) document.title = `Gazeta do Bananal, n.º ${e.value.number}`; } catch { failed.value = true; }
});
const ORDER = ['', '', 'Segunda', 'Terceira', 'Quarta', 'Quinta', 'Sexta'], nth = (n: number) => n < 2 ? '' : ORDER[n] ? `${ORDER[n]} espécie com este nome. ` : `Já houve outras ${n - 1} com este nome. `;
const list = (a: string[]) => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a.at(-1)}`;
const top = computed(() => Math.max(1, ...e.value?.people?.years ?? [])), bar = (v: number) => v / top.value * 74;
const print = () => window.print();
</script>
<template>
  <div class="gazette">
    <!-- As margens são só desta página: o Livro tem as suas. Uma página com nome partia o gráfico para a folha seguinte. -->
    <component :is="'style'">@page { size: A4 portrait; margin: 11mm; }</component>
    <nav class="bar">
      <a href="/">Voltar à ilha</a>
      <template v-if="paper && e"><a v-if="paper.decade > 1" :href="`/gazeta?decada=${paper.decade - 1}`" rel="prev">Edição anterior</a><a v-if="paper.decade < paper.last" :href="`/gazeta?decada=${paper.decade + 1}`" rel="next">Edição seguinte</a>
        <button type="button" class="plain" @click="print">Imprimir ou guardar em PDF</button></template>
    </nav>
    <p v-if="failed" class="page">Não consegui abrir a Gazeta. A ilha está ligada?</p>
    <article v-else-if="paper" class="sheet">
      <header>
        <h1>Gazeta do Bananal</h1>
        <p class="dateline"><template v-if="e"><span>N.º {{ e.number }}</span><span>Do ano {{ e.from }} ao ano {{ e.to }}</span></template><span>Ilha {{ paper.ilha }}</span></p>
      </header>
      <section v-if="!e" class="waiting"><h2>O primeiro número ainda não saiu</h2><p>A Gazeta conta dez anos de cada vez. A primeira edição sai quando acabar o ano 10 da ilha.</p></section>
      <template v-else>
        <section class="lead">
          <div><h2>{{ e.head.title }}</h2><p class="intro">{{ e.head.lead }}</p><p v-if="e.head.more.length">{{ e.head.more.join(' ') }}</p></div>
          <figure v-if="e.portrait"><div class="dots"><Sticker :look="e.portrait.look" :size="340" :grow="1.2" /></div><figcaption>{{ e.portrait.caption }}</figcaption></figure>
        </section>
        <div class="middle">
          <section v-if="e.news.length" class="briefs" :class="{ few: e.news.length < 2 }"><article v-for="n in e.news" :key="n.kind"><h3>{{ n.title }}</h3><p>{{ n.lead }}</p></article></section>
          <aside>
            <figure v-if="e.people">
              <h3>Habitantes</h3>
              <svg viewBox="0 0 260 104" role="img" :aria-label="`Habitantes em média em cada ano, do ano ${e.from} ao ano ${e.to}: ${e.people.years.join(', ')}`">
                <g v-for="(v, i) in e.people.years" :key="i"><rect :x="i * 26 + 3" :y="90 - bar(v)" width="20" :height="bar(v)" /><text :x="i * 26 + 13" :y="86 - bar(v)">{{ v }}</text></g>
                <path d="M0 90H260" /><text x="3" y="102" class="first">ano {{ e.from }}</text><text x="257" y="102" class="last">ano {{ e.to }}</text>
              </svg>
              <figcaption>Média de cada ano. Na década toda foi de {{ e.people.mean }}<template v-if="e.people.before">; na anterior, de {{ e.people.before }}</template>.</figcaption>
            </figure>
            <div><h3>O tempo que fez</h3><p>{{ e.weather }}</p></div>
          </aside>
        </div>
        <section v-if="e.obituaries.length" class="obituaries">
          <h3>Necrologia</h3>
          <ul><li v-for="o in e.obituaries" :key="o.id"><Sticker :look="o.look" :size="58" /><p><b>{{ o.name }}</b> {{ nth(o.nth) }}Acabaram no ano {{ o.year }}, ao fim de {{ o.years }}. Chegaram a ser {{ o.peak }}. {{ o.heirs }}</p></li></ul>
          <p v-if="e.also.length" class="also">Acabaram também: {{ list(e.also) }}.</p>
        </section>
        <footer><p v-if="e.living.length"><b>Espécies com nome no fim do ano {{ e.to }}:</b> {{ list(e.living) }}.</p><p v-else>No fim do ano {{ e.to }} não havia na ilha nenhuma espécie com nome.</p></footer>
      </template>
    </article>
  </div>
</template>
