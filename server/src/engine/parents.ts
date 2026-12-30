import { G, grows, moreOf, neuronsOf, samePieces, type Genome } from './genome.ts';
import { learnFromKin } from './kinfolk.ts';
import { NEARBY } from './raising.ts';
import { ajar, OPENS, shutAge, type Tuned } from './tuning.ts';
import type { Creature, World } from './world.ts';
import { across } from './round.ts';

/**
 * Aprender com quem nos gerou. Enquanto uma cria cresce e tem perto quem a gerou, as ligações do cérebro dela que ainda estão abertas aproximam-se um pouco das que
 * esse adulto tem hoje, já mudadas pelo que ele viveu, e não das que ele recebeu nos genes.
 *
 * Quais estão abertas, quanto e até que idade são os genes de tuning.ts, e é aí que se paga. Aqui não há genes, sentidos nem gastos novos. As regras das ligações são
 * as mesmas: nenhuma troca de sinal nem passa do dobro da força com que nasceu. Quanto mais perto, mais se aprende, pela mesma conta com que a cria sente quem a gerou.
 * Nada a manda ficar perto, e nada diz que o que o adulto faz é bom. Pode passar um mau hábito.
 *
 * O que passa são duas coisas, e contam-se em separado. Uma parte são os genes de quem a gerou, que ela não tinha herdado tal e qual. Outra é o que alguém aprendeu a
 * viver: quem a gerou, ou outro antes dele. Só esta segunda é que não está nos genes de ninguém.
 */
/** De quantos em quantos instantes se aprende um pouco. */
export const EACH = 10;
/** Que parte da diferença se perde de cada vez, com o gene no máximo, acabado de nascer e mesmo ao pé. */
export const COPY = 0.05;

/** Um hábito que passou por três: uma ligação que se note, e que esteja mudada nesta parte da sua força só pelo que aprendeu quem gerou quem o gerou, ou alguém antes. */
export const NOTED = 0.5, PASSED = 0.1;

/** De quem se aprende: o cérebro que tem, e o que havia nele antes de viver. */
export type Teacher = Pick<Creature, 'mind' | 'genome' | 'tuned'>;
export interface Parents { /** se já foi notícia um hábito que passou por três */ told: boolean; /** Só para experiências, e não se guarda: com quem aprende esta cria, em vez de com quem a gerou. */ instead?: (kid: Creature, parent: Creature) => Teacher | null }

/** Uma vez de `EACH` em `EACH` instantes, antes de alguém decidir. Quem ensina já não é cria, por isso tanto faz a ordem. */
export function teachKids(w: World, by: Parents): void {
  for (const c of w.creatures) {
    if (!c.tuned || c.tuned.shut || c.health <= 0 || !w.suckles(c)) continue;
    const p = w.byId.get(c.parent), near = !p || p.health <= 0 || w.suckles(p) ? 0 : 1 - Math.hypot(across(p.x - c.x), p.y - c.y) / NEARBY, kin = w.kinfolk && c.genome[G.clan]! > 0 ? w.kinfolk : null; if (near <= 0 && !kin) continue;
    const open = ajar(w.tick - c.born, shutAge(c.genome, c.life)); if (!open) continue;
    // Sem quem a gerou por perto, pode aprender com outro da família (ver kinfolk.ts).
    if (near <= 0) { learnFromKin(w, kin!, c, open); continue; }
    const from = by.instead ? by.instead(c, p!) : p!; if (from) follow(c.tuned, c.genome, from, near * open);
  }
}
/** Aproxima as ligações abertas das de `from`. `force` é quanto se aprende desta vez, de 0 a 1, antes do gene. */
export function follow(t: Tuned, g: Genome, from: Teacher, force: number): void {
  if (grows(g) !== grows(from.genome) || moreOf(g) !== moreOf(from.genome)) return;
  const { at, mind } = t, { plain, lore, old } = t.taught ??= { plain: g.slice(), lore: g.slice(), old: g.slice() }, his = from.mind, heard = from.tuned?.taught?.lore ?? from.genome, bare = from.tuned ? from.tuned.taught?.plain ?? from.genome : from.mind, same = samePieces(g, from.genome);
  for (let i = 0; i < at.length; i += 4) {
    const k = COPY * force * g[OPENS[at[i + 1]!]!]!, step = at[i + 3]!;
    for (let h = 0, p = at[i + 2]!; h < same.length; h++, p += step) {
      if (same[h]! < 0) continue; const born = g[p]!, was = mind[p]!, q = at[i + 2]! + same[h]! * step, gap = his[q]! - was; if (!gap && his[q] === bare[q]) continue;
      const to = was + k * gap, now = born > 0 ? to < 0 ? 0 : to > 2 * born ? 2 * born : to : to > 0 ? 0 : to < 2 * born ? 2 * born : to, /** o que passou mesmo, se o limite a travou */ part = gap ? (now - was) / gap : k, lived = his[q]! - bare[q]!, mine = was - plain[p]!, given = lore[p]! - born, long = old[p]! - born;
      mind[p] = now; plain[p] = now - (mine + part * (lived - mine)); lore[p] = born + given + part * (lived - given); old[p] = born + long + part * (heard[q]! - from.genome[q]! - long);
    }
  }
}

/** Quanto do que está nas ligações abertas veio de outro, em parte da força com que nasceram: ao todo, e só o que alguém aprendeu a viver. */
export function handed(t: Tuned | null, g: Genome): { all: number; lived: number } {
  if (!t?.taught) return { all: 0, lived: 0 }; const { plain, lore } = t.taught, n = neuronsOf(g); let all = 0, lived = 0, born = 0;
  for (let i = 0; i < t.at.length; i += 4) for (let h = 0, p = t.at[i + 2]!; h < n; h++, p += t.at[i + 3]!) { const l = lore[p]! - g[p]!; all += Math.abs(plain[p]! - g[p]! + l); lived += Math.abs(l); born += Math.abs(g[p]!); }
  return born ? { all: all / born, lived: lived / born } : { all: 0, lived: 0 };
}
/** A ligação em que mais pesa o que passou por três, se pesar que chegue: que grupo de sentidos é, e quanto a mudou, em parte da sua força. */
export function passed(t: Tuned | null, g: Genome): { sense: number; by: number } | null {
  if (!t?.taught) return null; const { old } = t.taught, n = neuronsOf(g); let best = 0, sense = 0;
  for (let i = 0; i < t.at.length; i += 4) for (let h = 0, p = t.at[i + 2]!; h < n; h++, p += t.at[i + 3]!) {
    const born = g[p]!; if (Math.abs(born) < NOTED) continue; const by = old[p]! / born - 1, now = t.mind[p]! / born - 1;
    // Se o que ele próprio viveu já a pôs como estava, ou ao contrário, o hábito não chegou cá.
    if (Math.abs(by) > Math.abs(best) && by * now > 0 && Math.abs(now) >= PASSED) { best = by; sense = t.at[i + 1]!; }
  }
  return Math.abs(best) >= PASSED ? { sense, by: best } : null;
}
