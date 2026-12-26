/** O mato que a página conhece, e o que se diz dele. O desenho está em shrubs.ts. */
/** Quanto mato tem cada casa, de 0 a 7, e as que falta pintar. Escrito em server/src/frame.ts. */
export const brush = { thick: new Uint8Array(0), stale: new Set<number>() };
const put = (i: number, v: number): void => { if (brush.thick[i] === v) return; brush.thick[i] = v; brush.stale.add(i); };
/** O mato inteiro, um algarismo por casa. */
export function readBrush(s: string): void { if (brush.thick.length !== s.length) { brush.thick = new Uint8Array(s.length); brush.stale.clear(); } for (let i = 0; i < s.length; i++) put(i, s.charCodeAt(i) - 48); }
/** Só o que mudou, dois números por casa: qual é, e quanto tem. */
export function amendBrush(v: readonly number[]): void { for (let k = 0; k < v.length; k += 2) put(v[k]!, v[k + 1]!); }

/** O mato à volta de um bicho, em palavras: quanto há, até onde o deixa ver, e se o corpo o parte. */
export interface Cover { here: number; seen: number; breaks: boolean }
export function covered({ here, seen, breaks }: Cover): string {
  const how = here < 0.1 ? 'Está em terreno aberto.' : here < 0.5 ? 'Está no meio de mato baixo.' : 'Está metido em mato fechado.', eyes = seen > 0.97 ? '' : ` Vê até ${Math.round(seen * 100)}% do que veria sem ele.`;
  return `${how}${eyes} ${breaks ? 'É grande que chegue para o partir ao passar.' : 'Passa por baixo do mato sem o partir.'}`;
}
