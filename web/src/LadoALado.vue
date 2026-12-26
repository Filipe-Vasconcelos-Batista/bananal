<script setup lang="ts">
/** Os mundos lado a lado: quantas espécies nascem, e quantas ficam. Só lê, e só existe na primeira porta do porteiro (server/src/gate.ts). */
import { computed, onMounted, onUnmounted, ref } from 'vue';
import DecadeChart from './components/DecadeChart.vue';
import { api } from './net';
import { answer, comma, finished, recent, RECENT, ruler, sentence, share, years, type Side } from './sidebyside';
document.documentElement.classList.add('reading'); document.title = 'Os mundos lado a lado';
const worlds = ref<Side[]>([]), failed = ref(false); let timer = 0;
const load = async () => { try { worlds.value = await api<Side[]>('lado-a-lado'); failed.value = false; } catch { failed.value = true; } };
const width = computed(() => ruler(worlds.value)), top = computed(() => Math.max(1, ...worlds.value.flatMap((w) => w.decadas?.decadas.map((d) => d.nomes) ?? []))), said = computed(() => answer(worlds.value));
const lately = computed(() => worlds.value.map((w) => ({ ...w, sum: w.decadas && recent(w.decadas) }))), folded = computed(() => worlds.value.filter((w) => w.decadas && w.decadas.decadas.length > width.value).map((w) => w.nome));
onMounted(() => { load(); timer = window.setInterval(load, 60_000); }); onUnmounted(() => clearInterval(timer));
</script>
<template>
  <nav class="bar" aria-label="Página"><a href="/">Voltar</a><a href="#resposta">Hoje</a><a href="#decadas">Década a década</a></nav>
  <main class="beside-page">
    <h1>Lado a lado</h1>
    <p class="intro">Quantas espécies nascem em cada mundo, e quantas ficam?</p>
    <p v-if="failed" role="status">Não consegui falar com os mundos. Volto a tentar daqui a pouco.</p><p v-else-if="!worlds.length" role="status">A fazer as contas…</p>
    <template v-if="worlds.length">
      <section id="resposta" aria-labelledby="l-resposta"><h2 id="l-resposta">Os últimos {{ RECENT * 10 }} anos que já se podem contar</h2>
        <p v-for="s in said" :key="s" class="said">{{ s }}</p>
        <table class="now-table"><thead><tr><th scope="col">Mundo</th><th scope="col">Com nome</th><th scope="col">Ficaram</th><th scope="col">Em cada 100</th></tr></thead>
          <tbody><tr v-for="w in lately" :key="w.porta"><th scope="row">{{ w.nome }}<small v-if="w.sum">anos {{ w.sum.from }} a {{ w.sum.to }}</small></th><template v-if="w.sum"><td>{{ w.sum.named }}</td><td><b>{{ w.sum.lasted }}</b></td><td>{{ share(w.sum) }}</td></template><td v-else colspan="3">{{ w.decadas ? 'ainda é cedo' : 'não responde agora' }}</td></tr></tbody></table>
        <div class="meaning"><h3>O que é ficar</h3><p>Uma espécie ficou se durou 5 anos ou mais desde que recebeu nome. Acaba quando morrem todos, ou quando os descendentes mudaram tanto que já têm outro nome.</p></div></section>
      <section id="decadas" aria-labelledby="l-decadas"><h2 id="l-decadas">Década a década</h2>
        <p>Cada coluna são dez anos. A altura vale o mesmo em todos os mundos, e os anos contam-se desde o princípio de cada um.</p>
        <p v-if="folded.length">{{ folded.join(' e ') }} {{ folded.length > 1 ? 'são muito mais velhos' : 'é muito mais velho' }} do que os outros: a história continua na linha de baixo, como num texto, para não esmagar os restantes.</p>
        <ul class="legend-beside"><li><i class="kept"></i>duraram 5 anos ou mais</li><li><i class="gone"></i>acabaram antes disso</li><li><i class="early"></i>têm nome há menos de 5 anos: ainda não se sabe</li></ul>
        <article v-for="w in worlds" :key="w.porta"><h3>{{ w.nome }}</h3>
          <template v-if="w.decadas?.decadas.length">
            <p class="axes">Espécies que receberam nome em cada década, pela idade do mundo em anos.{{ finished(w.decadas.decadas.at(-1)!, w.decadas.agora) ? '' : ' A última década vai a meio.' }}</p>
            <DecadeChart :name="w.nome" :world="w.decadas" :width="width" :top="top" />
            <p class="line-said">{{ sentence(w.decadas) }}</p>
            <details><summary>Os números de {{ w.nome }}</summary><div class="scroll"><table><thead><tr><th scope="col">Anos</th><th scope="col">Com nome</th><th scope="col">Ficaram</th><th scope="col">Por saber</th><th scope="col">Bichos</th><th scope="col">Vivas</th></tr></thead>
              <tbody><tr v-for="d in w.decadas.decadas" :key="d.de"><th scope="row">{{ years(d) }}<small v-if="!finished(d, w.decadas.agora)">a meio</small></th><td>{{ d.nomes }}</td><td>{{ d.nomes && d.cedo === d.nomes ? '–' : d.duraram }}</td><td>{{ d.cedo || '' }}</td><td>{{ comma(d.bichos) }}</td><td>{{ d.especies === null ? '–' : d.especies.toFixed(1).replace('.', ',') }}</td></tr></tbody></table></div>
              <p class="foot">«Bichos» e «Vivas» são médias da década: quantos bichos havia, e quantas espécies ao mesmo tempo.</p></details>
          </template>
          <p v-else>{{ w.decadas ? 'Este mundo ainda agora começou.' : 'Este mundo não responde agora.' }}</p>
        </article></section>
    </template>
  </main>
</template>
<style>
main.beside-page { overflow: visible; max-width: 720px; margin: 0 auto; padding: 24px 20px 88px; } main.beside-page :focus-visible { outline-color: var(--ink); } .beside-page h1 { font: 400 clamp(1.9rem, 9.6vw, 3.4rem)/1 'Bowlby One', sans-serif; color: var(--blue); } .beside-page h2 { font: 400 1.5rem/1.2 'Bowlby One', sans-serif; margin: 36px 0 10px; } .beside-page h3 { font-size: 1.45rem; } .beside-page p { text-wrap: pretty; } .beside-page section { scroll-margin-top: 62px; } .beside-page section > p + p { margin-top: 10px; }
.beside-page .intro { margin-top: 14px; font-size: 1.15rem; } .said { font-size: 1.15rem; font-weight: 600; }
.beside-page table { width: 100%; } .beside-page thead th { vertical-align: bottom; white-space: normal; line-height: 1.2; } .beside-page th:first-child { text-align: left; padding-left: 0; } .beside-page th small { display: block; font-weight: 400; color: var(--soft); } .beside-page details th, .beside-page details td { padding-left: 4px; padding-right: 4px; } .beside-page details th:first-child { padding-left: 0; } .now-table { margin-top: 18px; font-size: 1rem; } .now-table td, .now-table tbody th { padding: 9px 8px; }
.meaning { margin-top: 22px; background: var(--pale); border-radius: 8px; padding: 12px 16px; } .beside-page .meaning h3 { font-size: 1rem; }
.legend-beside { margin-top: 14px; display: grid; gap: 6px; } .legend-beside li { display: flex; align-items: center; gap: 9px; } .legend-beside i { flex: none; width: 14px; height: 14px; border-radius: 3px; }
.beside-page article { padding: 26px 0 24px; border-bottom: 2px solid var(--ink); } .axes { font-size: .875rem; color: var(--soft); } .line-said { margin-top: 12px; } .beside-page details { margin-top: 12px; } .beside-page summary { padding: 8px 0; } .foot { margin-top: 8px; font-size: .875rem; color: var(--soft); }
</style>
