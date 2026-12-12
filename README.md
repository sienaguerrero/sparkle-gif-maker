# Sparkle GIF Maker

Make Y2K-style glitter text and sparkle GIFs in your browser, hosted at https://blinkie.siena.codes.

Type some text, pick a font and a glitter fill, scatter twinkles over it, and save a real animated GIF. Everything happens on the page itself. Nothing is uploaded, and there is no account or watermark.

## What it does

- Glitter fills in nine colors, plus rainbow glitter, chrome with a moving shine, and holographic.
- Two kinds of glitter: twinkle, where every flake fades on its own wave, and noise, the old Photoshop trick of cycling three Add Noise fields so the specks jump every frame. The setting applies to glitter text, backgrounds, and borders. A density slider sets how much of the noise fill is light.
- A CMYK halftone dot screen over the whole picture, still or animated: drift slides the dots one cell per loop, pulse grows and shrinks them. Sliders set dot size and strength.
- Twelve fonts, an outline, and a shadow, 3D extrude, or neon glow effect.
- Sparkles (twinkle, burst, star, heart, pixel, or a mix) scattered at random, only on the text, or wherever you click.
- Backgrounds: see-through, solid color, gradient, glitter, starry night, or your own photo.
- Size presets for a 400x200 banner, a square, an icon, a 468x60 web banner, an 88x31 button, and a 150x20 blinkie.

## Run it locally

There is no build step. Open it in a browser:

```bash
open index.html
```

To have the page update each time you save HTML, CSS or JavaScript, use Vite instead. It needs Node, and a connection the first time; after that, add `--offline` after `npx` to run it without one.

```bash
npx vite@8 . --port 4245
```

The ten web fonts are woff2 files in `fonts/`, loaded by `style.css`, so the whole page works offline. Audiowide, Lobster, Monoton and Press Start 2P reserve their names under their license, so those four are the complete fonts from the google/fonts repository with nothing changed but WOFF2 compression. The other six are the Latin subsets Google Fonts serves. Chewy (Copyright (c) 2010 by Font Diner, Inc DBA Sideshow) is under the Apache License 2.0, and the other nine are under the SIL Open Font License 1.1. Each font's license text sits beside its file in `fonts/`.

## Layout

```
index.html            the page, plus the stylesheet link and one script tag per file below
style.css             the styles, plus one @font-face rule per file in fonts/
fonts/                the ten web fonts as woff2, each with its license text
js/
  helpers.js          $, clamp, color helpers, seeded random
  settings.js         fonts, fills, gradients, size presets, sparkle shapes, the settings object S
  draw/
    glitter.js        glitter and noise fields, the chrome shine, filling a shape
    text.js           text layout, the text mask, outline and effects
    background.js     backgrounds and the border
    sparkles.js       placing sparkles and drawing each shape
    halftone.js       the CMYK dot screen laid over a finished frame
    render.js         draws one frame
  gif.js              byte writer, LZW compression, median-cut palette, the GIF89a encoder
  ui/
    controls.js       the preview loop, the settings controls, surprise me
    photo.js          picking or dropping a photo
    save.js           making the GIF and the download link
    start.js          the cursor trail and the first draw
```

The scripts are plain `<script src>` tags, not modules, because browsers block modules on a page opened straight from disk. Every file shares one set of top-level names, and a file can only use, at load time, what an earlier tag declared. Keep new files in that order in `index.html`.

## How the GIF gets made

The page draws every frame to a canvas, builds one 256-color palette shared by all frames using median cut, and writes the GIF89a file itself, LZW compression included. No GIF library is involved. The animation loops without a jump because every glitter flake and sparkle follows a sine wave that completes a whole number of cycles per loop. Noise glitter cycles three random fields instead, so every frame change is a jump and the loop point is no different from any other. Halftone drift moves the dot grid exactly one cell per loop, and pulse sizes the dots on one sine wave, so both land back where they started.

## Deploys

Every push to `main` deploys to GitHub Pages through `.github/workflows/pages.yml`. It copies `index.html`, `style.css`, `js/` and `fonts/`, so a new top-level file or folder needs adding there too.
