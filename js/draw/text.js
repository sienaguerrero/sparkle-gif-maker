'use strict';

const measure = document.createElement('canvas').getContext('2d');
const fontCss = name => `"${name}", Verdana, sans-serif`;
const EFFECT_PAD = { none: 0, shadow: 0.06, '3d': 0.08, glow: 0.12 };
const PIXEL_FONTS = { 'Silkscreen': 8, 'Press Start 2P': 8 };
const depth = fs => Math.max(2, Math.round(fs * 0.07));
const shadowOff = fs => Math.max(1, Math.round(fs * 0.05));

function layout() {
  return cached('layout', [S.text, S.font, S.scale, S.w, S.h, S.outline, S.effect, fontsVersion], () => {
    const lines = S.text.replace(/\r/g, '').split('\n');
    if (!lines.some(l => l.trim())) return null;
    measure.font = `100px ${fontCss(S.font)}`;
    const m = lines.map(l => measure.measureText(l));
    const LH = 118;
    const asc = m[0].actualBoundingBoxAscent, desc = m[m.length - 1].actualBoundingBoxDescent;
    const blockH = (lines.length - 1) * LH + asc + desc;
    const blockW = Math.max(1, ...m.map(x => x.actualBoundingBoxLeft + x.actualBoundingBoxRight));
    const ex = EFFECT_PAD[S.effect];
    const availW = S.w * 0.92 - S.outline * 2, availH = S.h * 0.86 - S.outline * 2;
    const fit = Math.min(availW / (blockW / 100 + ex), availH / (blockH / 100 + ex)) * S.scale / 100;
    const grid = PIXEL_FONTS[S.font];
    const fs = grid && fit >= grid ? Math.floor(fit / grid) * grid : Math.max(4, Math.round(fit));
    const k = fs / 100;
    const shift = S.effect === '3d' ? depth(fs) / 2 : S.effect === 'shadow' ? shadowOff(fs) / 2 : 0;
    const top = S.h / 2 - blockH * k / 2 - shift;
    const b0 = top + asc * k;
    const pos = m.map((x, i) => ({
      x: Math.round(S.w / 2 - (x.actualBoundingBoxRight - x.actualBoundingBoxLeft) * k / 2 - shift),
      y: Math.round(b0 + i * LH * k),
    }));
    const box = { x0: S.w / 2 - blockW * k / 2 - shift, x1: S.w / 2 + blockW * k / 2 - shift, y0: top, y1: top + blockH * k };
    return { lines, font: `${fs}px ${fontCss(S.font)}`, fs, pos, box };
  });
}

const layoutDeps = L => [L.font, L.pos, L.lines, S.w, S.h];

function textMask(L) {
  return cached('mask', layoutDeps(L), () => {
    const c = blank(), x = c.getContext('2d');
    x.font = L.font;
    x.fillStyle = '#000';
    L.lines.forEach((l, i) => x.fillText(l, L.pos[i].x, L.pos[i].y));
    return c;
  });
}

function silhouette(L, color) {
  return cached('sil:' + color, [...layoutDeps(L), S.outline], () => {
    const c = blank(), x = c.getContext('2d');
    x.font = L.font;
    x.lineJoin = 'round';
    x.lineWidth = S.outline * 2;
    x.fillStyle = x.strokeStyle = color;
    L.lines.forEach((l, i) => {
      if (S.outline) x.strokeText(l, L.pos[i].x, L.pos[i].y);
      x.fillText(l, L.pos[i].x, L.pos[i].y);
    });
    return c;
  });
}

function maskPoints(L) {
  return cached('pts', layoutDeps(L), () => {
    const d = textMask(L).getContext('2d').getImageData(0, 0, S.w, S.h).data;
    const step = Math.max(1, Math.round(Math.min(S.w, S.h) / 100));
    const pts = [];
    for (let y = 0; y < S.h; y += step) {
      for (let x = 0; x < S.w; x += step) if (d[(y * S.w + x) * 4 + 3] > 128) pts.push([x, y]);
    }
    return pts;
  });
}

function drawText(ctx, t) {
  const L = layout();
  if (!L) return;
  const f = FILLS[S.fill];
  if (S.effect === '3d') {
    const sil = silhouette(L, rgb(f.d.map(v => v * 0.5)));
    for (let k = depth(L.fs); k >= 1; k--) ctx.drawImage(sil, k, k);
  } else if (S.effect === 'shadow') {
    const o = shadowOff(L.fs);
    ctx.globalAlpha = 0.5;
    ctx.drawImage(silhouette(L, '#2a0a45'), o, o);
    ctx.globalAlpha = 1;
  } else if (S.effect === 'glow') {
    const gc = rgb(f.kind === 'glitter' ? f.l : [255, 150, 215]);
    const sil = silhouette(L, gc);
    ctx.shadowColor = gc;
    ctx.shadowBlur = Math.max(3, L.fs * 0.2);
    ctx.drawImage(sil, 0, 0);
    ctx.drawImage(sil, 0, 0);
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'rgba(0,0,0,0)';
  }
  if (S.outline) ctx.drawImage(silhouette(L, S.outlineColor), 0, 0);
  const c = scratch('text');
  paintFill(c, S.fill, cells('text', S.seed * 7919 + 1), t, L.box);
  const x = c.getContext('2d');
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(textMask(L), 0, 0);
  x.globalCompositeOperation = 'source-over';
  ctx.drawImage(c, 0, 0);
}
