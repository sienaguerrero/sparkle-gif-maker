'use strict';

function drawStars(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, S.h);
  g.addColorStop(0, '#0d0630');
  g.addColorStop(1, '#3a0d68');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S.w, S.h);
  const stars = cached('stars', [S.w, S.h, S.seed], () => {
    const rnd = mulberry32(S.seed * 17 + 3);
    return Array.from({ length: Math.round(S.w * S.h / 260) }, () => ({
      x: rnd() * S.w | 0, y: rnd() * S.h | 0, p: rnd(), sp: 1 + (rnd() * 2 | 0), big: rnd() < 0.08,
      c: ['255,190,235', '190,225,255', '255,255,255'][rnd() * 3 | 0],
    }));
  });
  for (const st of stars) {
    const v = 0.5 + 0.5 * Math.sin(TAU * (st.sp * t + st.p));
    ctx.fillStyle = `rgba(${st.c},${(0.2 + 0.8 * v).toFixed(2)})`;
    ctx.fillRect(st.x, st.y, 1, 1);
    if (st.big && v > 0.6) {
      ctx.fillRect(st.x - 1, st.y, 3, 1);
      ctx.fillRect(st.x, st.y - 1, 1, 3);
    }
  }
}

function drawPhoto(ctx) {
  const iw = photo.naturalWidth, ih = photo.naturalHeight;
  const sc = S.fit === 'cover' ? Math.max(S.w / iw, S.h / ih) : Math.min(S.w / iw, S.h / ih);
  const dw = iw * sc, dh = ih * sc;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photo, (S.w - dw) / 2, (S.h - dh) / 2, dw, dh);
}

function drawBackground(ctx, t) {
  switch (S.bg) {
    case 'color':
      ctx.fillStyle = S.bgColor;
      ctx.fillRect(0, 0, S.w, S.h);
      break;
    case 'gradient': {
      const stops = GRADIENTS[S.gradient], g = ctx.createLinearGradient(0, 0, S.w, S.h);
      stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S.w, S.h);
      break;
    }
    case 'glitter': {
      const c = scratch('bg');
      paintFill(c, S.bgFill, cells('bg', S.seed * 7919 + 2), t, fullBox());
      ctx.drawImage(c, 0, 0);
      break;
    }
    case 'stars':
      drawStars(ctx, t);
      break;
    case 'photo':
      ctx.fillStyle = S.bgColor;
      ctx.fillRect(0, 0, S.w, S.h);
      if (photo) drawPhoto(ctx);
      break;
  }
}

function borderMask() {
  return cached('ring', [S.w, S.h], () => {
    const c = blank(), x = c.getContext('2d');
    const bw = Math.max(2, Math.round(Math.min(S.w, S.h) * 0.045));
    x.beginPath();
    x.rect(0, 0, S.w, S.h);
    x.rect(bw, bw, S.w - 2 * bw, S.h - 2 * bw);
    x.fill('evenodd');
    return c;
  });
}

function drawBorder(ctx, t) {
  if (S.border === 'none') return;
  const c = scratch('border');
  paintFill(c, S.border, cells('border', S.seed * 7919 + 3), t, fullBox());
  const x = c.getContext('2d');
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(borderMask(), 0, 0);
  x.globalCompositeOperation = 'source-over';
  ctx.drawImage(c, 0, 0);
}
