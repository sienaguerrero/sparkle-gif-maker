'use strict';

function render(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'rgba(0,0,0,0)';
  ctx.clearRect(0, 0, S.w, S.h);
  drawBackground(ctx, t);
  drawText(ctx, t);
  drawBorder(ctx, t);
  for (const s of sparkles()) drawSparkle(ctx, s, t);
  for (const s of stuck) drawSparkle(ctx, s, t);
  halftone(ctx, t);
}
