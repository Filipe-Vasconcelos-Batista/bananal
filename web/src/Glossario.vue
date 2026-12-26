<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import Sticker from './components/Sticker.vue';
import { GENE, genesOf } from './genes';
import { EPITHETS, MEANS, nearest, sketch, unlike, WORDS, type Kind } from './glossary';
import { api } from './net';
interface Glossary { ilha: string; total: number; kinds: Kind[]; regras: NonNullable<Parameters<typeof genesOf>[0]> }
const g = ref<Glossary | null>(null), failed = ref(false), find = ref('');
const load = async () => { try { g.value = await api<Glossary>('glossario'); failed.value = false; } catch { failed.value = true; } };
onMounted(() => { document.documentElement.classList.add('reading'); document.title = 'Glossário do Bananal'; void load(); });
const which = computed(() => genesOf(g.value?.regras ?? null)), shown = computed(() => (g.value?.kinds ?? []).filter((k) => k.name.toLowerCase().includes(find.value.trim().toLowerCase())));
</script>
<template>
  <nav class="bar"><a href="/">Voltar à ilha</a><a href="#palavras">As palavras</a><a href="#especies">As espécies</a><a href="#genes">Os genes</a></nav>
  <main class="gloss">
    <h1>Glossário</h1>
    <section id="palavras" aria-labelledby="g-palavras"><h2 id="g-palavras">O que quer dizer cada palavra</h2>
      <dl><div v-for="[w, t] in WORDS" :key="w"><dt>{{ w }}</dt><dd>{{ t }}</dd></div>
        <div><dt>O nome de uma espécie</dt><dd>Tem duas partes, como na ciência. A primeira costuma passar de mãe para filha: duas espécies com o mesmo primeiro nome são parentes. A segunda às vezes descreve o fundador, e outras vezes foi tirada à sorte. As que descrevem são estas:<ul><li v-for="[n, t] in EPITHETS" :key="n"><i>{{ n }}</i>: {{ t }}</li></ul></dd></div></dl></section>
    <section id="especies" aria-labelledby="g-especies"><h2 id="g-especies">As espécies vivas, uma a uma</h2>
      <p v-if="failed" role="status">Não consegui ler as espécies. <button class="link" @click="load">Tentar outra vez</button></p><p v-else-if="!g" role="status">A contar os bichos…</p>
      <template v-else><p>{{ g.kinds.length === 1 ? 'Há agora uma espécie com nome' : `Há agora ${g.kinds.length} espécies com nome` }}, das {{ g.total }} que este mundo já teve. As contas são as dos bichos vivos neste momento, e mudam com eles. As extintas estão no Museu, na página da ilha.</p>
        <label class="seek">Procurar <input v-model="find" type="search" autocomplete="off" /></label><p v-if="!shown.length" class="quiet">Nenhuma espécie viva tem esse nome.</p>
        <article v-for="k in shown" :id="`e-${k.id}`" :key="k.id"><Sticker :look="k.look" :size="96" /><div>
          <h3>{{ k.name }}</h3><p class="quiet">{{ k.count }} vivos, chegaram a ser {{ k.peak }}. {{ `Têm nome desde o ano ${k.since}.` }}{{ k.from ? ` Vêm dos ${k.from}.` : '' }}</p>
          <p>{{ sketch(k) }}</p><p><b>O que têm de diferente.</b> {{ unlike(k, g.kinds, which) }}</p>
          <p v-if="nearest(k, g.kinds, which)"><b>Com quem se parecem mais.</b> Com os <a :href="`#e-${k.near}`" @click="find = ''">{{ nearest(k, g.kinds, which)!.name }}</a>. {{ nearest(k, g.kinds, which)!.text }}</p></div></article></template></section>
    <section id="genes" aria-labelledby="g-genes"><h2 id="g-genes">Os genes do corpo neste mundo</h2><p>São estes os números em que duas espécies podem diferir por fora. Cada bicho tem mais ou menos de cada um.</p>
      <dl v-if="g"><div v-for="i in which" :key="i"><dt>{{ GENE[i] }}</dt><dd>{{ MEANS[i] }}</dd></div></dl></section>
  </main>
</template>
<style>
main.gloss { overflow: visible; max-width: 720px; margin: 0 auto; padding: 24px 20px 88px; } main.gloss :focus-visible { outline-color: var(--ink); } .gloss h1 { font: 400 clamp(2.2rem, 10vw, 3.4rem)/1 'Bowlby One', sans-serif; color: var(--blue); } .gloss h2 { font: 400 1.5rem/1.2 'Bowlby One', sans-serif; margin: 40px 0 10px; } .gloss section { scroll-margin-top: 30px; }
.gloss dl div { padding: 12px 0; border-top: 1px solid var(--line); } .gloss dt { font-weight: 700; } .gloss dd ul { margin-top: 6px; } .gloss dd li { padding: 2px 0; }
.gloss article { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 4px 18px; padding: 20px 0; border-top: 1px solid var(--line); scroll-margin-top: 60px; } .gloss article p { margin-top: 6px; } .gloss h3 { font-size: 1.25rem; font-style: italic; } .seek { display: flex; align-items: center; gap: 10px; font-weight: 600; margin: 16px 0; } .seek input { flex: 1; min-width: 0; border: 2px solid var(--ink); border-radius: 6px; background: var(--white); padding: 8px 10px; }
@media (max-width: 520px) { .gloss section { scroll-margin-top: 70px; } .gloss article { scroll-margin-top: 100px; } .gloss article { grid-template-columns: minmax(0, 1fr); } }
</style>
