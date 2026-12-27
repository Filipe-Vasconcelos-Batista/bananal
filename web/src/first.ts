import { adultRadius } from './giants.ts';

/** Onde todos começam com o mesmo corpo: quanto este já se afastou dele. Os genes vêm pela ordem de sempre: tamanho, velocidade, visão, campo, dieta e água. */
const SIZE = 0, SPEED = 1, VISION = 2, DIET = 4, AQUA = 5, GIANT = 56;
/** Quanto uma medida tem de mudar para se dizer: o tamanho em vezes, os outros genes em pontos. */
const TIMES = 1.15, MORE = 0.25;
/** O raio do corpo, a mesma conta que o motor faz ao criar um bicho. */
const radius = (genes: readonly number[]) => adultRadius(genes[SIZE]!, genes[GIANT]);
export function strays(genes: readonly number[], first: readonly number[]): string {
  const times = radius(genes) / radius(first), more = (k: number) => genes[k]! - first[k]! >= MORE, diet = genes[DIET]!, aqua = genes[AQUA]!;
  const says = [
    ...(first[AQUA]! > 0.6 ? aqua > 0.6 ? [] : ['já nada pior'] : aqua > 0.6 ? ['nada bem'] : more(AQUA) ? ['já nada alguma coisa'] : []), ...(diet > 0.6 ? ['come sobretudo carne'] : diet > 0.35 ? ['come de tudo um pouco'] : []),
    ...(more(SPEED) ? ['tem melhores pernas'] : []), ...(more(VISION) ? ['vê mais longe'] : []),
  ].slice(0, 3), rest = says.length > 1 ? `${says.slice(0, -1).join(', ')} e ${says.at(-1)}` : says[0] ?? '';
  if (times < TIMES && times > 1 / TIMES) return rest ? `Tem o tamanho dos primeiros bichos da ilha, mas ${rest}.` : 'Ainda é quase igual aos primeiros bichos da ilha.';
  const size = times > 1 ? `Já tem ${times.toFixed(1).replace('.', ',').replace(',0', '')} vezes o tamanho dos primeiros bichos da ilha` : 'É mais pequeno do que os primeiros bichos da ilha';
  return !rest ? `${size}.` : says.length > 1 ? `${size}, ${rest}.` : `${size} e ${rest}.`;
}
