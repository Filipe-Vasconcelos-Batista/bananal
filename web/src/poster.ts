import type { IslandMap } from './map';
import { state } from './net';
import { drawSticker } from './sticker';

const TITLE = "'Bowlby One'", TEXT = "'Bricolage Grotesque Variable'";
/** Cartaz em PNG: o mapa deste instante e as espécies vivas. */
export async function savePoster(map: IslandMap): Promise<void> {
  const st = state.status!, W = 1600, M = 90, list = st.species.slice(0, 9), rows = Math.ceil(list.length / 3), mapH = (W - 2 * M) * state.hello!.h / state.hello!.w, H = Math.round(M + 250 + mapH + 70 + rows * 190 + 110);
  await Promise.all([document.fonts.load(`100px ${TITLE}`), document.fonts.load(`600 40px ${TEXT}`)]);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
  g.fillStyle = '#ffd84d'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1746a2'; g.beginPath(); g.ellipse(W / 2, 170, 400, 112, 0, 0, 7); g.fill(); g.strokeStyle = '#fffdf5'; g.lineWidth = 9; g.beginPath(); g.ellipse(W / 2, 170, 376, 94, 0, 0, 7); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd84d'; g.font = `112px ${TITLE}`; g.fillText('Bananal', W / 2, 176);
  const top = M + 250; g.fillStyle = '#10213f'; g.fillRect(M - 8, top - 8, W - 2 * M + 16, mapH + 16); map.paintWhole(g, M, top, W - 2 * M);
  let y = top + mapH + 70; const col = (W - 2 * M) / 3; g.textAlign = 'left';
  list.forEach((s, i) => {
    const x = M + (i % 3) * col, cy = y + Math.floor(i / 3) * 190 + 60; g.save(); g.translate(x + 80, cy); drawSticker(g, s, 160); g.restore();
    g.fillStyle = '#10213f'; g.font = `700 34px ${TEXT}`; const [a, b = ''] = s.name.split(' '); g.fillText(a!, x + 180, cy - 38, col - 190); g.fillText(b, x + 180, cy, col - 190);
    g.font = `400 30px ${TEXT}`; g.fillText(s.count === 1 ? '1 vivo' : `${s.count} vivos`, x + 180, cy + 40);
  });
  g.font = `600 36px ${TEXT}`; g.fillStyle = '#10213f'; g.textAlign = 'center'; g.fillText(`Ilha ${state.hello!.ilha}. ${st.date}. ${st.pop} bichos, ${st.gen} gerações.`, W / 2, H - 70, W - 2 * M);
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png')); if (!blob) throw new Error('sem imagem');
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `bananal-${state.hello!.ilha}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
