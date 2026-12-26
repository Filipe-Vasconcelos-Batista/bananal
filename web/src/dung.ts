/** O estrume e o alimento do chão, em palavras. */
export interface Footing { /** o alimento do chão onde o bicho está: 1 é o de sempre */ here: number; /** o que lá caiu há pouco */ fresh: number; /** o que o bicho ainda leva, em partes do que há numa casa */ gut: number }
const times = (v: number): string => v.toFixed(1).replace('.', ',');
export function footing({ here, fresh, gut }: Footing): string {
  const ground = here > 1.15 ? `Está em chão rico: tem ${times(here)} vezes o alimento do costume.` : here < 0.85 ? `Está em chão gasto: resta ${Math.round(here * 100)}% do alimento do costume.` : 'O chão onde está tem o alimento do costume.';
  return `${ground}${fresh > 0.05 ? ' Há lá estrume fresco, e com ele mais carraças.' : ''} ${gut > 0.02 ? `Leva na barriga ${Math.round(gut * 100)}% do que há numa casa, e larga-o onde calhar.` : 'Quase não leva nada na barriga para largar.'}`;
}
