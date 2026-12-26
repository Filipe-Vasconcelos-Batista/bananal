<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { drawCritter, drawFood } from '../draw';
import { drawSign } from '../glances';
import { drawHunt } from '../hunts';
import { state, type Look } from '../net';
import { drawShoal } from '../shoals';
const emit = defineEmits<{ close: [] }>(), box = ref<HTMLDialogElement>();
const food = (kind: number, ripe = 1) => (g: CanvasRenderingContext2D) => { g.scale(2, 2); drawFood(g, kind, 0, kind === 1 ? 0 : 1, ripe); };
const body = (o: Partial<Look>, bite = false) => (g: CanvasRenderingContext2D) => drawCritter(g, { hue: 0.08, size: 0.5, diet: 0, aqua: 0, pattern: 0, ...o }, 11, 0.6, bite);
const sign = (kind: number) => (g: CanvasRenderingContext2D) => { g.translate(0, 16); drawSign(g, kind, 12, 0); };
type Sign = [string, string, (g: CanvasRenderingContext2D) => void, string];
/** Na primeira visita a ajuda abre antes de se saber que regras tem a ilha: os sinais delas juntam-se quando ela o diz. */
const SIGNS = computed<Sign[]>(() => [
  ['Banana verde', 'Alimenta pouco.', food(1, 0.2), '#86bb58'], ['Banana madura', 'A melhor refeição da ilha.', food(1, 1), '#86bb58'], ['Banana passada', 'Ainda serve, e pode dar uma bananeira.', food(1, 1.9), '#86bb58'],
  ['Alga', 'Rende mais a quem sabe nadar.', food(2), '#5cb8cf'], ['Carne', 'O que resta de um bicho que morreu.', food(3), '#86bb58'],
  ['Com patas', 'Vive em terra.', body({}), '#86bb58'], ['Com cauda em leque', 'Bom nadador.', body({ aqua: 0.9, hue: 0.5 }), '#5cb8cf'], ['Com focinho pontiagudo', 'Gosta de carne. De boca aberta, está a morder.', body({ diet: 0.8, hue: 0.98 }, true), '#86bb58'],
  ...(state.hello?.encounters ? [['Desvia-se', 'O outro tem uma cor que já o mordeu.', sign(1), '#86bb58'], ['Desvia-se', 'Dessa cor ainda não tem má opinião.', sign(2), '#86bb58'], ['Vira-se para ele', 'É uma cor que mal conhece.', sign(3), '#86bb58'], ['Vira-se para ele', 'É uma cor que já conhece.', sign(4), '#86bb58']] as Sign[] : []),
  ...(state.hello?.courtship ? [['Agradaram-se', 'Acabaram de ter uma cria juntos.', sign(5), '#86bb58'], ['Recusou-o', 'Não quis ter crias com o outro.', sign(6), '#86bb58']] as Sign[] : []),
  ...(state.hello?.company ? [['Mordido por vários', 'Uma marca por cada um dos que o mordem.', (g) => { g.scale(0.75, 0.75); body({ hue: 0.3 })(g); drawHunt(g, { r: 12, n: 3 }, 1.2, 1, [2.6, 0.2]); }, '#86bb58']] as Sign[] : []),
  ...(state.hello?.deep ? [['Cardume', 'Riscos claros à superfície, escuros em baixo.', (g) => { g.scale(0.5, 0.5); drawShoal(g, { id: 3, x: 0, y: 0, top: 1, low: 1 }, 1, 1); g.globalAlpha = 1; }, '#1576a6'], ['Com barbatanas', 'Mergulha. Quanto maiores, mais tempo.', body({ aqua: 0.9, hue: 0.62, dive: 0.7 }), '#1576a6']] as Sign[] : []),
]);
const paint = (el: unknown, i: number) => { const c = el as HTMLCanvasElement | null; if (!c || c.width === 112) return; c.width = 112; c.height = 88; const g = c.getContext('2d')!, s = SIGNS.value[i]!; g.scale(2, 2); g.fillStyle = s[3]; g.fillRect(0, 0, 56, 44); g.translate(28, 22); s[2](g); };
onMounted(() => box.value!.showModal());
</script>
<template>
  <dialog ref="box" class="help" aria-labelledby="ajuda" @close="emit('close')" @click.self="box!.close()">
    <h2 id="ajuda">Como ler a ilha</h2>
    <p>Cada bicho decide sozinho, com um cérebro que herdou. Ninguém os ensina: quem come vive, quem vive tem crias, e as crias saem parecidas com quem as gerou.</p>
    <ul><li v-for="(s, i) in SIGNS" :key="i"><canvas :ref="(el) => paint(el, i)" aria-hidden="true" /><span><b>{{ s[0] }}</b>{{ s[1] }}</span></li></ul>
    <p>De noite veem menos, e alguns brilham. Um bicho desbotado tem fome. Um ano dura {{ (14400 / 30 / 4 / 60).toFixed(0) }} minutos a 4×.</p>
    <p>Se largares uma doença, ela só ataca quem tem cor e modo de vida parecidos com o primeiro doente. O mapa mostra a vermelho quem a tem.</p>
    <p><b>Para começar:</b> abre Bicho, escolhe um dos notáveis, segue-o e dá-lhe um nome. Passa a entrar na crónica.</p>
    <p v-if="state.hello?.flora">Nesta ilha as bananeiras também têm ADN. Os cachos mostram o tamanho dos frutos e um contorno escuro é casca grossa. Uma copa pequena quer dizer raiz funda. Folhas da mesma cor costumam ser parentes.</p>
    <p v-if="state.hello?.breath">Nesta ilha correr cansa. Uns arrancam muito depressa e ficam logo sem fôlego, outros são mais lentos e aguentam. De perto, duas baforadas à frente do focinho mostram quem já perdeu um quarto da velocidade por falta de fôlego.</p>
    <p v-if="state.hello?.wings">Nesta ilha parte da fruta fica um dia presa na copa, verde, e só depois cai. São as bananas pequenas com contorno por cima das folhas. Os corpos grandes chegam às mais baixas, até meio da copa. Quem tem asas pequenas salta e chega um pouco mais acima, quem as tem grandes voa e chega a todas. No mapa, quem está no ar abre as asas e tem a sombra afastada do corpo. As asas gastam energia, e os corpos maiores nunca levantam voo.</p>
    <p v-if="state.hello?.taste">Nesta ilha a fruta engana. As bananas são amarelas ou vermelhas, conforme a árvore: uma das cores alimenta e a outra faz perder energia. De tempos a tempos trocam. Os bichos não distinguem as cores à nascença, e só aprende com o que come quem tem o gene para isso. O que aprende não passa para as crias.</p>
    <p v-if="state.hello?.armour">Nesta ilha as crias podem nascer com carapaça ou com dentes. A carapaça são as placas nas costas: tira força às dentadas, mas pesa e abranda. Os dentes são os bicos claros à frente do focinho: desfazem carapaças, mas mastigam mal a fruta. Quanto maiores no desenho, maior o gene.</p>
    <p v-if="state.hello?.attacks">Nesta ilha há três maneiras de morder. Quem agarra tem garras e dá-se bem com presas mais pequenas. Quem aperta tem a cauda em laço, prende a presa e faz mais mal quanto mais tempo a segura. Quem tem veneno mostra duas gotas roxas no focinho: não mata logo, mas o tamanho da presa não conta. Uma borda castanha é pele grossa e defende de quem agarra, os brilhos nas costas são um corpo escorregadio e defendem de quem aperta, e a coleira roxa é o antídoto. O que um bicho põe numa coisa falta-lhe para as outras.</p>
    <p v-if="state.hello?.minds">Nesta ilha os cérebros crescem. Os primeiros bichos têm quatro neurónios. De longe a longe uma cria nasce com a cópia de um, ou com um a menos, e cabem até 24. Cada neurónio gasta energia, sirva ou não para alguma coisa.</p>
    <p v-if="state.hello?.insects">Nesta ilha há enxames, as nuvens de pontos. Uns vivem das flores e fazem as bananeiras dar mais fruta, outros comem o que apodrece. Um bicho pode comer deles, mas os que têm ferrão picam, e a picada tira o mesmo a um corpo pequeno e a um grande. Cada bicho vai aprendendo de que cores se deve fiar. De perto veem-se os ferrões, uma gota de mel em quem o guarda e riscos vermelhos em quem acabou de ser picado.</p>
    <p v-if="state.hello?.rivers">Nesta ilha há rios e lagos, e todos têm sede. Só se bebe à beira de água doce, e a do mar não serve, mas quem nada bem gasta lá menos. Gasta mais água quem corre, e no verão todos gastam mais. Alguns rios secam no verão ou numa seca, e no mapa fica o leito tracejado. Os lagos nunca secam.</p>
    <p v-if="state.hello?.encounters">Nesta ilha cada bicho nota se o vizinho vem ou vai, se anda a morder e se tem uma cor nova, e lembra-se das cores de quem o mordeu. Só distingue seis cores, e não espécies: quem tiver a cor de um caçador pode passar por ele. O que faz com isso é com o cérebro. Quando um muda de caminho por causa de outro de outra espécie, aparece um balão por cima dele e um tracejado até ao outro. Mostram-se só alguns, e nenhum acima de 4×. O que um bicho aprendeu morre com ele.</p>
    <p v-if="state.hello?.geography">Nesta ilha a terra muda. Uma vez por estação os rios levam areia e largam-na mais abaixo, as ondas gastam a costa e o fundo empurra o chão devagar para cima. Por isso os rios mudam de sítio, uns lagos enchem-se de areia e outros nascem. Onde a água deixou de passar fica uma fita de areia, ou uma mancha de lama onde havia um lago, que se apaga em dez anos. As bananeiras que ficam debaixo de água morrem. O botão Mapa antigo mostra a terra no dia em que a ilha nasceu.</p>
    <p v-if="state.hello?.courtship">Nesta ilha cada bicho pode escolher com quem tem crias. Nasce com uma cor preferida e com mais ou menos exigência, e as crias herdam as duas. Os dois têm de se agradar, e não podem ser diferentes de mais por dentro: a espécie não conta. Quem não encontra ninguém que lhe agrade espera, no máximo cinco horas, e depois tem a cria sozinho. Um coração por cima de um bicho mostra que acabou de ter uma cria com outro, e um coração riscado que recusou alguém. O tracejado vai até ao outro, enquanto está perto. Mostram-se só alguns, e nenhum acima de 4×.</p>
    <p v-if="state.hello?.grass">Nesta ilha há erva, e em troca as bananeiras dão menos fruta. Alimenta pouco. Quanto maior é um corpo, mais tempo a tem na barriga e mais tira dela: um grande pode viver só de pastar, um pequeno morre de fome num prado cheio. Pasta quem anda devagar de boca fechada, e no mapa veem-se-lhe as folhas na boca. Onde comeram muito a erva fica rala e vê-se a terra. Volta a crescer sozinha, depressa no verão e devagar no inverno.</p>
    <p v-if="state.hello?.company">Nesta ilha cada bicho nota quando alguém da sua cor, à vista, anda a morder outro: sente se está perto e para que lado. Quem mordeu um bicho nos seus últimos dois segundos tem cinco segundos para comer a carne antes dos outros, e depois é de quem a apanhar. Não há bandos nem chefes, e ninguém ganha nada só por serem dois. Quando vários mordem a mesma presa, e ela já perdeu metade da saúde, aparece um círculo tracejado à sua volta, com uma marca por cada um. Mostram-se só alguns, e nenhum acima de 4×.</p>
    <p v-if="state.hello?.deep">Nesta ilha há comida no mar fundo: cardumes que a corrente leva devagar, e que voltam a crescer onde os comeram. São poucos, e é preciso dar com eles. Quem nada bem apanha os que andam à superfície. Os de baixo são só para quem mergulha: leva algum ar consigo, e quando se acaba tem de vir à tona. No mapa, quem está em baixo vê-se mais pequeno e mais escuro, e deixa umas bolhas quando sobe. Em baixo só lhe morde quem também mergulhou. Um corpo feito para mergulhar gasta um pouco mais e anda pior em terra.</p>
    <p v-if="state.hello?.tipos">A mancha por baixo da copa é o clima de que a árvore gosta: azul para o frio, vermelho para o calor, nenhuma para o meio-termo. A flor na borda é a época em que dá mais fruta e lê-se como um relógio: em cima começa a primavera, à direita o verão, em baixo o outono e à esquerda o inverno. Nessa altura os cachos ficam maiores.</p>
    <p v-if="state.hello?.tide">Nesta ilha o mar sobe e desce, devagar: uma volta inteira demora {{ state.hello.tide.period }} anos. As bananeiras que ficam debaixo de água morrem.</p>
    <p>O botão Rio mostra a história toda num desenho: cada espécie é uma corrente, e a largura diz quantos eram.</p>
    <p>O botão Museu guarda os fósseis das espécies que já se extinguiram, as mais antigas em baixo.</p>
    <p>O botão Documentário deixa a câmara escolher sozinha o que vale a pena ver.</p>
    <p><b>Teclas:</b> espaço pausa, Esc deixa de seguir.</p>
    <button class="solid" @click="box!.close()">Percebi</button>
  </dialog>
</template>
