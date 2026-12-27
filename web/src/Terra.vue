<script setup lang="ts">
/** Os passos da vida na Terra e nesta ilha, lado a lado, com uma linha a ligar cada um ao seu par. */
import { computed, onMounted, ref } from 'vue';
import { api } from './net';
import { ours, swaps, yearText, type Step } from './steps';
const got = ref<{ ilha: string; now: number; year: number; steps: Step[] } | null>(null), failed = ref(false), ROW = 50;
onMounted(async () => { document.documentElement.classList.add('reading'); document.title = 'Como na Terra?'; try { got.value = await api('passos'); } catch { failed.value = true; } });
const steps = computed(() => got.value?.steps ?? []), mine = computed(() => ours(steps.value)), turned = computed(() => swaps(steps.value));
const own = computed(() => steps.value.filter((s) => s.state === 'feito').length), at = (i: number) => i * ROW + ROW / 2;
const line = (s: Step, i: number) => { const b = at(mine.value.indexOf(s)); return `M0 ${at(i)}C40 ${at(i)} 60 ${b} 100 ${b}`; };
</script>
<template>
  <div class="earth">
    <nav class="bar"><a href="/">Voltar à ilha</a></nav>
    <main class="page">
      <h1>Como na Terra?</h1>
      <p v-if="failed">Não consegui falar com a ilha. Está ligada?</p>
      <p v-else-if="!got">A perguntar à ilha…</p>
      <p v-else-if="!steps.length">Nesta ilha a vida não começou no mar, e por isso não há nada para comparar. Vê isto na Semana ou na Novena.</p>
      <template v-else>
        <p class="intro">À esquerda, por que ordem as coisas aconteceram na Terra. À direita, por que ordem aconteceram na {{ got.ilha.charAt(0).toUpperCase() + got.ilha.slice(1) }}, que vai no ano {{ Math.floor(got.now / got.year) + 1 }}. Umas coisas têm mesmo de vir antes de outras: sem solo não há plantas. O resto ninguém lho disse.</p>
        <div class="slope">
          <h2>Terra</h2><span></span><h2>Esta ilha</h2>
          <ol :aria-label="'Pela ordem da Terra'"><li v-for="s in steps" :key="s.key" :style="{ height: `${ROW}px` }"><b>{{ s.name }}</b><small>{{ s.ago }} milhões</small></li></ol>
          <svg :viewBox="`0 0 100 ${steps.length * ROW}`" :style="{ height: `${steps.length * ROW}px` }" preserveAspectRatio="none" aria-hidden="true"><path v-for="(s, i) in steps" :key="s.key" :class="s.state" :d="line(s, i)" /></svg>
          <ol :aria-label="'Pela ordem desta ilha'"><li v-for="s in mine" :key="s.key" :class="s.state" :style="{ height: `${ROW}px` }"><b>{{ s.name }}</b><small>{{ yearText(s, got.year) }}</small></li></ol>
        </div>
        <ul class="key"><li><i class="feito" />Aconteceu cá</li><li><i class="dado" />Já cá estava, ou fui eu que pus</li><li><i class="falta" />Ainda não aconteceu</li></ul>
        <p v-if="own > 1 && !turned.length">Os {{ own }} passos que a ilha já deu sozinha vieram todos pela ordem da Terra.</p>
        <template v-else-if="turned.length"><p>Nem tudo veio pela mesma ordem:</p><ul class="turned"><li v-for="[a, b] in turned" :key="a.key + b.key"><b>{{ a.name }}</b> veio aqui antes de <b>{{ b.name }}</b>.</li></ul></template>
        <p>Isto não é uma corrida, nem a Terra é a resposta certa. Um ano da ilha também não vale um número certo de anos nossos: aqui só se compara a ordem.</p>
        <h2 class="each">Um a um</h2>
        <dl><template v-for="s in steps" :key="s.key"><dt>{{ s.name }}</dt><dd><p><b>Na Terra.</b> {{ s.earth }}</p><p><b>Aqui{{ s.state === 'falta' ? '' : `, ${yearText(s, got.year)}` }}.</b> {{ s.note }}</p></dd></template></dl>
      </template>
    </main>
  </div>
</template>
<style scoped>
.earth { min-height: 100vh; background: var(--white); } .page { max-width: 680px; margin: 0 auto; padding: 24px 16px 64px; overflow: visible; }
h1 { font: 400 clamp(2rem, 9vw, 3rem)/1.05 'Bowlby One', sans-serif; } .intro { margin: 14px 0 24px; font-size: 1.1rem; } .page > p { margin-top: 14px; max-width: 62ch; }
.slope { display: grid; grid-template-columns: minmax(0, 1fr) minmax(48px, .7fr) minmax(0, 1fr); column-gap: 8px; } .slope ol, .slope svg { margin-top: 10px; } .slope h2 { margin: 0; font-size: 1.1rem; padding-bottom: 6px; border-bottom: 2px solid var(--ink); } .slope span { border-bottom: 2px solid var(--ink); }
ol { list-style: none; padding: 0; } ol li { display: flex; flex-direction: column; justify-content: center; line-height: 1.15; } ol b { font-size: .95rem; } small { font-size: .82rem; color: var(--soft); font-variant-numeric: tabular-nums; } ol li.falta b { font-weight: 400; }
svg { width: 100%; display: block; } path { fill: none; vector-effect: non-scaling-stroke; stroke-width: 3; } path.feito { stroke: var(--blue); } path.dado { stroke: var(--ink); stroke-width: 1.5; } path.falta { stroke: var(--ink); stroke-opacity: .4; stroke-width: 1.5; stroke-dasharray: 3 5; }
.key { list-style: none; padding: 0; margin: 14px 0 0; display: flex; flex-wrap: wrap; gap: 4px 20px; font-size: .9rem; } .key i { display: inline-block; width: 24px; margin-right: 8px; vertical-align: middle; border-top: 3px solid var(--blue); } .key .dado { border-top: 1.5px solid var(--ink); } .key .falta { border-top: 1.5px dashed var(--ink); }
.turned { margin: 6px 0 0; padding-left: 20px; } .each { margin-top: 36px; font-size: 1.4rem; } dt { font-weight: 700; font-size: 1.1rem; margin-top: 20px; } dd { margin: 0; } dd p { margin-top: 4px; max-width: 62ch; }
</style>
