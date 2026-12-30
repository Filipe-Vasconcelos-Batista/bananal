<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { shown, when, YEAR, type Key, type Line } from '../chart';
import { bandsOf } from '../lives';
import { api, state, type Stat } from '../net';
import { driftAt, parted } from '../tide';
import Chart from './Chart.vue';
import Shares from './Shares.vue';
const rows = ref<Stat[]>([]), hover = ref<number | null>(null), failed = ref(false);
let timer = 0;
const load = async () => { try { const r = await api<Stat[]>('historico'); if (hover.value !== null && hover.value >= r.length) hover.value = null; rows.value = r.map((s) => ({ ...s, calor: 50 + 50 * driftAt(state.hello?.eras ?? undefined, s.tick) })); failed.value = false; } catch { failed.value = true; } };
onMounted(() => { void load(); timer = window.setInterval(load, 6000); });
onUnmounted(() => clearInterval(timer));

/** Só onde cabem no gráfico: num mundo com mais de doze voltas do clima, a linha era um borrão. */
const turns = computed(() => { const e = state.hello?.eras, r = rows.value; return !!e && r.length > 1 && r.at(-1)!.tick - r[0]!.tick < 12 * e * YEAR; });
interface Plot { title: string; lines: Line[]; top?: number; /** o que se vê e o que não se pode concluir */ note: string }
const one = (key: Key, title: string, note: string, top?: number): Plot => ({ title, lines: [{ key, label: title }], note, top });
/** Só os gráficos do que esta ilha tem, e só depois de haver medidas que cheguem para uma linha. */
const plots = computed<Plot[]>(() => {
  const h = state.hello, cold = !!h?.climate, belt = !!h?.equator, sea = !!h?.tide && h.tide.split !== null, all: Plot[] = [
    one('pop', 'Habitantes', 'Todos os bichos vivos. Uma subida não diz porquê: tanto pode ser mais comida como menos caçadores.'),
    one('vida', 'Quanto vivem, em horas', 'A idade antes da qual morre metade dos que nascem, em horas deles, no último ano completo. Um dia tem 24 e uma estação 72. É tão pouco porque quase todos morrem em pequenos, como na natureza. Quem passa daí pode viver muito mais.'),
    { title: 'Como acabam', top: 100, lines: [{ key: 'estacao', label: 'viveram', hint: 'uma estação ou mais' }, { key: 'fome', label: 'fome', hint: 'morreram dela' }],
      note: 'Em cada 100 que morreram no último ano completo. Uma descida da fome não diz que há mais comida: podem só ter morrido de outra coisa antes.' },
    { title: 'O verde a espalhar-se', top: 100, lines: [...(h?.springs?.length ? [{ key: 'algas', label: 'mar', hint: 'mar baixo com algas' } as const] : []), ...(h?.naked ? [{ key: 'verde', label: 'terra', hint: 'terra com verde' } as const] : [])],
      note: 'Em cada 100 casas de mar baixo, as que já têm algas, e em cada 100 de terra, as que já têm verde. Conta se lá chegou, e não se há muito.' },
    { title: 'Na ilha nova', lines: [{ key: 'novos', label: 'todos', hint: 'os que lá estão' }, { key: 'nativos', label: 'de lá', hint: 'os que lá nasceram' }],
      note: 'Quantos bichos estão na ilha que o vulcão fez, e quantos deles nasceram lá. Uma linha acima de zero não quer dizer que lá vivam: alguns só lá vão comer e voltam. Uma descida pode ser da lava, do mar que gasta a ilha ou da falta de comida.' },
    { title: 'Quanto os separa viver em lados opostos', top: 100, lines: [...(cold ? [{ key: 'lados', label: 'metades', hint: belt ? 'pontas e equador' : 'oeste e leste' } as const] : []), ...(sea ? [{ key: 'pedacos', label: 'pedaços', hint: 'as terras que o mar separa' } as const] : [])],
      note: `Em cada 100 partes da diferença genética entre bichos de terra, as que só existem por viverem em lados opostos. Não prova que cada lado se adaptou${sea ? ', nem que a causa seja o mar' : ''}: o acaso também afasta quem não se cruza. Em branco, faltavam bichos de um lado.` },
    { title: 'Tamanho dos bichos de terra', top: 100, lines: cold ? [{ key: 'tamOeste', label: belt ? 'pontas' : 'oeste', hint: 'metade gelada' }, { key: 'tamLeste', label: belt ? 'equador' : 'leste', hint: 'metade quente' }] : [],
      note: 'A média de cada metade da ilha. No frio um corpo grande sai mais barato, mas uma diferença aqui não prova que foi do clima: às vezes a sorte faz o mesmo.' },
    one('skill', 'Sabem ir buscar comida (%)', 'Com comida à vista, quantos chegam lá. Cérebros ao acaso: cerca de 10. Não diz se são espertos no resto.', 100),
    one('carn', 'Comem carne', 'Bichos com corpo para comer carne. Não diz quantos caçam: alguns vivem do que os outros deixam.'),
    one('swim', 'Bons nadadores', 'Bichos com corpo para nadar. Não diz quantos estão agora na água.'),
    one('species', 'Espécies', 'As que têm nome na crónica. Uma descida pode ser só haver menos bichos, e não menos variedade entre eles.'),
    one('modos', 'Modos de vida', 'Maneiras de viver com pelo menos doze bichos, juntando o que comem, se nadam bem e o tamanho. Há 18 possíveis. Duas espécies que vivem da mesma maneira contam como uma.'),
    one('lugares', 'Lugares habitados, por ano', `Lugares do mapa das vidas com pelo menos doze bichos, contados no primeiro dia de cada ano. Há ${bandsOf(h).length * 9} nesta ilha. Uma descida não diz que se perdeu gente: podem ter-se juntado todos nos mesmos.`),
    one('muta', 'Quanto mudam as crias', 'A média do gene que diz quanto uma cria sai diferente da mãe, de 0 a 100. Mesmo a zero muda um pouco. Costuma nascer menos variedade quando desce, mas uma descida não diz porquê. Onde nenhuma cria é uma cópia perfeita, abaixo de 50 conta como 50.', 100),
    one('neuronios', 'Neurónios', 'Quantos tem cada bicho no meio do cérebro, em média. Os primeiros têm 4 e cabem até 24. Uma subida não prova que pensem melhor: uma cópia pode ficar só porque perdê-la faz mal.'),
    one('trees', 'Bananeiras', 'Árvores de pé. Não diz quanta fruta há: isso também depende da estação e do tempo que faz.'),
    { title: 'Enxames', lines: [{ key: 'flores', label: 'flores', hint: 'vivem do néctar' }, { key: 'restos', label: 'restos', hint: 'comem o que apodrece' }],
      note: 'Quantos há de cada modo de vida. Encolhem no inverno. Menos enxames das flores quer dizer menos fruta, mas uma descida não diz se foi o frio ou se foram comidos.' },
    { title: 'Ferrão e mel dos enxames', top: 100, lines: [{ key: 'ferrao', label: 'ferrão' }, { key: 'mel', label: 'mel', hint: 'quanto guardam' }],
      note: 'Médias dos genes de todos os enxames. Uma subida do ferrão não prova que os bichos os deixem em paz: com poucos enxames, o acaso mexe muito.' },
    { title: 'Ofícios dos enxames', top: 100, lines: [...(h?.beetles ? [{ key: 'estrume', label: 'estrume', hint: 'escaravelhos' } as const] : []), ...(h?.webs ? [{ key: 'teias', label: 'teia', hint: 'aranhas' } as const] : [])],
      note: 'Médias dos dois genes em todos os enxames. Começaram a zero. O que um enxame ganha aqui perde nas flores e nos restos.' },
    { title: 'De que morrem as presas', top: 100, lines: [{ key: 'agarrar', label: 'agarradas' }, { key: 'apertar', label: 'apertadas' }, { key: 'veneno', label: 'veneno' }],
      note: 'Em cada 100 mortes por dentada, quantas couberam a cada ataque no último ano completo. Só muda uma vez por ano. Uma linha que sobe não diz se há mais caçadores desses ou se os outros caçam pior.' },
    { title: 'Erva', top: 100, lines: [{ key: 'pasto', label: 'comida', hint: 'do que se comeu no último ano' }, { key: 'erva', label: 'prado', hint: 'de pé agora' }],
      note: 'Em cada 100 partes da energia que comeram, as que vieram da erva, contadas uma vez por ano. E quanto do prado está de pé: 100 é ninguém lhe tocar. Desce quando o comem, mas também com a seca, porque cresce mais devagar.' },
    one('fundo', 'Comida do mar fundo', 'Em cada 100 partes da energia que comeram no último ano completo, as que vieram dos cardumes. Só muda uma vez por ano. Uma subida não diz se mergulham mais: quem só nada também apanha os que andam à superfície.', 100),
    one('tocas', 'Dormem numa toca', 'Em cada 100 bichos, os que num dia do último ano completo passaram pelo menos um décimo dele numa toca, em média. Só muda uma vez por ano. Não diz porque lá estavam: tanto pode ser por abrigo como por calhar estarem parados em cima de uma.', 100),
    one('territorios', 'Terra de uma só cor', 'Em cada 100 pedaços de terra, os que cheiram sobretudo a uma só das seis cores: mais de metade do cheiro é dela. Não diz se a defendem: as crias nascem ao pé de quem as gerou, e só isso já junta os da mesma cor. Também sobe quando há menos cores na ilha.', 100),
    { title: 'Carraças', top: 100, lines: [{ key: 'entreCores', label: 'entre cores', hint: 'do que se limpou no último ano' }, { key: 'limpeza', label: 'comida', hint: 'do que se comeu no último ano' }],
      note: 'Em cada 100 partes das carraças que uns tiraram aos outros, as que foram tiradas a bichos de outra cor. E em cada 100 partes da energia que todos comeram, as que foram carraças. Contam-se uma vez por ano. A primeira linha também sobe quando há mais cores na ilha: não prova que se procurem.' },
    { title: 'Fruta guardada', lines: [{ key: 'guardados', label: 'enterrada', hint: 'frutos no último ano' }],
      note: 'Quantos frutos se enterraram no último ano completo. Só muda uma vez por ano. Uma subida pode ser de haver mais quem guarde, ou só de haver mais fruta do que fome.' },
    one('roubados', 'Fruta guardada que outro comeu', 'Em cada 100 frutos desenterrados no último ano completo, os que não foi quem os guardou a comer. Vazio enquanto se desenterrarem menos de dez. Ninguém sabe que está a roubar: só deu com eles.', 100),
    one('juntos', 'Presas mordidas por vários', 'Em cada 100 mortes por dentada, as que tiveram pelo menos dois bichos a morder nos últimos dois segundos do último ano completo. Só muda uma vez por ano. Uma subida não prova que cacem em bando: com mais bichos juntos, também calha mais vezes.', 100),
    { title: 'De noite', top: 100, lines: [{ key: 'noite', label: 'comido', hint: 'do que se comeu no último ano' }, { key: 'olhos', label: 'olhos', hint: 'gene, em média' }],
      note: 'Em cada 100 partes da energia que comeram, as que comeram entre as seis da tarde e as seis da manhã, contadas uma vez por ano. Metade quer dizer que tanto lhes faz. E a média do gene dos olhos de noite: 0 é ver como sempre. Médias a meio tanto podem ser todos iguais como metade de cada.' },
    { title: 'Árvores altas e pescoços', top: 100, lines: [{ key: 'altura', label: 'árvores', hint: 'altura, em média' }, { key: 'pescoco', label: 'pescoços', hint: 'gene, em média' }],
      note: 'As árvores nascem todas com 50 e os pescoços com 0. Se as duas linhas subirem juntas, não prova que uma puxe pela outra: há poucas árvores e vivem anos, por isso o acaso mexe muito na delas.' },
    { title: 'Luz para as árvores', top: 100, lines: [{ key: 'tronco', label: 'altura', hint: 'em média' }, { key: 'densa', label: 'copa', hint: 'rala → densa' }, { key: 'emFruta', label: 'em fruta', hint: 'da luz que apanham' }],
      note: 'A altura e a copa começam em 50. A terceira linha diz que parte da luz apanhada por todas acaba em fruta: o resto vai para troncos, copas e sementes leves. Também desce numa seca, porque as copas gastam mais, e não só por as árvores mudarem.' },
    { title: 'Genes das bananeiras', top: 100, lines: [{ key: 'polpa', label: 'polpa', hint: 'pouca → muita' }, { key: 'casca', label: 'casca', hint: 'fina → grossa' }, { key: 'raiz', label: 'raiz', hint: 'curta → funda' }],
      note: 'Médias de todas as árvores. Com 50, a bananeira é a de sempre. Uma mudança não prova que foram os bichos a causá-la: o tempo e o acaso também mexem nelas.' },
    { title: 'Perfume das bananeiras', top: 100, lines: h?.perfume ? [{ key: 'perfume', label: 'perfume', hint: 'nenhum → todo' }] : [],
      note: 'A média de todas as árvores, que começam sem nenhum. Uma subida pequena não prova que os bichos sigam o cheiro: quem começa em zero só pode mudar para cima.' },
    { title: 'Clima das bananeiras', top: 100, lines: cold && h?.tipos ? [{ key: 'climaOeste', label: belt ? 'pontas' : 'oeste', hint: 'metade gelada' }, { key: 'climaLeste', label: belt ? 'equador' : 'leste', hint: 'metade quente' }, ...(turns.value ? [{ key: 'calor', label: 'clima', hint: 'gelo → calor' } as const] : [])] : [],
      note: 'A temperatura de que gostam, em média, as árvores de cada metade: 0 é o frio e 100 o calor. Linhas afastadas não querem dizer que haja dois tipos de árvore: pode haver de tudo entre elas.' + (turns.value ? ' O clima vai e volta, e a floresta costuma ir atrás dele com alguns anos de atraso.' : '') },
  ];
  return all.filter((p) => rows.value.filter((r) => p.lines.some((l) => r[l.key] !== null)).length >= 3);
});
const at = computed(() => rows.value[hover.value ?? rows.value.length - 1]);
/** Os anos em que o mar teve a terra partida, no tempo que os gráficos mostram. */
const bands = computed(() => rows.value.length ? parted(state.hello?.tide ?? null, rows.value[0]!.tick, rows.value.at(-1)!.tick) : []);
const cut = (tick: number) => bands.value.some(([a, b]) => tick >= a && tick < b || tick === b && b === rows.value.at(-1)!.tick && parted(state.hello!.tide, b, b + 1).length > 0);
const last = computed(() => {
  const b = bands.value.at(-1); if (!b) return ''; const year = (t: number) => Math.floor(t / YEAR) + 1, now = cut(rows.value.at(-1)!.tick);
  return now ? `Está partida desde o ano ${year(b[0])}.` : `${bands.value.length > 1 ? 'A última vez foi' : 'Foi'} do ano ${year(b[0])} ao ${year(b[1])}.`;
});
const columns = computed(() => (state.hello?.springs ?? []).map((s, i) => ({ key: `linha${i + 1}` as Key, name: `Descendem da ${s.name}` })).concat(plots.value.flatMap((p) => p.lines.map((l) => ({ key: l.key, name: p.lines.length > 1 ? `${p.title}: ${l.label}` : p.title })))));
</script>
<template>
  <section aria-label="Números da ilha">
    <p v-if="failed" class="quiet">Não consegui ler o histórico. Volto a tentar daqui a nada.</p>
    <p v-else-if="rows.length < 3" class="quiet">Ainda não há história suficiente para um gráfico.</p>
    <template v-else>
      <p class="quiet">{{ hover === null ? 'Agora, ' : '' }}{{ when(at!.tick) }}{{ cut(at!.tick) ? ', com a terra partida' : '' }}</p>
      <p v-if="bands.length" class="band-key"><svg viewBox="0 0 28 20" aria-hidden="true" class="band"><rect x="1" width="26" height="20" /><line x1="1" x2="1" y2="20" /><line x1="27" x2="27" y2="20" /></svg><span>As faixas claras são os anos em que o mar teve a terra partida em duas. {{ last }}</span></p>
      <p v-else-if="state.hello?.tide && state.hello.tide.split !== null" class="quiet">Nestes anos o mar ainda não partiu a terra.</p>
      <Shares v-if="state.hello?.springs?.length && rows.filter((r) => r.linha1 !== null).length >= 3" :rows="rows" :springs="state.hello.springs" :hover="hover" @hover="hover = $event" />
      <Chart v-for="p in plots" :key="p.title" v-bind="p" :rows="rows" :hover="hover" :bands="bands" @hover="hover = $event" />
      <details><summary>Ver em tabela</summary>
        <div class="scroll"><table><thead><tr><th>Quando</th><th v-if="bands.length">Terra partida</th><th v-for="c in columns" :key="c.key">{{ c.name }}</th></tr></thead>
          <tbody><tr v-for="r in rows.filter((_, i) => i % Math.ceil(rows.length / 40) === 0)" :key="r.tick"><td>{{ when(r.tick) }}</td><td v-if="bands.length">{{ cut(r.tick) ? 'sim' : 'não' }}</td><td v-for="c in columns" :key="c.key">{{ shown(r[c.key], '') }}</td></tr></tbody></table></div>
      </details>
    </template>
  </section>
</template>
