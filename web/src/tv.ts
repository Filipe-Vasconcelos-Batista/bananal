/** O que a barra da TV diz sobre o que se está a ver. Só contas e palavras, sem ecrã. */
import type { Focus, Kind } from './director.ts';
import type { Look } from './net';

export const ANGLES: [Focus, string, string][] = [
  ['tudo', 'Realizador', 'Escolho eu, conforme o que vai acontecendo.'], ['lutas', 'Lutas', 'Quem morde quem, e quem anda atrás de quem.'], ['encontros', 'Encontros', 'Quem foge, quem se aproxima, pares e crias.'],
  ['evolução', 'Evolução', 'As espécies mais novas, e em que mudaram.'], ['ilha', 'Mundo', 'Quem sai do mar, as árvores, o fogo e as notícias.'], ['seguir', 'Seguir um', 'Fica com o mesmo bicho até ele morrer.'],
];
/** O nome de cada cena e o que se deve procurar nela. */
export const SCENES: Record<Kind, [string, string]> = {
  luta: ['Luta', 'Ninguém os mandou lutar. Cada um decide sozinho se morde, com o cérebro que herdou.'],
  caça: ['Caçador por perto', 'Pode não dar em nada. Só quando morder é que se sabe.'],
  encontro: ['Encontro', 'Um balão com «!» é quem se desvia. Com «?» ou uma seta, é quem se vira para o outro.'],
  par: ['Escolher par', 'Um coração quer dizer que tiveram uma cria. Riscado, que um recusou o outro.'],
  nascimento: ['Nascimento', 'Sai parecido com quem o gerou, com alguns erros de cópia. É desses erros que tudo isto é feito.'],
  cria: ['Atrás de quem a gerou', 'Ninguém a manda seguir. Sente de que lado ele está, e o resto é com ela.'],
  linhagem: ['Espécie nova', 'Descendem de outra espécie, e já são diferentes de mais para terem o nome dela.'],
  espécie: ['Espécie', 'Uma das que têm mais gente neste momento.'],
  crónica: ['Notícia', 'O cronista escreve sozinho o que vai acontecendo no mundo.'],
  desembarque: ['Entrada em terra', 'Aqui a vida começou no mar. Quem sai dele precisa de patas, e de encontrar o que comer.'],
  incêndio: ['Fogo', 'Mata quem não foge, e abre clareiras onde o mato tapava tudo.'],
  vulcão: ['Vulcão', 'A lava mata e faz terra nova.'],
  terramoto: ['Terramoto', 'A borda entre duas placas cedeu.'],
  bananal: ['Floresta', 'As árvores também evoluem: na fruta, na casca, na altura.'],
  paisagem: ['O mundo', 'Cada ponto que se mexe é um bicho.'], tempo: ['O tempo que faz', 'Uma estação má muda quem consegue viver.'], noite: ['Noite', 'De noite vê-se menos, e caça-se de outra maneira.'],
  notável: ['Figura do mundo', 'Um dos que mais se destacam entre os vivos.'], batizado: ['Com nome dado', 'Alguém cá de casa deu-lhe este nome.'],
  fome: ['Com fome', 'A maior parte dos que morrem neste mundo morre assim, e quase sempre cedo.'], mar: ['No mar', 'Foi aqui que tudo começou.'], bicho: ['Um bicho', 'Um entre muitos. Nenhum sabe que o estão a ver.'],
};
const TRAITS: [keyof Look, string, string][] = [
  ['size', 'maiores', 'mais pequenos'], ['diet', 'comem mais carne', 'comem menos carne'], ['aqua', 'nadam melhor', 'nadam pior'], ['legs', 'melhores patas', 'piores patas'], ['wings', 'asas maiores', 'asas mais pequenas'], ['shell', 'mais carapaça', 'menos carapaça'],
  ['teeth', 'dentes mais fortes', 'dentes mais fracos'], ['dive', 'mergulham mais', 'mergulham menos'], ['dig', 'melhores garras de cavar', 'piores garras de cavar'], ['neck', 'pescoço mais comprido', 'pescoço mais curto'], ['night', 'veem melhor de noite', 'veem pior de noite'], ['mane', 'mais juba', 'menos juba'],
];
/** Em que é que uma espécie saiu diferente da outra: até três coisas, da maior para a menor. Abaixo de seis centésimos não se nota. */
export function changed(from: Look, to: Look, most = 3): string[] {
  return TRAITS.flatMap(([k, up, down]) => { const a = from[k], b = to[k]; if (typeof a !== 'number' || typeof b !== 'number') return []; const d = b - a; return Math.abs(d) < 0.06 ? [] : [[Math.abs(d), d > 0 ? up : down] as const]; })
    .sort((a, b) => b[0] - a[0]).slice(0, most).map(([, w]) => w);
}
