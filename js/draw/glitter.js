'use strict';

const memo = new Map();
function cached(name, deps, build) {
  const key = JSON.stringify(deps);
  const hit = memo.get(name);
  if (hit && hit.key === key) return hit.value;
  const value = build();
  memo.set(name, { key, value });
  return value;
}

function blank() {
  const c = document.createElement('canvas');
  c.width = S.w; c.height = S.h;
  return c;
}

const pool = {};
function scratch(name) {
  const c = pool[name] || (pool[name] = document.createElement('canvas'));
  if (c.width !== S.w || c.height !== S.h) { c.width = S.w; c.height = S.h; c._img = null; }
  return c;
}
const imageData = c => c._img || (c._img = c.getContext('2d').createImageData(c.width, c.height));
const fullBox = () => ({ x0: 0, y0: 0, x1: S.w, y1: S.h });

function cells(name, seed) {
  return cached('cells:' + name, [S.w, S.h, S.grain, seed], () => {
    const rnd = mulberry32(seed);
    const g = S.grain, cw = Math.ceil(S.w / g), ch = Math.ceil(S.h / g), n = cw * ch;
    const phase = new Float32Array(n), speed = new Uint8Array(n), base = new Float32Array(n), flash = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      phase[i] = rnd();
      speed[i] = 1 + (rnd() * 3 | 0);
      base[i] = rnd();
      flash[i] = rnd() < 0.07 ? 1 : 0;
    }
    return { g, cw, ch, n, seed, phase, speed, base, flash, noise: null };
  });
}

function cellNoise(c) {
  if (!c.noise) {
    const rnd = mulberry32(~c.seed);
    c.noise = new Uint8Array(c.n * NOISE_FIELDS);
    for (let i = 0; i < c.noise.length; i++) c.noise[i] = rnd() * 256;
  }
  return c.noise;
}

function noiseField(frame, frames) {
  const field = frame % NOISE_FIELDS;
  const matchesFirst = frame === frames - 1 && field === 0;
  return matchesFirst ? 1 : field;
}

function paintGlitter(img, c, f, t) {
  const d = img.data, W = img.width, H = img.height, { g, cw, ch } = c;
  const [dr, dg, db] = f.d, [lr, lg, lb] = f.l;
  const rainbow = f.kind === 'rainbow', noisy = S.glitter === 'noise', noise = noisy ? cellNoise(c) : null;
  const field = noiseField(Math.round(t * S.frames), S.frames) * c.n, dark = 1 - S.density / 100;
  for (let cy = 0; cy < ch; cy++) {
    for (let cx = 0; cx < cw; cx++) {
      const i = cy * cw + cx;
      let v, white;
      if (noisy) {
        const u = noise[field + i] / 255;
        if (u < dark) {
          v = 0.12 + 0.33 * u / dark;
          white = false;
        } else {
          const w = (u - dark) / (1 - dark);
          v = 0.55 + 0.45 * w;
          white = w > 0.88;
        }
      } else {
        const s = Math.sin(TAU * (c.speed[i] * t + c.phase[i]));
        const tw = 0.5 + 0.5 * s;
        v = 0.3 * c.base[i] + 0.7 * tw * tw;
        white = (c.flash[i] && s > 0.55) || v > 0.93;
      }
      let r, gg, b;
      if (white) {
        r = gg = b = 255;
      } else if (rainbow) {
        [r, gg, b] = hsl((cx / cw * 0.85 + cy / ch * 0.15 + t) % 1, 1, 0.28 + 0.55 * v);
      } else {
        r = dr + (lr - dr) * v; gg = dg + (lg - dg) * v; b = db + (lb - db) * v;
      }
      const x0 = cx * g, y0 = cy * g, x1 = Math.min(W, x0 + g), y1 = Math.min(H, y0 + g);
      for (let y = y0; y < y1; y++) {
        for (let x = x0, p = (y * W + x0) * 4; x < x1; x++, p += 4) {
          d[p] = r; d[p + 1] = gg; d[p + 2] = b; d[p + 3] = 255;
        }
      }
    }
  }
}

function shine(ctx, t, box) {
  const p = t / 0.6;
  if (p >= 1) return;
  const bw = Math.max(5, (box.x1 - box.x0) * 0.1), cy = (box.y0 + box.y1) / 2;
  const cx = box.x0 - bw * 2 + p * (box.x1 - box.x0 + bw * 4);
  const g = ctx.createLinearGradient(cx - bw, cy + bw * 0.7, cx + bw, cy - bw * 0.7);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.95)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

const isGlitter = key => ['glitter', 'rainbow'].includes(FILLS[key]?.kind);

function paintFill(cv, key, cellSet, t, box) {
  const ctx = cv.getContext('2d'), f = FILLS[key];
  ctx.globalCompositeOperation = 'source-over';
  if (isGlitter(key)) {
    const img = imageData(cv);
    paintGlitter(img, cellSet, f, t);
    ctx.putImageData(img, 0, 0);
    return;
  }
  ctx.clearRect(0, 0, cv.width, cv.height);
  let g;
  if (f.kind === 'chrome') {
    g = ctx.createLinearGradient(0, box.y0, 0, box.y1);
    [[0, '#ffffff'], [0.42, '#dfe4ec'], [0.5, '#56606f'], [0.56, '#9ba6b6'], [0.8, '#f1f4f8'], [1, '#aeb6c2']]
      .forEach(([o, c]) => g.addColorStop(o, c));
  } else {
    g = ctx.createLinearGradient(box.x0, box.y0, box.x1, box.y1);
    for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, rgb(hsl((i / 6 + t) % 1, 1, 0.82)));
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cv.width, cv.height);
  shine(ctx, t, box);
}
