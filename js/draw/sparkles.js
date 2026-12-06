'use strict';

function makeSparkle(x, y, rnd, phase) {
  return {
    x, y, phase, sz: 0.6 + rnd() * 0.8, mixType: SHAPES[rnd() * SHAPES.length | 0],
    rot: (rnd() - 0.5) * 0.4, dir: rnd() < 0.5 ? -1 : 1, hue: rnd(),
  };
}

function sparkles() {
  const onText = S.where === 'text' ? layout() : null;
  const deps = [S.seed, S.amount, S.sSize, S.w, S.h, S.where, onText && layoutDeps(onText)];
  return cached('sparkles', deps, () => {
    const pts = onText ? maskPoints(onText) : null;
    const rnd = mulberry32(S.seed * 31 + 5);
    const out = [];
    for (let i = 0; i < S.amount; i++) {
      let x, y;
      if (pts && pts.length) {
        [x, y] = pts[rnd() * pts.length | 0];
      } else {
        const pad = Math.min(S.sSize * 0.35, Math.min(S.w, S.h) * 0.2);
        x = pad + rnd() * (S.w - 2 * pad);
        y = pad + rnd() * (S.h - 2 * pad);
      }
      out.push(makeSparkle(x, y, rnd, (i / S.amount + rnd() * 0.2) % 1));
    }
    return out;
  });
}

function sparkleLook(s) {
  const f = FILLS[S.fill];
  switch (S.sColor) {
    case 'match': return [rgb(f.l), rgb(f.d)];
    case 'rainbow': return [rgb(hsl(s.hue, 1, 0.8)), rgb(hsl(s.hue, 1, 0.6))];
    case 'gold': return ['#fff6b8', '#ffb300'];
    case 'pink': return ['#ffe0f1', '#ff2d95'];
    default: return ['#ffffff', rgb(f.l)];
  }
}

function twinklePath(ctx, r) {
  const c = r * 0.14;
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(c, -c, r, 0);
  ctx.quadraticCurveTo(c, c, 0, r);
  ctx.quadraticCurveTo(-c, c, -r, 0);
  ctx.quadraticCurveTo(-c, -c, 0, -r);
  ctx.closePath();
}

function starPath(ctx, radii, n) {
  for (let j = 0; j < n; j++) {
    const a = j / n * TAU - Math.PI / 2, rad = radii[j % radii.length];
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
}

function heartPath(ctx, r) {
  const k = r * 0.9;
  ctx.moveTo(0, 0.75 * k);
  ctx.bezierCurveTo(-0.1 * k, 0.6 * k, -k, 0.1 * k, -k, -0.35 * k);
  ctx.bezierCurveTo(-k, -0.85 * k, -0.3 * k, -k, 0, -0.5 * k);
  ctx.bezierCurveTo(0.3 * k, -k, k, -0.85 * k, k, -0.35 * k);
  ctx.bezierCurveTo(k, 0.1 * k, 0.1 * k, 0.6 * k, 0, 0.75 * k);
  ctx.closePath();
}

function pixelSparkle(ctx, s, k, size, core, glow) {
  const u = Math.max(1, Math.round(size / 9));
  const arm = Math.round(k * 3);
  const ox = Math.round(s.x - u / 2), oy = Math.round(s.y - u / 2);
  const block = (dx, dy) => ctx.fillRect(ox + dx * u, oy + dy * u, u, u);
  ctx.fillStyle = glow;
  for (let i = 2; i <= arm; i++) { block(i, 0); block(-i, 0); block(0, i); block(0, -i); }
  if (arm >= 3) { block(1, 1); block(-1, 1); block(1, -1); block(-1, -1); }
  ctx.fillStyle = core;
  block(0, 0);
  if (arm >= 1) { block(1, 0); block(-1, 0); block(0, 1); block(0, -1); }
}

function drawSparkle(ctx, s, t) {
  const k = Math.sin(TAU * (t + s.phase));
  if (k <= 0.02) return;
  const type = S.shape === 'mix' ? s.mixType : S.shape;
  const size = S.sSize * s.sz;
  const [core, glow] = sparkleLook(s);
  if (type === 'pixel') { pixelSparkle(ctx, s, k, size, core, glow); return; }
  const r = size / 2 * Math.pow(k, 0.75);
  ctx.save();
  ctx.translate(s.x, s.y);
  if (type !== 'heart') ctx.rotate(s.rot + s.dir * t * TAU / (type === 'star' ? 5 : 4));
  ctx.fillStyle = core;
  ctx.shadowColor = glow;
  ctx.shadowBlur = Math.max(2, r * 0.8);
  ctx.beginPath();
  if (type === 'twinkle') twinklePath(ctx, r);
  else if (type === 'burst') starPath(ctx, [r, r * 0.12, r * 0.5, r * 0.12], 16);
  else if (type === 'star') starPath(ctx, [r, r * 0.45], 10);
  else heartPath(ctx, r);
  ctx.fill();
  if (type === 'twinkle' || type === 'burst') {
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0.6, r * 0.14), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
