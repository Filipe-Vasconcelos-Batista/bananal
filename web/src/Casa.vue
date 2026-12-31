<script setup lang="ts">
/** A porta de entrada: todos os mundos que estão a correr, um resumo de cada um, as descobertas e as histórias. Só existe onde corre o porteiro (server/src/gate.ts). */
import { onMounted, onUnmounted, ref } from 'vue';
import Tale from './components/Tale.vue';
import { ANSWERS, DISCOVERIES, tally } from './discoveries';
import { api } from './net';
import { FIRST, STORIES } from './stories';
interface Note { date: string; title: string; text: string }
interface World { nome: string; sobre: string; porta: number; vivo: { quando: string; bichos: number; especies: number } | null; balanco: Note | null; seculo: Note | null; novas: Note[]; globo?: boolean; passos?: { feitos: number; todos: number } | null }
document.documentElement.classList.add('reading'); document.title = 'Bananal: os mundos';
const worlds = ref<World[]>([]), failed = ref(false), open = ref(location.hash.slice(3)); const found = tally(); let timer = 0;
const first = FIRST.map((k) => STORIES.find((s) => s.key === k)!); const go = () => { if (location.hash.startsWith('#h-')) open.value = location.hash.slice(3); };
const load = async () => { try { worlds.value = await api<World[]>('casa'); failed.value = false; } catch { failed.value = true; } };
const link = (w: World, path = '/') => `http://${location.hostname}:${w.porta}${path}`;
onMounted(() => { load(); window.addEventListener('hashchange', go); timer = window.setInterval(load, 30_000); }); onUnmounted(() => { clearInterval(timer); window.removeEventListener('hashchange', go); });
</script>
<template>
  <header class="home-head"><h1>Bananal</h1><p>Mundos onde a vida se inventa sozinha. Podes ver tudo e dar nome aos bichos. O resto é com eles.</p><nav aria-label="Nesta página"><a href="#mundos">Mundos</a><a href="#descobertas">Descobertas</a><a href="#historias">Histórias</a></nav></header>
  <main class="home">
    <section id="mundos" aria-labelledby="t-mundos"><h2 id="t-mundos">Os mundos</h2>
      <p v-if="failed" role="status">Não consegui falar com os mundos. Volto a tentar daqui a pouco.</p><p v-else-if="!worlds.length" role="status">A ligar aos mundos…</p>
      <article v-for="w in worlds" :key="w.porta" class="world">
        <h3>{{ w.nome }}</h3><p>{{ w.sobre }}</p>
        <template v-if="w.vivo">
          <p class="now"><b>{{ w.vivo.quando }}</b><span>{{ w.vivo.bichos }} bichos</span><span>{{ w.vivo.especies }} espécies</span></p>
          <p class="ways"><a class="solid" :href="link(w)">Ver ao vivo</a><a v-if="w.globo" class="plain" :href="link(w, '/globo')">Globo</a><a class="plain" :href="link(w, '/livro')">Livro</a><a class="plain" :href="link(w, '/gazeta')">Gazeta</a><a class="plain" :href="link(w, '/eras')">Eras</a><a class="plain" :href="link(w, '/glossario')">Glossário</a><a class="plain" :href="link(w, '/filme')">Filme</a><a class="plain" :href="link(w, '/tv')">Na TV</a><a class="plain" :href="link(w, '/comando')">Comando da TV</a></p>
          <p v-if="w.passos">Dos {{ w.passos.todos }} grandes passos da vida na Terra, já {{ w.passos.feitos === 1 ? 'deu um' : `deu ${w.passos.feitos}` }} sozinha. <a :href="link(w, '/terra')">Ver por que ordem</a></p>
          <div v-if="w.balanco" class="note"><h4>{{ w.balanco.title }}</h4><p>{{ w.balanco.text }}</p></div>
          <details v-if="w.novas.length || w.seculo"><summary>O que lá aconteceu de maior</summary><ol><li v-for="n in [...w.novas, ...(w.seculo ? [w.seculo] : [])]" :key="n.date + n.title"><time>{{ n.date }}</time><b>{{ n.title }}</b><p>{{ n.text }}</p></li></ol></details>
        </template>
        <p v-else class="now">Este mundo não responde agora.</p>
      </article>
      <div class="beside"><h3>Lado a lado</h3><p>Em qual destes mundos continuam a nascer espécies que ficam? Todos, década a década, na mesma régua.</p><p class="ways"><a class="solid" href="/lado-a-lado">Comparar os mundos</a></p></div>
    </section>
    <section id="descobertas" class="found" aria-labelledby="t-descobertas"><h2 id="t-descobertas">As descobertas</h2><p>{{ DISCOVERIES.length }} perguntas que fiz a estes mundos, e o que respondi a cada uma. Muitas vezes foi «não sei».</p>
      <ul><li v-for="a in ANSWERS" :key="a"><b>{{ found[a] }}</b> {{ a }}</li></ul>
      <p class="ways"><a class="solid" href="/descobertas">Ler as descobertas</a></p>
    </section>
    <section id="historias" class="stories" aria-labelledby="t-historias"><h2 id="t-historias">As histórias</h2><p>A crónica conta tudo o que acontece. Aqui está só o que me pareceu bonito, em qualquer dos mundos. As mais novas estão em cima.</p>
      <div class="first"><h3>Se só leres cinco</h3><ol><li v-for="s in first" :key="s.key"><a :href="`#h-${s.key}`" @click="open = s.key">{{ s.title }}</a></li></ol></div>
      <details v-for="s in STORIES" :id="`h-${s.key}`" :key="s.key" class="tale" :open="open === s.key"><summary><b>{{ s.title }}</b><span>{{ s.where }}</span></summary><Tale :s="s" /></details>
    </section>
  </main>
</template>
<style>
.home-head { background: var(--blue); color: var(--white); padding: 36px max(20px, calc(50vw - 340px)) 28px; } .home-head h1 { font: 400 clamp(2.4rem, 12vw, 4rem)/1 'Bowlby One', sans-serif; color: var(--yellow); } .home-head p { margin-top: 12px; font-size: 1.15rem; max-width: 34ch; } .home-head nav { margin-top: 18px; display: flex; flex-wrap: wrap; gap: 0 16px; } .home-head nav a { white-space: nowrap; font-weight: 600; padding: 8px 0; }
main.home { overflow: visible; max-width: 720px; margin: 0 auto; padding: 8px 20px 64px; } main.home :focus-visible { outline-color: var(--ink); } .home h2 { font: 400 1.6rem/1.15 'Bowlby One', sans-serif; margin: 32px 0 10px; }
.world { padding: 22px 0; border-bottom: 2px solid var(--ink); } .world h3 { font-size: 1.45rem; } .world h4 { font-size: 1rem; } .now { display: flex; flex-wrap: wrap; gap: 2px 18px; margin-top: 10px; font-variant-numeric: tabular-nums; } .now b { flex: 1 1 100%; } .ways { display: flex; flex-wrap: wrap; gap: 10px; margin: 14px 0; } .ways a { margin: 0; padding: 11px 18px; text-decoration: none; }
.world .note { background: var(--pale); border-radius: 8px; padding: 12px 16px; } .world li { padding: 10px 0; border-top: 1px solid var(--line); } .world time { display: block; font-size: .875rem; color: var(--soft); } .world summary { padding: 8px 0; } .world details { margin-top: 8px; } .world ol { margin-top: 4px; }
.beside { padding-top: 22px; } .beside h3 { font-size: 1.45rem; }
.found ul { display: grid; grid-template-columns: repeat(2, max-content); gap: 6px 28px; margin-top: 12px; } @media (min-width: 520px) { .found ul { display: flex; } } .found b { font: 400 1.35rem/1 'Bowlby One', sans-serif; margin-right: 3px; font-variant-numeric: tabular-nums; } .found { padding-bottom: 14px; border-bottom: 2px solid var(--ink); }
.first { background: var(--pale); border-radius: 8px; padding: 14px 18px; margin: 16px 0 10px; } .first h3 { font-size: 1.1rem; } .first ol { margin: 4px 0 0; padding-left: 1.3em; list-style: decimal; } .first a { display: inline-block; padding: 8px 0; }
.tale { margin: 0; border-bottom: 1px solid var(--line); } .tale > summary { padding: 14px 0; } .tale > summary span { display: block; font-size: .875rem; color: var(--soft); font-weight: 400; } .home .stories article { padding: 10px 0 24px; border: 0; }
</style>
