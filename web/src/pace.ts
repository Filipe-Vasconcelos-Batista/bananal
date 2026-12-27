/** O ritmo do corpo: o que a ficha diz de quem vive mais devagar. As contas estão em server/src/engine/pace.ts. */

export interface Paced { /** 1 é o ritmo de sempre, e 0,5 é metade */ tempo: number; /** o que gasta parado num dia, em partes do que lhe cabe */ spends: number; /** dias entre uma cria e a seguinte, no mínimo */ waits: number; /** anos que pode viver */ lives: number }
const pt = (v: number, d = 1): string => v.toFixed(d).replace('.', ','), pct = (v: number): string => `${Math.round(v * 100)}%`;
/** A que ritmo vive, em palavras. */
export function paces(p: Paced): string {
  const say = p.tempo > 0.995 ? 'Vive ao ritmo de sempre.' : `Vive ${p.tempo > 0.9 ? 'um pouco mais devagar' : p.tempo > 0.7 ? 'mais devagar' : 'muito mais devagar'}: faz tudo a ${pct(p.tempo)} do ritmo de sempre, também comer e fugir.`;
  return `${say} Parado, gasta num dia ${pct(p.spends)} da energia que lhe cabe. Entre uma cria e outra passam pelo menos ${pt(p.waits)} dias, e pode chegar aos ${pt(p.lives)} anos.`;
}
