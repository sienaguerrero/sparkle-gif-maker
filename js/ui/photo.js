'use strict';

function loadPhoto(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const img = new Image();
  img.onload = () => {
    photo = img;
    photoId++;
    S.bg = 'photo';
    markChips('bg');
    onChange('bg');
  };
  img.src = URL.createObjectURL(file);
}
$('#pickPhoto').addEventListener('click', () => $('#photoIn').click());
$('#photoIn').addEventListener('change', e => loadPhoto(e.target.files[0]));
$('#matchPhoto').addEventListener('click', () => {
  if (!photo) return;
  const k = 400 / Math.max(photo.naturalWidth, photo.naturalHeight);
  S.w = clamp(Math.round(photo.naturalWidth * k), 16, 640);
  S.h = clamp(Math.round(photo.naturalHeight * k), 16, 640);
  syncControls();
  onChange('w');
});
wrap.addEventListener('dragover', e => { e.preventDefault(); wrap.classList.add('drop'); });
wrap.addEventListener('dragleave', () => wrap.classList.remove('drop'));
wrap.addEventListener('drop', e => {
  e.preventDefault();
  wrap.classList.remove('drop');
  loadPhoto(e.dataTransfer.files[0]);
});
