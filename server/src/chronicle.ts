/** O cronista: transforma acontecimentos do motor em português. Não conhece o mundo, só o que lhe contam. */
import { DAY, SEASON, SEASONS, YEAR } from './engine/config.ts';
import type { WorldEvent } from './engine/world.ts';

export interface Entry { tick: number; type: string; title: string; text: string; weight: 1 | 2 | 3; ref: number | null }

export function dateOf(tick: number): string {
  const year = Math.floor(tick / YEAR) + 1, season = SEASONS[Math.floor(tick / SEASON) % 4], day = Math.floor((tick % SEASON) / DAY) + 1;
  return `Ano ${year}, ${day}.º dia ${season === 'primavera' ? 'da' : 'do'} ${season}`;
}
const years = (ticks: number): string => {
  const y = ticks / YEAR;
  if (y < 1) { const d = Math.max(1, Math.round(ticks / DAY)); return d === 1 ? 'um dia' : `${d} dias`; }
  return y < 1.95 ? 'pouco mais de um ano' : `${y.toFixed(1).replace('.', ',').replace(',0', '')} anos`;
};
const plural = (n: number, one: string, many: string) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

function portrait(d: WorldEvent['data']): string {
  const size = +d.tamanho!, diet = +d.dieta!, aqua = +d.agua!;
  const body = size > 0.7 ? 'corpulentos' : size < 0.25 ? 'miúdos' : 'de porte médio';
  const food = diet > 0.6 ? 'vivem de carne' : diet > 0.35 ? 'comem de tudo um pouco' : aqua > 0.6 ? 'pastam algas junto à costa' : 'vivem de fruta';
  return `São ${body} e ${food}.`;
}

export function narrate(e: WorldEvent): Entry | null {
  const d = e.data, pick = (...o: string[]): string => o[(Math.imul(e.tick, 2654435761) >>> 0) % o.length]!;
  const entry = (title: string, text: string, weight: 1 | 2 | 3, ref: number | null = null): Entry => ({ tick: e.tick, type: e.type, title, text, weight, ref });
  switch (e.type) {
    case 'eva': return entry('O antepassado de todos', `Os ${d.vivos} bichos vivos hoje descendem todos, em linha direta, de ${d.nome}, um ${d.especie} que nasceu há ${years(+d.ha!)}. Todas as outras linhagens do seu tempo se perderam.`, 3);
    case 'jangada': return entry('Uma jangada à deriva', `Há um ano que quase não se viam ${d.modo} na ilha. Uma tempestade trouxe oito, agarrados a um tronco. São parentes dos que cá viveram.`, 3, +d.id!);
    case 'chegada': return entry('Vieram do mar', `Seis ${d.especie} deram à costa, vindos da ilha ${d.ilha}. Ninguém sabe se cá se darão bem.`, 3, +d.id!);
    case 'regresso': return entry(`O regresso de ${d.antiga}`, `Estavam extintos. Voltaram a ser doze, iguais aos primeiros, numa ilha que entretanto mudou. Chamo-lhes ${d.nome}.`, 3, +d.id!);
    // O regresso já conta esta história.
    case 'espécie': if (String(d.nome).includes(' redivivus') && !d.paiNome) return null; return entry(String(d.nome), `${d.paiNome
      ? pick(`Um ramo de ${d.paiNome} afastou-se tanto dos seus que já merece nome próprio.`, `Descendem de ${d.paiNome}, mas já não se confundem com eles.`, `Eram ${d.paiNome}. Deixaram de ser.`)
      : pick('Apareceram sem antepassados conhecidos e ficaram.', 'Ninguém sabe de onde vieram. Já são uma dúzia.', 'De entre tantos que nasceram ao acaso, estes souberam continuar.')} ${portrait(d)}`, 2, +d.id!);
    case 'extinção': return entry(`Fim de ${d.nome}`, `${pick('Morreu o último.', 'Já não se encontra nenhum.', 'A ilha ficou sem eles.')} Duraram ${years(+d.viveu!)} e chegaram a ser ${d.pico}.`, +d.pico! > 80 ? 3 : 1, +d.id!);
    case 'clima': return d.tipo === 'seca' ? entry('Seca', 'A chuva não veio. As bananeiras dão menos de metade da fruta.', 2)
      : d.tipo === 'abundância' ? entry('Estação de fartura', 'Choveu na altura certa e há fruta por todo o lado.', 1)
      : d.tipo === 'rigor' ? entry('Inverno rigoroso', 'O frio obriga cada corpo a gastar mais para se manter vivo.', 2)
      : entry('Praga nas bananeiras', `Um fungo levou ${plural(+d.arvores!, 'bananeira', 'bananeiras')} numa só estação.`, 3);
    case 'ano': {
      const deaths = [[+d.fome!, 'fome'], [+d.predacao!, 'dentes alheios'], [+d.velhice!, 'velhice']] as [number, string][];
      deaths.sort((a, b) => b[0] - a[0]);
      const cause = deaths[0]![0] ? ` A maior causa de morte foi ${deaths[0]![1] === 'dentes alheios' ? 'a caça' : `a ${deaths[0]![1]}`}, com ${deaths[0]![0]}.` : '';
      return entry(`Balanço do ano ${d.ano}`, `Nasceram ${d.nasceram} e a ilha fecha o ano com ${plural(+d.total!, 'habitante', 'habitantes')} de ${plural(+d.especies!, 'espécie', 'espécies')}.${cause}${d.dominante ? ` Os mais numerosos são os ${d.dominante}, ${d.dominantes} ao todo.` : ''}`, 2);
    }
    case 'geração': return entry(`${d.gen} gerações`, `Nasceu um ${d.especie} com ${+d.gen! - 1} antepassados em linha direta. O primeiro da linha mexia-se ao acaso.`, 2);
    case 'população': return entry('Nunca foram tantos', `Contam-se ${d.total} bichos na ilha.`, 1);
    case 'longevo': return entry(`Vida longa de ${d.nome}`, `Morreu com ${years(+d.idade!)}, a maior idade registada. Era ${d.especie} e deixou ${plural(+d.filhos!, 'cria', 'crias')}.`, 1);
    case 'prolífico': return entry(`Descendência de ${d.nome}`, `Teve ${d.filhos} crias, mais do que qualquer outro até hoje. Era ${d.especie}.`, 1);
    case 'caçador': return entry(`${d.nome}, caçador`, `Morreu com ${d.presas} presas no currículo, um recorde da ilha. Era ${d.especie}.`, 2);
    case 'epidemia': return entry(pick('Uma doença na ilha', 'Há bichos doentes', 'Uma epidemia'), `${d.doentes} bichos estão doentes ao mesmo tempo. É um parasita que ataca ${d.modo} de cor ${d.cor}, e os ${d.especie} são os mais atingidos. Quem é diferente escapa.`, 2);
    case 'fim-epidemia': return entry('A epidemia acabou', `Durou ${years(+d.durou!)}. Dos ${d.infetados} ${d.modo} de cor ${d.cor} que adoeceram, ${+d.mortos! ? `${d.mortos} ${+d.mortos! === 1 ? 'morreu' : 'morreram'} de fome antes de sarar` : 'nenhum morreu de fome'}. No pior momento havia ${d.pico} doentes.`, +d.infetados! >= 200 ? 3 : 2);
    case 'batismo': return entry(`Chama-se ${d.nome}`, `Um visitante deu nome a um ${d.especie}. O cronista promete não o perder de vista.`, 2, +d.id!);
    case 'morte': return entry(`Morreu ${d.nome}`, `${d.causa === 'fome' ? 'Foi a fome.' : d.causa === 'velhice' ? 'Morreu de velhice.' : 'Foi caçado.'} Viveu ${years(+d.idade!)} e deixou ${+d.filhos! ? plural(+d.filhos!, 'cria', 'crias') : 'só o nome'}.`, 3);
    case 'dádiva': return entry('Choveram bananas', 'Caíram do céu, já quase maduras. Ninguém na ilha fez perguntas.', 1);
    case 'plantada': return entry('Uma bananeira nova', 'Alguém de fora plantou-a. Dará fruta durante anos.', 1);
    case 'natal': return entry('Noite de Natal', `${d.nome}, um ${d.especie}, era quem tinha mais fome na ilha. Acordou no meio de doze bananas maduras.`, 2, +d.id!);
    case 'princípio': return entry('No princípio', 'Uma ilha, bananeiras e os primeiros bichos, que ainda não sabem para que serve a boca.', 3);
    default: return null;
  }
}
