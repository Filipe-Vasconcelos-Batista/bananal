import { reactive, shallowRef } from 'vue';
import type { Attacks } from './attacks';
import type { Eyes } from './eyes';
import type { Growth } from './growth';
import { readGlances, type Glance, type Memory, type Suitor } from './glances';
import { readBrood, type Pair } from './brood';
import { readFights, type Fight } from './fights';
import { readHunts, type Hunt } from './hunts';
import { readHoles, type Digger, type Hole } from './burrows';
import type { Ticks } from './cleaning';
import { readMounds, type Keeper, type Mound } from './larder';
import type { Stuff } from './quality';
import type { Paunch } from './stomach';
import type { Ruff } from './display';
import type { Palate } from './flavours';
import { readHeat, type Feverish, type Heat } from './warmth';
import { amend, renew } from './land';
import type { Footing } from './dung';
import type { Din } from './noise';
import type { Voice } from './shout';
import { readShapes, type Frame as Figured, type Shape } from './shape';
import type { Dose } from './poison';
import type { Paced } from './pace';
import type { Molars } from './mills';
import type { Breather } from './seaair';
import { readDams, type Builder, type Dam } from './dams';
import type { Tuned } from './tuning';
import type { Raised } from './raising';
import type { Lasts } from './lasting';
import type { Fond } from './fondness';
import { radiusOf, type Huge } from './giants';
import type { Kin as Kinfolk } from './kinfolk';
import type { Sieving } from './sieve';
import type { Anchored } from './anchor';
import type { Giving } from './share';
import { readLodged, type Lodged, type Lodging } from './lodgers';
import { amendBrush, readBrush, type Cover } from './brush';
import { readFire } from './fire';
import { amendLawn, amendTufts, lawn, readLawn, readTufts } from './lawn';
import type { Walker } from './ashore';
import { readMarks, type Nose, type Smells } from './marks';
import { readShoals, type Diver, type Seabird, type Shoal } from './shoals';
import type { Browser } from './leaves';
import { readSwarms, type Swarm } from './swarms';
import type { Kin } from './pollen';
import { readLines, type Spring } from './springs';
import type { Fire } from './volcano';
import type { Vents } from './craters';
import type { Edge, Tremor } from './quakes';
import type { Floater } from './whales';
import { spin } from './round';

export interface Hello { ilha: string; /** se o mundo dá a volta: quem sai pelo leste entra pelo oeste */ round?: boolean; /** se a terra treme, as bordas das placas, onde as há, e o último terramoto */ quakes?: boolean; seams?: Edge[] | null; tremor?: Tremor | null; /** se nascem e morrem vulcões */ craters?: Vents | null; /** se há mato, e como está: um algarismo por casa */ brush?: boolean; /** se comer gasta o chão e o estrume lhe devolve o que perdeu */ dung?: boolean; mato?: string | null; /** se as árvores a que roem as folhas podem largar cheiro */ outcry?: boolean; /** se a forma do corpo se herda */ shape?: boolean; /** se todos decidem ao mesmo tempo, e só depois agem */ atOnce?: boolean; /** se a fruta pode ser venenosa */ poison?: boolean; /** se a fruta tem sabores e os bichos paladares */ flavours?: boolean; /** se as árvores disputam a luz, e a fruta gela */ light?: boolean; /** se o corpo se faz do que se come */ flesh?: boolean; /** se nem toda a comida serve para fazer crias */ quality?: boolean; /** se o que se come tem de caber na barriga, e demora a digerir */ stomach?: boolean; /** se cada corpo tem a sua temperatura, e se morre de frio e de calor */ warmth?: boolean; /** se o cheiro da comida diz de onde vem, e as árvores têm perfume */ perfume?: boolean; /** se quem voa pesca no mar, e o vento o leva */ seabirds?: boolean; /** se se nasce pequeno e se cresce com o que se come */ childhood?: boolean; /** se se pode nascer por acabar e ficar com as crias */ raising?: boolean; /** se quanto se vive se herda */ lasting?: boolean; /** se se pode gostar das crias */ fondness?: boolean; /** se não há um tamanho máximo */ giants?: boolean; /** se se pode aprender com a família */ kinfolk?: boolean; /** se uma boca pode coar o plâncton */ sieve?: boolean; /** se se pode repartir */ sharing?: boolean; /** se se pode ficar preso ao fundo */ anchors?: boolean; /** se as conchas fazem pedra, e se essa pedra sobe */ reef?: boolean; atolls?: boolean; /** se os troncos das árvores afogadas ficam no fundo */ trunks?: boolean; /** se se lembra de quem deu */ repaying?: boolean; /** se se pode dormir fundo */ torpor?: boolean; /** se se repara em quem dá e em quem leva */ fame?: boolean; /** se uns se atiram a quem morde os outros */ defending?: boolean; /** se se pode vigiar o que se deixou no chão */ ward?: boolean; /** se quem gerou sente os seus e lhes aquece os ovos */ tending?: boolean; /** se o corpo pode mudar de meio ao crescer */ moult?: boolean; /** se se pode andar debaixo do chão */ tunnels?: boolean; /** se o fungo passa de árvore em árvore */ blight?: boolean; /** se o pai também conta */ pair?: boolean; /** se cada um cava à sua medida */ wide?: boolean; /** se uma cria leva tempo a formar-se, e se pode haver ovos */ nursery?: boolean; eggs?: boolean; /** se um enxame pode viver do estrume */ beetles?: boolean; /** se um enxame pode fiar */ webs?: boolean; /** se quem raspa a rocha raspa quem lá está */ rasp?: boolean; /** se uma boca que coa engole quem lá cabe */ gulp?: boolean; /** se as feridas cheiram a carne */ gore?: boolean; /** se o gás dos vulcões segura o calor */ gas?: boolean; /** se ninguém nasce já crescido */ small?: boolean; /** se com fome não se cresce */ thrives?: boolean; /** se as crias aprendem com quem as gerou */ parents?: boolean; /** se quem está feito para o mar bebe dele */ salty?: boolean; /** casas por unidade nas posições dos fotogramas */ grain?: number; w: number; h: number; tw: number; th: number; tile: number; speeds: number[]; genes: string[]; /** se cuidar das crias tem efeito nesta ilha */ care: boolean; /** se correr cansa */ breath: boolean; /** se há asas, e fruta presa na copa */ wings?: boolean; /** se há fruta de duas cores e uma faz mal */ taste?: boolean; /** se há carapaças, e dentes para elas */ armour?: boolean; /** se há várias maneiras de morder e de resistir */ attacks?: boolean; /** se o cérebro cresce e encolhe */ minds?: boolean; /** se há enxames */ insects?: boolean; /** se há rios, e sede */ rivers?: boolean; /** se os bichos se lembram das cores de quem os mordeu */ encounters?: boolean; /** se há erva, e como está: uma letra por casa */ grass?: boolean; prado?: string | null; /** se a terra muda, e como era quando a ilha nasceu */ geography?: boolean; born?: { elevation: string; fertility: string; rios: number[] } | null; /** o vulcão, onde há um (o de agora está em `live`) */ volcano?: Fire | null; /** se os bichos escolhem com quem têm crias */ courtship?: boolean; /** se notam quando alguém da sua cor anda a morder, e quem ajuda a matar come primeiro */ company?: boolean; /** se há olhos de noite, e quem brilha se vê de longe */ nights?: boolean; /** se há cardumes no mar fundo */ deep?: boolean; /** se a água segura o peso dos grandes */ buoy?: boolean; /** os genes do corpo com que todos começam, nas ilhas em que é sempre o mesmo */ origin?: number[] | null; /** se a vida começou no mar, com algas no baixio e patas por inventar */ brine?: boolean; /** se esse antepassado nasceu sem cérebro */ bare?: boolean; /** as fontes de onde vem a vida, onde não vem de toda a costa */ springs?: Spring[]; /** se a terra começou nua, sem árvores nem erva */ naked?: boolean; /** se as árvores descendem todas de uma planta rasteira e sem fruta */ pioneer?: boolean; /** se há quem se confunda com o chão, e quem se mostre maior do que é */ guise?: boolean; /** se há jubas, e quem as eriça parece maior do que é */ display?: boolean; /** se se pode morder de dentro de uma toca */ ambush?: boolean; /** se quem se mexe se ouve */ noise?: boolean; /** se podem gritar */ shout?: boolean; /** se o mato arde */ fire?: boolean; /** se há árvores que guardam fruta */ feast?: boolean; /** se a fruta verde pode ser dura */ unripe?: boolean; /** se uma semente pega conforme a luz do sítio */ clearings?: boolean; /** se há árvores que pegam no mar baixo */ mangroves?: boolean; /** se há árvores que dão néctar fora das flores */ guards?: boolean; /** se uma semente pode ter genes de duas árvores */ pollen?: boolean; /** se uma árvore feita morre à sombra */ gloom?: boolean; /** se o frio chega às folhas, e há árvores que as largam */ winter?: boolean; /** se há árvores que fecham sementes em pinhas, que só o fogo abre */ cones?: boolean; /** se a erva tem um gene, a rijeza, e como está: um algarismo por casa */ tussock?: boolean; rijeza?: string | null; /** se as árvores nascem pequenas e crescem */ saplings?: boolean; /** se há o parasita com duas casas */ lodgers?: boolean; /** se o ritmo do corpo se herda */ paced?: boolean; /** se pode haver mós, dentes para a erva rija */ mills?: boolean; /** se pode haver represas */ dams?: boolean; /** se a água tem ar, e pode ficar sem ele */ seaAir?: boolean; /** se as ligações do cérebro podem ficar por fechar */ tuning?: boolean; /** se há marés todos os dias, e se nascem serras e o mar muda com os séculos */ ebb?: boolean; /** se uma lua faz umas marés maiores do que outras, e deixam poças */ moon?: boolean; /** se os cardumes comem, passam fome e herdam */ fish?: boolean; /** se as algas precisam dos sais da água */ salts?: boolean; /** se o gelo mata a erva e as algas, e elas herdam */ frost?: boolean; crust?: boolean; /** se faz mais frio em cima das serras */ peaks?: boolean; /** se é preciso dormir */ sleep?: boolean; /** se as sementes viajam na barriga */ seeds?: boolean; /** se há vento, que leva sementes e cheiros */ wind?: boolean; /** se se comem as folhas das árvores, que têm altura, e há pescoços */ leaves?: boolean; /** se há raízes, e tocas de quem escava */ burrows?: boolean; /** se cada um deixa o seu cheiro na terra */ marks?: boolean; /** se há carraças, e quem as come */ cleaning?: boolean; /** se se pode enterrar fruta para depois */ larder?: boolean; /** se tem sítios frios e sítios quentes: o oeste e o leste, ou, com equador, as pontas e o meio */ climate: boolean; /** nos mundos com equador, a que distância do meio já faz o máximo do frio */ equator?: number | null; /** anos que o clima demora a aquecer, arrefecer e voltar, se o faz */ eras?: number | null; /** se chove muito a norte e pouco a sul ou, com equador, muito no meio e nas pontas e pouco entre eles */ rain?: boolean; /** as ilhas de um mundo grande, vazio nas outras */ isles?: { x: number; y: number; name: string }[]; /** se as bananeiras têm ADN */ flora: boolean; /** se também têm clima e época */ tipos: boolean; /** nível do mar, se sobe e desce, e o que é preciso para saber o de outros tempos */ sea: number | null; tide: { top: number; period: number; /** nível a partir do qual a terra está partida em duas, se alguma vez está */ split: number | null } | null; inputs: string[]; outputs: string[]; elevation: string; fertility: string }
export interface Look { /** a parte do comprimento de adulto que já tem, onde se cresce */ stage?: number; /** a forma do corpo, onde se herda: os cinco genes, ou o número que os diz */ shape?: Shape | number; /** se está a dormir */ asleep?: boolean; /** quanto coa a água */ sift?: number; hue: number; size: number; diet: number; aqua: number; pattern: number; /** gene das asas, nas ilhas que as têm */ wings?: number; /** genes da carapaça e dos dentes, nas ilhas que os têm */ shell?: number; teeth?: number; /** gene do mergulho, nas ilhas com fundo do mar */ dive?: number; /** gene de escavar, nas ilhas com tocas */ dig?: number; /** genes de apertar, do veneno, da pele, de escorregar e do antídoto, nas ilhas com vários ataques */ kit?: number[]; /** gene dos olhos de noite, nas ilhas que os têm */ night?: number; /** gene do pescoço, onde se comem as folhas */ neck?: number; /** gene das patas, onde a vida começou no mar: sem ele, tem as de sempre */ legs?: number; /** gene da juba, e quanto a tem eriçada, de 0 a 1 */ mane?: number; shown?: number }
export interface LiveSpecies extends Look { id: number; name: string; count: number }
export interface Status { tick: number; date: string; season: number; light: number; weather: string; speed: number; pop: number; gen: number; born: number; trees: number; tps: number; /** nível do mar, nas ilhas em que se mexe */ sea?: number; /** para onde sopra o vento e com que força, onde o há */ wind?: [angle: number, force: number]; species: LiveSpecies[]; speciesTotal: number }
export interface Entry { id: number; tick: number; date: string; type: string; title: string; text: string; weight: number; ref: number | null }
export interface Bicho {
  id: number; name: string; baptised: boolean; species: string; speciesId: number; parent: number; parentAlive: boolean; gen: number; age: number; life: number;
  energy: number; health: number; kids: number; kills: number; eaten: number; genes: number[]; inputs: number[]; hidden: number[]; outputs: number[]; weights: number[]; range: number; fov: number; sight: number; r: number; vmax: number;
  /** Se está agora a dar comida a uma cria, ou a recebê-la de quem a gerou. */
  feeding: boolean; fed: boolean;
  /** Fôlego que lhe resta, velocidade com ele cheio e vazio, e instantes que dura; nada nas ilhas em que correr não cansa. */
  breath: { left: number; fast: number; slow: number; lasts: number } | null;
  /** O nome da fonte de que descende, vazio se veio de fora; nada nas ilhas sem fontes. */
  well?: string | null;
  /** As patas e o que faz com elas; nada nas ilhas em que a vida não começou no mar. */
  sea?: Walker | null;
  /** Impulso das asas (1 chega para voar) e se está no ar; nada nas ilhas sem asas. */
  flight?: { lift: number; /** altura da copa a que chega, de 0 a 1 */ reach: number; aloft: boolean } | null;
  /** O que aprendeu de cada cor de fruta, de −1 a 1, e a cor que agora é boa; nada nas ilhas em que toda a fruta é boa. */
  taste: { likes: number[]; good: number } | null;
  /** Carapaça e dentes: parte da dentada que passa, de quem não tem dentes e de quem os tem no máximo; parte da velocidade e da fruta que lhe restam; e o que somam ao gasto. Nada nas outras ilhas. */
  armour?: { shell: number; teeth: number; lets: [number, number]; pace: number; chews: number; upkeep: number } | null;
  /** Água que lhe resta, quantas reservas normais leva, e se está à beira de água doce. Nada nas ilhas sem rios. */
  water?: { left: number; flask: number; drinking: boolean } | null;
  /** Como morde e a que resiste; nada nas ilhas em que só há uma dentada. */
  attacks?: Attacks | null;
  /** Parte do que comeu que veio da erva, se está a pastar, quantas vezes o que gasta tira de um prado cheio, e a erva que tem debaixo das patas. Nada nas ilhas sem ela. */
  grass?: { share: number | null; eating: boolean; worth: number; here: number; /** quanto é rija a erva daqui, de 0 a 1 */ rija?: number } | null;
  /** O genoma já escrito para o passaporte, nas ilhas em que o cérebro cresce ou tem sentidos a mais. */
  code?: string | null;
  /** O que aprendeu de cada família de cores dos enxames, de −1 a 1; nada nas ilhas sem insetos. */
  insects?: { hunch: number[] } | null;
  /** O que aprendeu de cada família de cores dos outros bichos; nada nas ilhas sem encontros. */
  encounters?: Memory | null; /** onde há disfarces: a que parte da distância se vê, e quanto se mostra, de 0 a 1 */ guise?: { seen: number; shown: number } | null; /** onde há jubas */ display?: Ruff | null; /** onde a fruta tem sabores */ flavour?: Palate | null; /** onde há mato */ brush?: Cover | null; /** onde há estrume */ dung?: Footing | null; /** onde quem se mexe se ouve */ noise?: Din | null; /** onde a fruta pode ser venenosa */ poison?: Dose | null; /** onde se grita */ shout?: Voice | null; /** onde há o parasita com duas casas */ lodging?: Lodging | null; /** onde o ritmo do corpo se herda */ pace?: Paced | null; /** onde pode haver mós */ mills?: Molars | null; /** onde pode haver represas */ dams?: Builder | null; /** onde a água tem ar */ air?: Breather | null; /** onde as ligações do cérebro podem ficar por fechar */ tuning?: Tuned | null; /** onde a forma do corpo se herda */ shape?: Figured | null; /** onde se dorme: o cansaço, de 0 a 1 */ sleep?: { tired: number; asleep: boolean; /** onde se pode dormir fundo: o gene, e a que ritmo vai o corpo */ torpor?: number; pulse?: number } | null;
  /** onde uma cria leva tempo a formar-se: quanto já está feita, e onde há ovos os dois genes e quantos dele estão por abrir */ nursery?: { ready: number | null; egg?: number; wait?: number; laid?: number } | null; /** onde o corpo pode mudar de meio ao crescer: o gene, quanto da mudança está feita e quanto nada agora */ moult?: { gene: number; done: number; aqua: number } | null;
  /** A cor de que gosta e quanto escolhe; nada nas ilhas em que ninguém escolhe. */
  courtship?: Suitor | null;
  /** Quantas das suas presas teve ajuda para matar; nada nas ilhas em que cada um caça por si. */
  company?: { shared: number } | null;
  /** A que horas vê e a que horas vive; nada nas ilhas em que todos os olhos são de dia. */
  night?: Eyes | null;
  /** Quanto mergulha, o ar que lhe resta e o que comeu no fundo; nada nas ilhas em que lá não há nada. */
  depths?: Diver | null;
  /** Se voa, que parte do que comeu apanhou no mar a voar, e se anda a pescar; nada nas ilhas em que quem voa não pesca. */
  seabird?: Seabird | null;
  /** O que um corpo grande gasta em terra e na água, onde a água segura o peso; nada nos outros. */
  buoy?: Floater | null;
  /** Onde se cresce: quanto do comprimento de adulto já tem, e quanto já recebeu do que precisa, de 0 a 1. */
  childhood?: Growth | null;
  /** onde se pode nascer por acabar */ raising?: Raised | null; /** onde quanto se vive se herda */ lasting?: Lasts | null; /** onde se pode gostar das crias */ fondness?: Fond | null; /** onde pode haver gigantes */ giants?: Huge | null; /** onde se pode aprender com a família */ kinfolk?: Kinfolk | null; /** onde se pode coar a água */ sieve?: Sieving | null; /** onde se pode repartir */ sharing?: Giving | null; /** onde se pode ficar preso ao fundo */ anchor?: Anchored | null;
  /** Quantas sementes leva na barriga, onde elas lá viajam. */
  seeds?: number | null;
  /** Quanto cheira, de 0 a 1, a fruta e a carne que o vento lhe traz. */
  /** onde as árvores roídas cheiram: quanto lhe chega desse cheiro */ torn?: number | null;
  nose?: { fruit: number; meat: number; /** onde o cheiro diz de onde vem: se o da comida que lhe serve sobe ou desce, de −1 a 1 */ rising?: number } | null;
  /** Até onde chega e quanto come das árvores; nada nas ilhas em que não se comem as folhas. */
  leaves?: Browser | null;
  /** Quanto escava, se está numa toca e se lá cabe; nada nas ilhas sem tocas. */
  burrow?: Digger | null;
  /** A que cheira o chão onde está; nada nas ilhas em que não se cheira. */
  scent?: Nose | null;
  /** Carraças que leva, e as que come; nada nas ilhas em que não as há. */
  cleaning?: Ticks | null;
  /** Os frutos que tem enterrados; nada nas ilhas em que ninguém guarda comida. */
  larder?: Keeper | null;
  /** A matéria que tem para fazer crias; nada nas ilhas em que basta a energia. */
  stuff?: Stuff | null;
  /** O que tem na barriga; nada nas ilhas em que se come sem limite. */
  belly?: Paunch | null;
  /** A temperatura do corpo e a de fora; nada nas ilhas em que não se sente o frio nem o calor. */
  warmth?: Feverish | null;
  /** O nome da ilha do vulcão, se nasceu lá. */
  native?: string | null;
  /** Parasita que tem agora, e aquele de que se defende. */
  ill: { colour: string; left: number } | null; immune: { colour: string; left: number } | null;
}
export interface SpeciesRow { id: number; parent: number; name: string; born: number; recognised: number; died: number | null; peak: number; count: number; look: Look }
export interface Stat { tick: number; pop: number; species: number; carn: number; swim: number; food: number; trees: number; gen: number; skill: number | null; /** gene da mutação, em média */ muta: number | null; polpa: number | null; casca: number | null; raiz: number | null; /** o perfume das bananeiras, em média, em centésimos */ perfume: number | null; /** em cada cem, os bichos de cada fonte, as casas de mar baixo com algas e as de terra com verde; vazias nas outras ilhas */ linha1: number | null; linha2: number | null; linha3: number | null; linha4: number | null; linha5: number | null; linha6: number | null; linha7: number | null; linha8: number | null; linha9: number | null; algas: number | null; verde: number | null; /** neurónios por bicho, em média; vazio onde o cérebro não cresce */ neuronios: number | null;
  /** nas ilhas com clima ou com mar; vazias se não os têm, ou se faltavam bichos ou árvores para medir */ lados: number | null; pedacos: number | null; tamOeste: number | null; tamLeste: number | null; climaOeste: number | null; /** só na página: o que a era soma ao calor, de 0 a 100 */ calor: number | null; climaLeste: number | null;
  /** no último ano completo: a idade, em horas, antes da qual morre metade, e em cada 100 mortos os que viveram uma estação e os que morreram de fome */ vida: number | null; estacao: number | null; fome: number | null;
  /** enxames que vivem das flores e dos restos, e o ferrão e o mel médios; vazios sem insetos */ flores: number | null; restos: number | null; ferrao: number | null; mel: number | null; /** o jeito deles para o estrume e para fiar, em média */ estrume: number | null; teias: number | null;
  /** percentagem das mortes por dentada que coube a cada ataque no último ano completo; vazias onde só há um */ agarrar: number | null; apertar: number | null; veneno: number | null; /** percentagem das mortes por dentada com pelo menos dois a morder, no último ano completo; vazia nas outras ilhas */ juntos: number | null; /** maneiras de viver com gente que chegue */ modos: number | null; /** lugares do mapa das vidas com gente que chegue, contados uma vez por ano */ lugares: number | null;
  /** percentagem da energia do último ano completo que veio da erva, e do prado que está de pé; vazias onde não a há */ pasto: number | null; erva: number | null;
  /** percentagem do que se comeu no último ano completo que foi comido de noite, e média do gene; vazias onde não há olhos de noite */ noite: number | null; olhos: number | null; /** percentagem da energia do último ano completo que veio do mar fundo; vazia nas outras ilhas */ fundo: number | null;
  /** altura média das árvores e pescoço médio dos bichos, em centésimos; vazios onde não se comem as folhas */ altura: number | null; pescoco: number | null; /** altura e densidade da copa médias das árvores, em centésimos, e percentagem da luz apanhada que acaba em fruta; vazias onde não a disputam */ tronco: number | null; densa: number | null; emFruta: number | null; /** em cada cem bichos, os que dormiram numa toca num dia do último ano completo; vazia nas outras ilhas */ tocas: number | null; /** percentagem da terra que cheira sobretudo a uma só cor; vazia nas outras ilhas */ territorios: number | null; /** quantos estão na ilha que o vulcão fez, e quantos deles lá nasceram; vazias nas outras ilhas */ novos: number | null; nativos: number | null; /** em cada cem partes do que se limpou no último ano completo, as que foram entre cores diferentes, e em cada cem do que se comeu, as que foram carraças; vazias nas outras ilhas */ entreCores: number | null; limpeza: number | null; /** frutos enterrados no último ano completo, e em cada cem dos desenterrados os que outro comeu; vazios nas outras ilhas */ guardados: number | null; roubados: number | null }
export interface Critter { /** com que força grita, de 0 a 1, onde se grita */ voice?: number; /** a forma do corpo num número, onde se herda; chega à parte */ shape?: number; id: number; x: number; y: number; a: number; r: number; hue: number; pattern: number; diet: number; aqua: number; energy: number; biting: boolean; hurt: boolean; named: boolean; /** 1 se tem um parasita */ ill: number; glow: number; species: number; care: number; /** gene do fôlego, e o que lhe resta */ breath: number; wind: number; /** gene das asas, e se está no ar */ wings?: number; aloft?: boolean; /** gene de aprender */ learn: number; /** genes da carapaça e dos dentes */ shell?: number; teeth?: number; /** gene do mergulho, e se está em baixo */ dive?: number; under?: boolean; /** gene de escavar, e se está numa toca */ dig?: number; denned?: boolean; /** genes dos ataques e das resistências, como em Look */ kit?: number[]; /** gene dos olhos de noite */ night?: number; /** onde se nasce pequeno, a parte do comprimento de adulto que já tem */ stage?: number; /** gene do pescoço */ neck?: number; /** gene das patas, só onde a vida começou no mar */ legs?: number; /** gene da juba, só onde as há */ mane?: number; /** carraças que leva, e se está a limpar alguém */ mites?: number; picking?: boolean; /** gene de guardar comida */ hoard?: number; /** o cansaço, e se está a dormir */ tired?: number; asleep?: boolean; /** gene da barriga */ gut?: number; /** temperatura do corpo, com o ameno a meio, e gene do pelo; chegam à parte */ warm?: number; fur?: number }
export interface Frame { at: number; tick: number; critters: Map<number, Critter>; /** quatro números por alimento: x, y, tipo e maturação de 0 a 2, ou, se está presa na copa, a altura com sinal menos */ food: Float32Array; nf: number; /** com flora, polpa de cada banana: 1 a 63, ou 0 se não for banana */ pulp?: Uint8Array; /** 1 se a banana é vermelha */ red?: Uint8Array }

export interface Duel { a: { id: number; name: string }; b: { id: number; name: string }; rounds: { n: [number, number]; done: number }[]; over: boolean; failed: boolean }
export const state = reactive({
  duel: null as Duel | null,
  online: false, hello: null as Hello | null, status: null as Status | null, entries: [] as Entry[], followId: 0, lost: false, notice: '', /** o leitor recuou na crónica */ paged: false, /** já leu até ao princípio */ done: false,
});
export const bicho = shallowRef<Bicho | null>(null);
/** Os fotogramas chegam 12 vezes por segundo; ficam fora da reatividade do Vue de propósito. */
export const live = { /** as casas do mar com troncos de árvores afogadas */ trunks: [] as number[], /** as casas do mar com rochas no fundo */ rocks: [] as number[], /** as dessas que são de conchas */ reef: [] as number[], /** os vulcões que nascem e morrem, e as cinzas que taparam o sol */ craters: null as Vents | null, /** o último terramoto */ tremor: null as Tremor | null, /** as represas, e as casas que estão debaixo de água por causa delas */ dams: [] as Dam[], ponds: [] as number[], /** onde falta o ar no mar, dois a dois */ stale: [] as number[], /** as poças da praia, duas a duas: a casa e quanta água tem */ pools: [] as number[], /** as crias que têm por perto quem as gerou */ brood: [] as Pair[], /** quem está a morder quem */ fights: [] as Fight[], /** quem tem hóspedes, pelo número */ lodged: new Map<number, Lodged>(), prev: null as Frame | null, cur: null as Frame | null, trees: [] as number[], /** onde as árvores crescem, o tamanho de cada uma, em centésimos do que há de ter */ treeSizes: null as number[] | null, /** onde há árvores de inverno, quão despida está cada uma, uma letra por árvore (ver winter.ts) */ treeWinter: '', /** onde há pinhas, quantas tem cada árvore, uma letra por árvore (ver cones.ts) */ treeCones: '', /** onde o fungo passa de árvore em árvore, `1` por cada doente */ treeSick: '', /** com flora, os genes de cada árvore, em centésimos: quatro, seis se a ilha tiver clima e época, sete se também tiver perfume, ou oito se a fruta tiver sabores */ treeGenes: null as number[] | null, /** onde há pólen, onde estavam a mãe e o pai de cada árvore */ treeKin: null as Kin[] | null, /** cor da fruta de cada árvore, onde ela engana */ treeTints: null as number[] | null, /** onde se comem as folhas, a altura de cada árvore, em centésimos, que parte das folhas tem, uma letra de 0 a 9, e quem as come agora */ treeTall: null as number[] | null, /** onde as árvores disputam a luz, as contas de cada uma (ver light.ts) */ treeLight: null as number[] | null, treeLeaves: '', browsing: new Set<number>(), /** as árvores que largaram há pouco cheiro a folha roída, pela ordem de `trees` */ crying: new Set<number>(), /** rios e lagos, onde os há (ver water.ts) */ rivers: null as number[] | null, /** leitos que a água largou, onde a terra muda */ beds: [] as number[], treesRev: 0, swarms: [] as Swarm[], /** quem está a reagir a outro bicho, os mais fortes primeiro */ glances: [] as Glance[], /** presas que estão a ser mordidas por vários */ hunts: [] as Hunt[], /** cardumes do mar fundo, e quem está a pescar neles a voar */ shoals: [] as Shoal[], fishing: new Set<number>(), holes: [] as Hole[], /** quem atacou há pouco de dentro de uma toca */ lunging: new Set<number>(), /** frutos enterrados */ mounds: [] as Mound[], /** a temperatura e o pelo de cada bicho */ heat: new Map<number, Heat>(), /** a fonte de que descende cada bicho, a contar de 1 */ lines: new Map<number, number>(), /** a forma do corpo de cada bicho */ shapes: new Map<number, number>(), /** o cheiro de cada cor em cada pedaço de terra */ marks: null as Smells | null, volcano: null as Fire | null };

function decode(buf: ArrayBuffer): Frame {
  const grain = state.hello?.grain ?? 20;
  const v = new DataView(buf), n = v.getUint16(8, true), nf = v.getUint16(10, true), critters = new Map<number, Critter>();
  let o = 12;
  for (let i = 0; i < n; i++, o += 42) {
    const f = v.getUint8(o + 15), id = v.getUint32(o, true), heat = live.heat.get(id);
    critters.set(id, {
      id, x: v.getUint16(o + 4, true) / grain, y: v.getUint16(o + 6, true) / grain, a: v.getUint8(o + 8) / 255 * Math.PI * 2, r: radiusOf(v.getUint8(o + 9)),
      hue: v.getUint8(o + 10) / 255, pattern: v.getUint8(o + 11) / 255, diet: v.getUint8(o + 12) / 255, aqua: v.getUint8(o + 13) / 255,
      energy: v.getUint8(o + 14) / 255, biting: !!(f & 1), hurt: !!(f & 2), named: !!(f & 4), ill: f >> 3 & 1, glow: (f >> 4) / 15, species: v.getUint32(o + 16, true) & 0xffffff, gut: v.getUint8(o + 19) / 255, care: v.getUint8(o + 20) / 255, breath: v.getUint8(o + 21) / 255, wind: v.getUint8(o + 22) / 255,
      wings: (v.getUint8(o + 24) & 127) / 127, aloft: v.getUint8(o + 24) > 127, learn: v.getUint8(o + 23) / 255, shell: v.getUint8(o + 25) / 255, teeth: v.getUint8(o + 26) / 255, night: v.getUint8(o + 32) / 255, dive: (v.getUint8(o + 33) & 127) / 127, under: v.getUint8(o + 33) > 127, neck: v.getUint8(o + 34) / 255, dig: (v.getUint8(o + 35) & 127) / 127, denned: v.getUint8(o + 35) > 127, mites: (v.getUint8(o + 36) & 127) / 127, picking: v.getUint8(o + 36) > 127, hoard: v.getUint8(o + 39) / 255, tired: (v.getUint8(o + 40) & 127) / 127, asleep: v.getUint8(o + 40) > 127, ...(state.hello?.warmth && { warm: heat?.[0] ?? 0.5, fur: heat?.[1] ?? 0 }), ...(state.hello?.shape && { shape: live.shapes.get(id) }), ...(state.hello?.brine && { legs: v.getUint8(o + 37) / 255 }), ...(state.hello?.display && { mane: state.hello.shout ? (v.getUint8(o + 41) >> 4) / 15 : v.getUint8(o + 41) / 255 }), ...(state.hello?.shout && { voice: (v.getUint8(o + 41) & 15) / 15 }), ...((state.hello?.childhood || state.hello?.raising) && { stage: v.getUint8(o + 38) / 255 }), ...(state.hello?.attacks && { kit: [27, 28, 29, 30, 31].map((k) => v.getUint8(o + k) / 255) }),
    });
  }
  const food = new Float32Array(nf * 4), pulp = new Uint8Array(nf), red = new Uint8Array(nf);
  for (let i = 0; i < nf; i++, o += 6) { food[i * 4] = v.getUint16(o, true) / grain; food[i * 4 + 1] = v.getUint16(o + 2, true) / grain; const kind = v.getUint8(o + 4); food[i * 4 + 2] = kind & 3 || 1; red[i] = kind & 3 ? 0 : 1; pulp[i] = kind >> 2; const ripe = v.getUint8(o + 5); food[i * 4 + 3] = ripe > 200 ? -Math.max(0.01, (ripe - 201) / 54) : ripe / 100; }
  return { at: performance.now(), tick: v.getUint32(4, true), critters, food, nf, pulp, red };
}

/** Junta páginas da crónica sem repetir nem perder o que chegou entretanto. */
export function mergeEntries(more: Entry[]): void {
  const by = new Map([...state.entries, ...more].map((e) => [e.id, e]));
  state.entries = [...by.values()].sort((a, b) => b.id - a.id);
}
let ws: WebSocket | null = null, wait = 500, noticeTimer = 0;
export const send = (m: object): void => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
export function notify(text: string, ms = 3500): void { state.notice = text; clearTimeout(noticeTimer); noticeTimer = window.setTimeout(() => { state.notice = ''; }, ms); }
export function follow(id: number): void { state.followId = id; state.lost = false; if (!id) bicho.value = null; send({ t: 'seguir', id }); }
export async function api<T>(path: string): Promise<T> { const r = await fetch(`/api/${path}`); if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() as Promise<T>; }

export function connect(): void {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ao-vivo`);
  ws.binaryType = 'arraybuffer';
  ws.onopen = async () => {
    state.online = true; wait = 500;
    if (state.followId) follow(state.followId);
    try {
      const page = await api<Entry[]>('cronica?limite=80'), oldest = page.at(-1)?.id ?? 0;
      // Se ficou um buraco enquanto estivemos desligados, recomeça da página mais recente.
      if (state.entries.length && !state.entries.some((e) => e.id === oldest)) { state.entries = state.entries.filter((e) => e.id > oldest); state.paged = state.done = false; }
      mergeEntries(page);
    } catch { /* volta a tentar na próxima ligação */ }
  };
  ws.onclose = () => { state.online = false; setTimeout(connect, wait); wait = Math.min(8000, wait * 1.7); };
  ws.onmessage = ({ data }) => {
    if (data instanceof ArrayBuffer) { live.prev = live.cur; live.cur = decode(data); return; }
    const m = JSON.parse(data as string);
    if (m.t === 'estado') state.status = m;
    else if (m.t === 'ola') { spin(m.round ? m.w : 0); live.volcano = m.volcano ?? null; live.craters = m.craters ?? null; live.tremor = m.tremor ?? null; live.stale = []; live.pools = []; if (m.prado) { readLawn(m.prado); m.prado = null; } if (m.rijeza) { readTufts(m.rijeza); m.rijeza = null; } if (m.mato) { readBrush(m.mato); m.mato = null; } if (state.hello && state.hello.ilha !== m.ilha) location.reload(); else { if (state.hello?.geography || state.hello?.naked) renew(state.hello, m); if (state.hello) Object.assign(state.hello, m); else state.hello = m; } }
    else if (m.t === 'troncos') live.trunks = m.v;
    else if (m.t === 'rochas') { live.reef = m.c ?? []; const made = new Set(live.reef); live.rocks = m.v.filter((i: number) => !made.has(i)); }
    else if (m.t === 'terra') { if (state.hello) amend(state.hello, m.v); }
    else if (m.t === 'vulcao') live.volcano = m.v;
    else if (m.t === 'vulcoes') live.craters = m.v;
    else if (m.t === 'sismo') live.tremor = m.v;
    else if (m.t === 'mato') amendBrush(m.v);
    else if (m.t === 'fogo') readFire(m.v);
    else if (m.t === 'rijeza') amendTufts(m.v);
    else if (m.t === 'erva') { amendLawn(m.v); lawn.busy = new Set(m.quem); }
    else if (m.t === 'arvores') { live.trees = m.arvores; live.treeGenes = m.adn; live.treeKin = m.pais ?? null; live.treeTints = m.cores; live.treeTall = m.altos; live.treeLight = m.luz ?? null; live.treeSizes = m.tamanhos ?? null; live.treeWinter = m.copas ?? ''; live.treeCones = m.pinhas ?? ''; live.treeSick = m.doentes ?? ''; live.treeLeaves = m.folhas ?? ''; live.treesRev++; }
    else if (m.t === 'enxames') live.swarms = readSwarms(m.v);
    else if (m.t === 'folhas') { if (m.v.length === live.trees.length / 2) live.treeLeaves = m.v; live.browsing = new Set(m.quem); live.crying = new Set(m.cheiram ?? []); }
    else if (m.t === 'olhares') live.glances = readGlances(m.v);
    else if (m.t === 'crias') live.brood = readBrood(m.v);
    else if (m.t === 'lutas') live.fights = readFights(m.v);
    else if (m.t === 'caçadas') live.hunts = readHunts(m.v);
    else if (m.t === 'cardumes') { live.shoals = readShoals(m.v); live.fishing = new Set(m.quem ?? []); }
    else if (m.t === 'represas') { live.dams = readDams(m.v); live.ponds = m.agua; }
    else if (m.t === 'ar') live.stale = m.v;
    else if (m.t === 'pocas') live.pools = m.v;
    else if (m.t === 'tocas') { live.holes = readHoles(m.v); live.lunging = new Set(m.quem ?? []); }
    else if (m.t === 'hospedes') live.lodged = readLodged(m.v);
    else if (m.t === 'calores') live.heat = readHeat(m.v);
    else if (m.t === 'formas') live.shapes = readShapes(m.v);
    else if (m.t === 'linhas') live.lines = readLines(m.v);
    else if (m.t === 'montes') live.mounds = readMounds(m.v);
    else if (m.t === 'cheiros') { const h = state.hello; if (h) live.marks = readMarks(m.v, h.tw, h.th); }
    else if (m.t === 'rios') { live.rivers = m.rios; live.beds = m.leitos ?? []; }
    else if (m.t === 'cronica') { mergeEntries([m.entry]); if (!state.paged && state.entries.length > 400) state.entries = state.entries.slice(0, 400); }
    else if (m.t === 'bicho' && m.id === state.followId) { if (m.bicho) bicho.value = m.bicho; else state.lost = true; }
    else if (m.t === 'duelo') state.duel = m;
    else if (m.t === 'aviso') notify(m.texto);
  };
}
