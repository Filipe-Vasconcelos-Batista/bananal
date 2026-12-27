/** A erva que a página conhece, e o que falta pintar. O desenho está em grass.ts. */
/** Altura e desgaste de cada casa, de 0 a 7, e as que falta pintar. Escrito em server/src/frame.ts. */
export const lawn = { tall: new Uint8Array(0), worn: new Uint8Array(0), /** quanto é rija, de 0 a 3 */ tough: new Uint8Array(0), /** 1 onde são algas do mar baixo, 2 onde é o verde rasteiro de uma terra que começou nua, e 0 onde é erva */ sea: new Uint8Array(0), stale: new Set<number>(), /** quem está a pastar */ busy: new Set<number>() };
const put = (i: number, v: number): void => { const tall = v >> 3 & 7, worn = v & 7, sea = v >> 6; if (lawn.tall[i] === tall && lawn.worn[i] === worn && lawn.sea[i] === sea) return; lawn.sea[i] = sea; lawn.tall[i] = tall; lawn.worn[i] = worn; lawn.stale.add(i); };
/** O prado inteiro, uma letra por casa. */
export function readLawn(s: string): void { if (lawn.tall.length !== s.length) { lawn.tall = new Uint8Array(s.length); lawn.worn = new Uint8Array(s.length); lawn.sea = new Uint8Array(s.length); } for (let i = 0; i < s.length; i++) put(i, s.charCodeAt(i) - 48); }
/** Só o que mudou, dois números por casa: qual é, e a altura e o desgaste juntos. */
export function amendLawn(v: readonly number[]): void { for (let k = 0; k < v.length; k += 2) put(v[k]!, v[k + 1]!); }
const stiff = (i: number, v: number): void => { if (lawn.tough[i] === v) return; lawn.tough[i] = v; lawn.stale.add(i); };
/** A rijeza de todas as casas, um algarismo por casa, e só o que mudou, dois números por casa. Escrito em server/src/frame.ts. */
export function readTufts(s: string): void { if (lawn.tough.length !== s.length) lawn.tough = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) stiff(i, s.charCodeAt(i) - 48); }
export function amendTufts(v: readonly number[]): void { for (let k = 0; k < v.length; k += 2) stiff(v[k]!, v[k + 1]!); }
