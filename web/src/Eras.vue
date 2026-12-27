<script setup lang="ts">
/** As eras do mundo, descobertas depois de acabarem (ver server/src/ages.ts). A fita mostra-as com o tamanho que tiveram. */
import { computed, onMounted, ref } from 'vue';
import { api } from './net';
interface Age { from: number; to: number; name: string; traits: string[]; people: number; kinds: number; stars: { id: number; name: string; peak: number }[]; mine: { year: number; title: string }[] }
const eras = ref<Age[] | null>(null), ilha = ref(''), failed = ref(false);
const load = async () => { try { const r = await api<{ ilha: string; eras: Age[] }>('eras'); eras.value = r.eras; ilha.value = r.ilha; failed.value = false; } catch { failed.value = true; } };
onMounted(() => { document.documentElement.classList.add('reading'); document.title = 'As eras do mundo'; void load(); });
const list = (a: string[]) => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a.at(-1)}`, called = (a: Age) => a.name || 'Era Moderna', years = (a: Age) => a.to - a.from === 1 ? 'um ano' : `${a.to - a.from} anos`;
const total = computed(() => eras.value?.at(-1)?.to || 1), fresh = computed(() => (eras.value ?? []).slice().reverse());
</script>
<template>
  <nav class="bar"><a href="/">Voltar à ilha</a><a href="/livro">Livro</a><a href="/gazeta">Gazeta</a></nav>
  <main class="ages">
    <h1>As eras</h1><p v-if="ilha" class="quiet">Mundo: {{ ilha }}</p>
    <p>Ninguém as marcou. Procuram-se no que ficou guardado: uma era começa quando muita coisa mudou ao mesmo tempo, mais depressa do que é costume neste mundo. O nome vem daquilo em que ela foi mais diferente do resto. Só o tem meio século depois de acabar. Até lá é a Era Moderna, porque ninguém dá por uma era a mudar enquanto a vive.</p>
    <p v-if="failed" role="status">Não consegui ler as eras. <button class="link" @click="load">Tentar outra vez</button></p><p v-else-if="!eras" role="status">A ler os anos…</p>
    <template v-else>
      <div class="age-tape" aria-hidden="true"><i v-for="(a, i) in eras" :key="a.from" :class="[`c${i % 4}`, { living: !a.name }]" :style="{ flexGrow: a.to - a.from }"></i></div>
      <p class="age-ends" aria-hidden="true"><span>ano 1</span><span>ano {{ total }}</span></p>
      <p v-if="eras.length === 1">Este mundo ainda não tem nenhuma era que se distinga das outras. Ou é novo, ou tem mudado sempre devagar.</p>
      <article v-for="(a, i) in fresh" :key="a.from"><i :class="[`c${(eras.length - 1 - i) % 4}`, { living: !a.name }]" aria-hidden="true"></i><div>
        <h2>{{ called(a) }}</h2><p class="quiet">{{ a.name ? `Do ano ${a.from + 1} ao ano ${a.to}. Durou ${years(a)}.` : `Desde o ano ${a.from + 1}. Já leva ${years(a)}.` }}</p>
        <p v-if="a.traits.length">{{ a.name ? 'Comparada' : 'Até agora, comparada' }} com o resto da história, {{ list(a.traits) }}.</p>
        <p>{{ a.name ? 'Viviam' : 'Têm vivido' }} cá, em média, {{ a.people }} bichos de {{ a.kinds }} espécies.<template v-if="a.stars.length"> Das espécies que nasceram nela, as que chegaram a ser mais: {{ list(a.stars.map((s) => `${s.name} (${s.peak})`)) }}.</template></p>
        <p v-if="a.mine.length" class="mine">Pode não ter sido só a vida a mudar. Por essa altura juntei eu regras a este mundo: {{ list(a.mine.map((m) => `«${m.title}», no ano ${m.year}`)) }}.</p></div></article>
      <section><h2>Como se sabe que não é acaso?</h2><p>Uma linha que sobe e desce à sorte também parece ter fases. Por isso cada mundo compete com trezentos a fingir, com as mesmas medidas e a mesma lentidão a mudar, mas com os anos baralhados. Só conta uma viragem maior do que a pior de quase todos eles. Mesmo assim, em cada vinte mundos onde não houvesse era nenhuma, esta conta inventava uma viragem em perto de um. E o ano certo de uma fronteira pode falhar por alguns.</p><p>As eras quentes e geladas de que fala a crónica são outra coisa: essas são do clima, e têm hora marcada.</p></section>
    </template>
  </main>
</template>
<style>
main.ages { overflow: visible; max-width: 720px; margin: 0 auto; padding: 24px 20px 88px; } main.ages :focus-visible { outline-color: var(--ink); } .ages h1 { font: 400 clamp(2.2rem, 10vw, 3.4rem)/1 'Bowlby One', sans-serif; color: var(--blue); margin-bottom: 16px; } .ages h2 { font: 400 1.4rem/1.2 'Bowlby One', sans-serif; margin: 0; } .ages section { margin-top: 36px; padding-top: 22px; border-top: 1px solid var(--line); } .ages p + p, .ages h2 + p { margin-top: 6px; }
.ages .age-tape { display: flex; gap: 2px; height: 54px; margin-top: 26px; } .ages .age-tape i { flex: 1 1 0; min-width: 4px; } .ages .age-ends { display: flex; justify-content: space-between; margin: 4px 0 18px; font-size: .9rem; }
.ages .c0 { background: var(--blue); } .ages .c1 { background: var(--yellow); } .ages .c2 { background: var(--ink); } .ages .c3 { background: var(--line); } .ages .living { background: repeating-linear-gradient(135deg, var(--ink) 0 2px, transparent 2px 9px); box-shadow: inset 0 0 0 2px var(--ink); }
.ages article { display: grid; grid-template-columns: 14px minmax(0, 1fr); gap: 0 18px; padding: 20px 0; border-top: 1px solid var(--line); } .ages .mine { border-left: 0; font-style: italic; }
</style>
