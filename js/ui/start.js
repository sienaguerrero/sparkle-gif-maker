'use strict';

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let last = 0;
  const glyphs = ['✦', '✧', '⋆', '★', '♥'], colors = ['#ff4fa8', '#b79bff', '#5fd6ff', '#ffd25f', '#ff8fd0'];
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.timeStamp - last < 45) return;
    last = e.timeStamp;
    const s = document.createElement('span');
    s.className = 'trail';
    s.textContent = pick(glyphs);
    s.style.left = e.clientX + 6 + 'px';
    s.style.top = e.clientY + 6 + 'px';
    s.style.color = pick(colors);
    s.style.setProperty('--dx', (Math.random() * 30 - 15).toFixed(0) + 'px');
    document.body.append(s);
    s.addEventListener('animationend', () => s.remove());
  });
}

document.fonts.addEventListener('loadingdone', () => { fontsVersion++; draw(); });
new ResizeObserver(syncSize).observe(wrap);
syncControls();
syncSize();
loadFont(S.font);
draw();
requestAnimationFrame(loop);
