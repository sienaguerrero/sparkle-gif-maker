'use strict';

const tick = () => new Promise(r => setTimeout(r, 0));
const fmtKB = n => n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`;
const fileName = () => (S.text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'sparkle') + '-sparkle.gif';

$('#make').addEventListener('click', async e => {
  const btn = e.currentTarget, label = btn.textContent;
  btn.disabled = true;
  btn.textContent = '✨ baking glitter…';
  await tick();
  try {
    const c = blank(), ctx = c.getContext('2d', { willReadFrequently: true });
    const frames = [];
    for (let i = 0; i < S.frames; i++) {
      render(ctx, i / S.frames);
      frames.push(ctx.getImageData(0, 0, S.w, S.h).data);
      if (i % 4 === 3) await tick();
    }
    const blob = new Blob([encodeGif(frames, S.w, S.h, delayCs())], { type: 'image/gif' });
    if (outUrl) URL.revokeObjectURL(outUrl);
    outUrl = URL.createObjectURL(blob);
    const img = $('#out');
    img.src = outUrl;
    img.style.width = view.style.width;
    img.classList.toggle('px', view.classList.contains('px'));
    $('#dl').href = outUrl;
    $('#dl').download = fileName();
    $('#meta').textContent = `${S.w}×${S.h} · ${S.frames} frames · ${fmtKB(blob.size)}`;
    $('#result').hidden = false;
    $('#result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } finally {
    btn.disabled = false;
    btn.textContent = label;
  }
});
