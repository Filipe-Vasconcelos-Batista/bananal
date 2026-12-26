<script setup lang="ts">
/** As perguntas que se fizeram aos mundos, para quem nunca abriu o caderno. Não fala com nenhum mundo, por isso abre-se igual na ilha e no porteiro. */
import { computed, nextTick, onMounted, ref } from 'vue';
import { ANSWERS, byTheme, DISCOVERIES, MEANING, tally, type Answer } from './discoveries';
document.documentElement.classList.add('reading'); document.title = 'As descobertas do Bananal';
const only = ref<Answer | null>(null), all = ref(false), open = location.hash.slice(3), count = tally();
const themes = computed(() => byTheme(only.value)), pick = (a: Answer) => { only.value = only.value === a ? null : a; };
const shade: Record<Answer, string> = { 'Sim': 'yes', 'Não': 'no', 'Ao contrário': 'back', 'Não sei': 'unsure' };
onMounted(async () => { await nextTick(); if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); });
</script>
<template>
  <nav class="bar" aria-label="Página"><a href="/">Voltar</a><a href="#respostas">As respostas</a><a href="#temas">Os temas</a></nav>
  <main class="finds">
    <h1>Descobertas</h1>
    <p class="intro">Fiz {{ DISCOVERIES.length }} perguntas a estes mundos. Quase sempre corri as mesmas ilhas duas vezes, com e sem a coisa em dúvida, e escrevi antes o que contaria como «sim».</p>
    <section id="respostas" aria-labelledby="d-respostas"><h2 id="d-respostas">O que respondi</h2><p id="d-como">Toca numa resposta para ver só essas perguntas, e numa pergunta para ler o que se fez.</p>
      <div class="answers" role="group" aria-labelledby="d-respostas" aria-describedby="d-como"><button v-for="a in ANSWERS" :key="a" :class="shade[a]" :aria-pressed="only === a" @click="pick(a)"><b>{{ count[a] }}</b><strong>{{ a }}</strong><span>{{ MEANING[a] }}</span></button></div>
      <div class="state"><p role="status">{{ only ? `A mostrar só «${only}»: ${count[only]} de ${DISCOVERIES.length} perguntas.` : `A mostrar as ${DISCOVERIES.length} perguntas.` }}</p><button v-if="only" class="plain" @click="only = null">Ver todas</button><button class="plain" :aria-pressed="all" @click="all = !all">{{ all ? 'Fechar os textos' : 'Abrir os textos' }}</button></div></section>
    <nav id="temas" aria-labelledby="d-temas"><h2 id="d-temas">Os temas</h2><ul><li v-for="t in themes" :key="t.key"><a :href="`#t-${t.key}`">{{ t.name }}</a> <span>{{ t.list.length }}</span></li></ul></nav>
    <section v-for="t in themes" :id="`t-${t.key}`" :key="t.key" :aria-labelledby="`n-${t.key}`"><h2 :id="`n-${t.key}`">{{ t.name }}</h2>
      <details v-for="d in t.list" :id="`p-${d.key}`" :key="d.key" :open="all || open === d.key"><summary><h3>{{ d.question }}</h3><span class="answer" :class="shade[d.answer]">{{ d.answer }}</span></summary>
        <p class="number"><b>{{ d.number[0] }}</b>{{ d.number[1] }}</p><p>{{ d.seen }}</p><p class="unknown"><b>O que isto não mostra.</b> {{ d.unknown }}</p><p class="source">No caderno: «{{ d.source }}»</p></details></section>
  </main>
</template>
<style>
main.finds { overflow: visible; max-width: 720px; margin: 0 auto; padding: 24px 20px 88px; } main.finds :focus-visible { outline-color: var(--ink); } .finds h1 { font: 400 clamp(1.9rem, 9.6vw, 3.4rem)/1 'Bowlby One', sans-serif; color: var(--blue); } .finds h2 { font: 400 1.5rem/1.2 'Bowlby One', sans-serif; margin: 40px 0 10px; } .finds .intro { margin-top: 14px; font-size: 1.15rem; } .finds > section, .finds > nav { scroll-margin-top: 62px; } .finds p { text-wrap: pretty; }
.finds .yes { background: var(--blue); color: var(--white); } .finds .no { background: var(--ink); color: var(--white); } .finds .back { background: var(--white); color: var(--ink); box-shadow: inset 0 0 0 3px var(--blue); } .finds .unsure { background: var(--yellow); color: var(--ink); }
.answers { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 14px; } .answers button { display: flex; flex-direction: column; align-items: flex-start; text-align: left; padding: 14px; border-radius: 8px; } .answers b { font: 400 2rem/1 'Bowlby One', sans-serif; font-variant-numeric: tabular-nums; } .answers strong { font-size: 1.15rem; margin: 6px 0 2px; } .answers span { font-size: .875rem; line-height: 1.35; }
.answers button[aria-pressed=true] { outline: 4px solid var(--ink); outline-offset: 3px; } .answers button[aria-pressed=true] strong { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 4px; } .answers button:focus-visible { outline: 3px dashed var(--ink); outline-offset: 3px; }
.state { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 18px; } .state p { flex: 1 1 100%; font-weight: 600; } .state .plain { margin: 0; padding: 11px 16px; }
#temas li { display: flex; justify-content: space-between; gap: 12px; border-top: 1px solid var(--line); } #temas a { flex: 1; padding: 10px 0; font-weight: 600; } #temas span { padding: 10px 0; font-variant-numeric: tabular-nums; color: var(--soft); }
.finds details { margin: 0; border-top: 1px solid var(--line); scroll-margin-top: 60px; } .finds summary { display: flex; align-items: center; gap: 10px; padding: 14px 0; list-style: none; } .finds summary::-webkit-details-marker { display: none; } .finds summary::before { content: ''; flex: none; border: 5px solid transparent; border-left: 8px solid var(--ink); border-right: 0; } .finds details[open] > summary::before { transform: rotate(90deg); } .finds summary h3 { flex: 1; min-width: 0; } .finds summary:hover h3 { text-decoration: underline; text-underline-offset: 3px; }
.answer { flex: none; width: 6.9em; text-align: center; padding: 7px 4px; border-radius: 6px; font-weight: 700; line-height: 1.2; } .finds details p { max-width: 62ch; } .finds details > p + p { margin-top: 10px; } .finds details .number { max-width: none; background: var(--pale); border-radius: 8px; padding: 12px 16px; } .number b { display: block; font: 400 1.4rem/1.2 'Bowlby One', sans-serif; } .finds .source { font-size: .875rem; color: var(--soft); padding-bottom: 24px; }
@media (min-width: 680px) { .answers { grid-template-columns: repeat(4, minmax(0, 1fr)); } #temas ul { columns: 2; column-gap: 40px; } #temas li { break-inside: avoid; } }
</style>
