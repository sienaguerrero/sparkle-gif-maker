'use strict';

const HALFTONE_ANGLES = [15, 75, 0, 45].map(a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]);

function dotCover(x, y, [cs, sn], cell, shift, ink) {
  if (ink <= 0) return 0;
  const u = (x * cs + y * sn) / cell + shift, v = (y * cs - x * sn) / cell + shift;
  const fu = u - Math.floor(u) - 0.5, fv = v - Math.floor(v) - 0.5;
  const r = Math.sqrt(ink * 0.5), dist = Math.sqrt(fu * fu + fv * fv);
  return clamp((r - dist) * cell + 0.5, 0, 1);
}

function halftone(ctx, t) {
  if (S.halftone === 'off') return;
  const W = S.w, H = S.h, img = ctx.getImageData(0, 0, W, H), d = img.data;
  const mix = S.htMix / 100, shift = S.halftone === 'drift' ? t : 0;
  const cell = S.htDot * (S.halftone === 'pulse' ? 1 + 0.35 * Math.sin(TAU * t) : 1);
  for (let y = 0, p = 0; y < H; y++) {
    for (let x = 0; x < W; x++, p += 4) {
      if (!d[p + 3]) continue;
      const r = d[p] / 255, g = d[p + 1] / 255, b = d[p + 2] / 255;
      const k = 1 - Math.max(r, g, b), n = 1 - k || 1;
      const ink = [(1 - r - k) / n, (1 - g - k) / n, (1 - b - k) / n, k];
      const cov = ink.map((v, i) => dotCover(x + 0.5, y + 0.5, HALFTONE_ANGLES[i], cell, shift, v));
      const white = 255 * (1 - cov[3]);
      d[p] += (white * (1 - cov[0]) - d[p]) * mix;
      d[p + 1] += (white * (1 - cov[1]) - d[p + 1]) * mix;
      d[p + 2] += (white * (1 - cov[2]) - d[p + 2]) * mix;
    }
  }
  ctx.putImageData(img, 0, 0);
}
