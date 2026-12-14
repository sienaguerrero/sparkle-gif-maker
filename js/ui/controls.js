'use strict';

const view = $('#preview'), vctx = view.getContext('2d'), wrap = $('#wrap');
let fi = 0, lastT = 0, paused = false, curW = S.w, curH = S.h, outUrl = null;
const delayCs = () => Math.max(2, Math.round(S.delay / 10));
const draw = () => render(vctx, (fi % S.frames) / S.frames);

function loop(now) {
  if (!paused && now - lastT >= delayCs() * 10) {
    lastT = now;
    fi = (fi + 1) % S.frames;
    draw();
  }
  requestAnimationFrame(loop);
}

function syncSize() {
  if (curW !== S.w || curH !== S.h) {
    for (const s of stuck) { s.x *= S.w / curW; s.y *= S.h / curH; }
    curW = S.w; curH = S.h;
  }
  if (view.width !== S.w || view.height !== S.h) { view.width = S.w; view.height = S.h; }
  const room = wrap.clientWidth - 30;
  let sc = Math.min(room / S.w, 420 / S.h);
  sc = sc >= 2 ? Math.floor(sc) : Math.min(1, sc);
  view.style.width = S.w * sc + 'px';
  view.style.height = S.h * sc + 'px';
  view.classList.toggle('px', sc >= 2);
}

const FMT = {
  scale: v => v + '%', grain: v => v + 'px', density: v => v + '%', outline: v => v ? v + 'px' : 'off',
  htDot: v => v + 'px', htMix: v => v + '%',
  amount: v => v, sSize: v => v + 'px', frames: v => v, delay: v => v + 'ms',
};
function updateOutputs() {
  for (const k in FMT) { const o = $('#o-' + k); if (o) o.textContent = FMT[k](S[k]); }
  $('#undoStick').disabled = !stuck.length;
  const u = $('#unstick');
  u.disabled = !stuck.length;
  u.textContent = stuck.length ? `unstick all (${stuck.length})` : 'unstick all';
  $('#matchPhoto').disabled = !photo;
}

function usesGlitter() {
  return isGlitter(S.fill) || isGlitter(S.border) || (S.bg === 'glitter' && isGlitter(S.bgFill));
}

function showRows() {
  $$('[data-show]').forEach(el => { el.hidden = !el.dataset.show.split(' ').includes(S.bg); });
  $('#f-glitter').hidden = !usesGlitter();
  $('#f-density').hidden = S.glitter !== 'noise';
  $('#f-dots').hidden = S.halftone === 'off';
}

function matchPreset() {
  const p = SIZES.find(s => s.w === S.w && s.h === S.h);
  return p ? p.id : 'custom';
}

function markChips(group) {
  $$(`[data-group="${group}"] .chip`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(S[group]))));
}

function syncControls() {
  $$('[data-k]').forEach(el => { el.value = S[el.dataset.k]; });
  $$('[data-group]').forEach(el => markChips(el.dataset.group));
  $('#preset').value = matchPreset();
  showRows();
  updateOutputs();
}

function loadFont(name) {
  document.fonts.load(`100px "${name}"`).then(() => { fontsVersion++; draw(); }, () => {});
}

function onChange(k) {
  if (k === 'font') loadFont(S.font);
  showRows();
  if (k === 'w' || k === 'h') $('#preset').value = matchPreset();
  updateOutputs();
  syncSize();
  draw();
}

function set(k, v) {
  S[k] = v;
  const el = $(`[data-k="${k}"]`);
  if (el) el.value = v;
}

function autoTune() {
  const m = Math.min(S.w, S.h);
  set('outline', clamp(Math.round(m / 50), 1, 5));
  set('sSize', clamp(Math.round(m * 0.16), 6, 48));
  set('grain', m < 80 ? 1 : 2);
  set('amount', clamp(Math.round(S.w * S.h / 4000), 4, 26));
}

function swatchCss(f) {
  if (f.kind === 'rainbow') return 'conic-gradient(from 30deg,#ff5fa8,#ffd25f,#8dff7a,#5fd6ff,#a77bff,#ff5fa8)';
  if (f.kind === 'chrome') return 'linear-gradient(#fff,#dfe4ec 42%,#56606f 50%,#9ba6b6 56%,#f1f4f8 80%,#aeb6c2)';
  if (f.kind === 'holo') return 'linear-gradient(135deg,#ffc9f1,#c9e9ff,#d4ffd6,#fff1c4,#e2ccff)';
  return `radial-gradient(circle at 28% 30%,#fff 0 9%,transparent 11%),radial-gradient(circle at 70% 64%,${f.light} 0 10%,transparent 12%),linear-gradient(135deg,${f.dark},${f.light} 55%,${f.dark})`;
}

function chips(group, items) {
  const box = $(`[data-group="${group}"]`);
  for (const it of items) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.v = it.v;
    if (it.swatch) {
      const sw = document.createElement('i');
      sw.className = 'sw';
      sw.style.background = it.swatch;
      b.append(sw);
    }
    b.append(it.label);
    if (it.style) b.style.cssText = it.style;
    b.addEventListener('click', () => { S[group] = it.v; markChips(group); onChange(group); });
    box.append(b);
  }
}

const fillItems = Object.entries(FILLS).map(([v, f]) => ({ v, label: f.label, swatch: swatchCss(f) }));
chips('font', FONTS.map(([v, px]) => ({ v, label: v, style: `font-family:${fontCss(v).replace(/"/g, "'")};font-size:${px}px` })));
chips('fill', fillItems);
chips('glitter', [['twinkle', '✦ twinkle'], ['noise', '▦ noise']].map(([v, label]) => ({ v, label })));
chips('halftone', [['off', 'off'], ['still', '● still'], ['drift', '⇲ drift'], ['pulse', '◉ pulse']].map(([v, label]) => ({ v, label })));
chips('effect', [['none', 'none'], ['shadow', 'shadow'], ['3d', '3D'], ['glow', 'glow']].map(([v, label]) => ({ v, label })));
chips('shape', [['twinkle', '✦ twinkle'], ['burst', '✷ burst'], ['star', '★ star'], ['heart', '♥ heart'], ['pixel', '✚ pixel'], ['mix', '✺ mix']].map(([v, label]) => ({ v, label })));
chips('sColor', [['white', 'white'], ['match', 'match fill'], ['rainbow', 'rainbow'], ['gold', 'gold'], ['pink', 'hot pink']].map(([v, label]) => ({ v, label })));
chips('where', [['all', 'all over'], ['text', 'on the text']].map(([v, label]) => ({ v, label })));
chips('bg', [['transparent', 'see-through'], ['color', 'color'], ['gradient', 'gradient'], ['glitter', 'glitter'], ['stars', 'starry night'], ['photo', 'photo']].map(([v, label]) => ({ v, label })));
chips('gradient', Object.entries(GRADIENTS).map(([v, st]) => ({ v, label: v, swatch: `linear-gradient(135deg,${st.join(',')})` })));
chips('bgFill', fillItems);
chips('fit', [['cover', 'fill'], ['contain', 'fit whole']].map(([v, label]) => ({ v, label })));

const borderSel = $('#border');
borderSel.append(new Option('none', 'none'));
for (const [v, f] of Object.entries(FILLS)) borderSel.append(new Option(f.kind === 'glitter' ? `${f.label} glitter` : f.label, v));

const presetSel = $('#preset');
for (const s of SIZES) presetSel.append(new Option(s.label, s.id));
presetSel.addEventListener('change', () => {
  const p = SIZES.find(s => s.id === presetSel.value);
  if (!p || !p.w) return;
  S.w = p.w; S.h = p.h;
  autoTune();
  syncControls();
  onChange('size');
});

$$('[data-k]').forEach(el => {
  const k = el.dataset.k, numeric = el.type === 'range' || el.type === 'number';
  el.addEventListener('input', () => {
    let v = numeric ? +el.value : el.value;
    if (el.type === 'number') {
      if (!(v >= 16 && v <= 640)) return;
      v = Math.round(v);
    }
    S[k] = v;
    onChange(k);
  });
  if (el.type === 'number') el.addEventListener('change', () => { el.value = S[k]; });
});

view.addEventListener('click', e => {
  const r = view.getBoundingClientRect();
  const x = (e.clientX - r.left) * S.w / r.width, y = (e.clientY - r.top) * S.h / r.height;
  if (e.shiftKey || e.altKey) {
    let best = -1, bd = (S.sSize * 1.2) ** 2;
    stuck.forEach((s, i) => { const d = (s.x - x) ** 2 + (s.y - y) ** 2; if (d < bd) { bd = d; best = i; } });
    if (best >= 0) stuck.splice(best, 1);
  } else {
    const t = (fi % S.frames) / S.frames;
    stuck.push(makeSparkle(x, y, Math.random, ((0.25 - t) % 1 + 1) % 1));
  }
  updateOutputs();
  draw();
});

$('#undoStick').addEventListener('click', () => { stuck.pop(); updateOutputs(); draw(); });
$('#unstick').addEventListener('click', () => { stuck = []; updateOutputs(); draw(); });
$('#shuffle').addEventListener('click', () => { S.seed = Math.random() * 1e9 | 0; draw(); });
$('#pause').addEventListener('click', e => {
  paused = !paused;
  e.currentTarget.setAttribute('aria-pressed', String(paused));
  e.currentTarget.textContent = paused ? '▶ play' : '⏸ pause';
});

$('#surprise').addEventListener('click', () => {
  const fills = Object.keys(FILLS);
  S.font = pick(FONTS)[0];
  S.fill = pick(fills);
  S.glitter = pick(['twinkle', 'twinkle', 'noise']);
  S.density = pick([25, 40, 40, 60]);
  S.halftone = Math.random() < 0.2 ? pick(['still', 'drift', 'pulse']) : 'off';
  S.effect = pick(['none', 'shadow', '3d', 'glow', 'glow']);
  S.outlineColor = pick(['#ffffff', '#ffffff', '#000000', '#ff2d95', '#6a2cff', '#00b7ff', '#ffe600']);
  S.shape = pick([...SHAPES, 'mix']);
  S.sColor = pick(['white', 'white', 'match', 'rainbow', 'gold', 'pink']);
  S.bg = pick(photo ? ['photo', 'stars', 'gradient', 'glitter', 'transparent'] : ['stars', 'gradient', 'glitter', 'transparent', 'color']);
  S.gradient = pick(Object.keys(GRADIENTS));
  S.bgFill = pick(fills.filter(f => f !== S.fill));
  S.bgColor = pick(['#ffe1f2', '#e6dcff', '#d8f3ff', '#fff6c9', '#111111']);
  S.border = Math.random() < 0.35 ? pick(fills) : 'none';
  S.where = Math.random() < 0.3 ? 'text' : 'all';
  S.seed = Math.random() * 1e9 | 0;
  syncControls();
  onChange('font');
});
