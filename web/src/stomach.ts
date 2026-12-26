/** O que um bicho tem na barriga, onde o que se come tem de lá caber. */
export interface Paunch { /** quão cheia está, de 0 a 1 */ full: number; /** que parte do que lá está é fruta ou mel, verdura, e carne, peixe ou insetos */ of: number[] }
const FOOD = ['fruta ou mel', 'verdura', 'carne, peixe ou insetos'];
/** Quão cheia está e com quê, numa frase. */
export function carries({ full, of }: Paunch): string {
  if (full < 0.01) return 'Tem a barriga vazia.';
  const much = full >= 0.97 ? 'Tem a barriga cheia' : `Tem a barriga a ${Math.round(full * 100)}%`, most = Math.max(...of), what = FOOD[of.indexOf(most)];
  return most >= 0.9 ? `${much}, só com ${what}.` : most >= 0.6 ? `${much}, sobretudo com ${what}.` : `${much}, com um pouco de tudo.`;
}
