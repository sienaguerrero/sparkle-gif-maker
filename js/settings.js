'use strict';

const FONTS = [
  ['Pacifico', 16], ['Great Vibes', 19], ['Lobster', 16], ['Chewy', 16], ['Rubik Bubbles', 15], ['Bungee', 13],
  ['Audiowide', 14], ['Monoton', 15], ['Press Start 2P', 9], ['Silkscreen', 13], ['Comic Sans MS', 14], ['Impact', 15],
];

const FILLS = {
  pink:    { label: 'pink',    kind: 'glitter', dark: '#a8005a', light: '#ffc8e7' },
  purple:  { label: 'purple',  kind: 'glitter', dark: '#4a0fa8', light: '#ddc4ff' },
  blue:    { label: 'blue',    kind: 'glitter', dark: '#0a3aa0', light: '#c2e4ff' },
  aqua:    { label: 'aqua',    kind: 'glitter', dark: '#006c78', light: '#b8fff3' },
  lime:    { label: 'lime',    kind: 'glitter', dark: '#3a7600', light: '#e6ffa3' },
  gold:    { label: 'gold',    kind: 'glitter', dark: '#865200', light: '#fff1a6' },
  silver:  { label: 'silver',  kind: 'glitter', dark: '#565e6b', light: '#f5f8fc' },
  red:     { label: 'red',     kind: 'glitter', dark: '#8a0016', light: '#ffb3bb' },
  black:   { label: 'black',   kind: 'glitter', dark: '#040406', light: '#5e5e6c' },
  rainbow: { label: 'rainbow', kind: 'rainbow', dark: '#7a0aa8', light: '#ffd1f7' },
  chrome:  { label: 'chrome',  kind: 'chrome',  dark: '#4a5361', light: '#f4f7fb' },
  holo:    { label: 'holo',    kind: 'holo',    dark: '#8a6cff', light: '#ffe1fb' },
};
for (const f of Object.values(FILLS)) { f.d = hex(f.dark); f.l = hex(f.light); }

const GRADIENTS = {
  bubblegum: ['#ffd1ec', '#ffa8d9', '#cdb6ff'],
  cyber: ['#00e1ff', '#7a5cff', '#ff3dcf'],
  sunset: ['#ffe29f', '#ff9a8b', '#ff6a9f'],
  lagoon: ['#a8ffec', '#8ec5ff', '#b7a3ff'],
  slime: ['#f6ffb8', '#b8ff7a', '#5ee3c3'],
  silver: ['#ffffff', '#c9ced6', '#f1f3f7'],
};

const SIZES = [
  { id: 'banner', label: 'banner · 400×200', w: 400, h: 200 },
  { id: 'square', label: 'square · 300×300', w: 300, h: 300 },
  { id: 'icon', label: 'icon · 100×100', w: 100, h: 100 },
  { id: 'web', label: 'web banner · 468×60', w: 468, h: 60 },
  { id: 'button', label: 'button · 88×31', w: 88, h: 31 },
  { id: 'blinkie', label: 'blinkie · 150×20', w: 150, h: 20 },
  { id: 'custom', label: 'custom' },
];

const SHAPES = ['twinkle', 'burst', 'star', 'heart', 'pixel'];
const NOISE_FIELDS = 3;

const S = {
  text: 'xoxo', font: 'Pacifico', fill: 'pink', glitter: 'twinkle', density: 40, scale: 90, grain: 2, outline: 4, outlineColor: '#ffffff', effect: 'glow',
  shape: 'twinkle', sColor: 'white', amount: 18, sSize: 30, where: 'all',
  bg: 'stars', bgColor: '#ffe1f2', gradient: 'bubblegum', bgFill: 'purple', fit: 'cover', border: 'none',
  halftone: 'off', htDot: 6, htMix: 55,
  w: 400, h: 200, frames: 12, delay: 90, seed: 20021,
};

let photo = null, photoId = 0, fontsVersion = 0, stuck = [];
