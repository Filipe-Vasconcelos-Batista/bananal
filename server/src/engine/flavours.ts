/**
 * Sabores e paladares: chave e fechadura. Muitas plantas têm defesas químicas, e muitos animais só se dão bem com algumas. Aqui cada árvore tem um
 * sabor (ver flora.ts) e cada bicho um paladar (ver genome.ts), os dois num círculo de 0 a 1 que dá a volta, e os dois se herdam com erros.
 *
 * Da fruta com o sabor do seu paladar um bicho tira cinco vezes mais do que da mais longe. A conta é justa: o que uns tiram a mais tiram outros a
 * menos (ver `scaleOf`), e por isso a regra não dá nem tira comida à ilha. Não há prémio nenhum para quem se especializa nem para quem é diferente.
 *
 * O dilema da árvore não existia: qualquer bicho lhe levava a semente. Agora a semente segue a mesma conta. Quem aproveita bem a fruta engole-a e leva-a;
 * quem a digere mal estraga-a. Assim, ser comida por quem a digere mal é perder a semente, e não ser comida é apodrecer.
 *
 * Os bichos não têm sentido novo: já não cabe mais nenhum. O que dizia quanta energia tem a planta mais próxima passa a dizer quanta tem para ele.
 */
/** Distância a que o que se aproveita já desceu quase a meio, e a parte que se tira sempre, por pior que o sabor caia. */
export const WIDTH = 0.15, LEAST = 0.2;
/** A distância mais curta entre dois sítios do círculo, de 0 a 0,5. */
export const gap = (a: number, b: number): number => { const d = Math.abs(a - b) % 1; return Math.min(d, 1 - d); };
/** Quanto se aproveita da fruta, de `LEAST` a 1, com esta distância entre o sabor e o paladar. */
export const match = (d: number): number => LEAST + (1 - LEAST) * Math.exp(-((d / WIDTH) ** 2) / 2);
/** A média de `match` com sabores e paladares ao acaso: é daqui que a conta parte. */
export const EVEN = (() => { let s = 0; for (let i = 0; i < 1000; i++) s += match((i + 0.5) / 2000); return s / 1000; })();
/** A energia a mais com que a conta desce para um terço. É pouco mais do que a ilha come em meio dia. */
export const BANK = 2000;
/**
 * Por quanto se divide o que cada um aproveita. `owed` é toda a energia que a regra já deu a mais desde que começou, ou a menos se for negativa. Quanto mais
 * deu, menos dá. A conta anda sempre à volta do zero, e o que a regra dá ou tira ao todo nunca passa de umas poucas vezes `BANK`, por muitos anos que passem.
 */
export const scaleOf = (owed: number): number => EVEN * Math.exp(owed / BANK);

/** O que uma espécie comeu desde o princípio do ano: quantas frutas, e a soma dos sabores vista como setas. */
export type Eaten = [species: number, fruit: number, cos: number, sin: number];
export interface Flavours { /** ver `scaleOf` */ owed: number; ate: Eaten[]; /** se já foi notícia */ told: boolean }
export const noFlavours = (): Flavours => ({ owed: 0, ate: [], told: false });
export const copyFlavours = (f: Flavours): Flavours => ({ ...f, ate: f.ate.map((e): Eaten => [...e]) });
/** Só é notícia com espécies deste tamanho, que comeram pelo menos estas frutas no ano, e com os paladares pelo menos a esta distância. */
export const TABLE = { members: 12, fruit: 200, apart: 0.25, /** quão perto do seu paladar comeu cada uma, em média: 1 é sempre igual */ near: 0.5 } as const;
/** Se cada uma comeu mesmo fruta do seu paladar, e mais perto dele do que do da outra. */
export function parted(a: Eaten, pa: number, b: Eaten, pb: number): boolean {
  if (Math.min(a[1], b[1]) < TABLE.fruit || gap(pa, pb) < TABLE.apart) return false;
  const near = ([, n, c, s]: Eaten, p: number) => (c * Math.cos(p * 2 * Math.PI) + s * Math.sin(p * 2 * Math.PI)) / n;
  return near(a, pa) >= TABLE.near && near(b, pb) >= TABLE.near && near(a, pa) > near(a, pb) && near(b, pb) > near(b, pa);
}
/** O meio de vários sítios do círculo. */
export function middle(v: readonly number[]): number { let c = 0, s = 0; for (const x of v) { c += Math.cos(x * 2 * Math.PI); s += Math.sin(x * 2 * Math.PI); } return (Math.atan2(s, c) / (2 * Math.PI) + 1) % 1; }
/** Um nome por cada oitavo do círculo. O primeiro está à volta do zero. */
export const NAMES = ['doce', 'ácido', 'salgado', 'picante', 'amargo', 'fumado', 'resinoso', 'floral'] as const;
export const flavourName = (v: number): string => NAMES[Math.floor(v * 8 + 0.5) % 8]!;
