# Kokina Buketi

A full-viewport WebGL 2 rendering of the procedural kokina bouquet from
`kokina_bouquet.py`. The browser draws the scene from three-dimensional
surface samples, material colors and normals. The scene has no PNG or other
pre-rendered image dependency.

The web renderer includes animated light sources, drifting snow crystals,
light halos, subtle bouquet and ribbon movement, and a character-based
rendering pass. The original Python renderer remains available for reference.
The browser implementation uses sampled geometry and shader approximations
for lighting, ice and snow, so its output can differ from the Python render.

## Run

```sh
npm ci
npm run dev
```

```sh
npm run build
npm run preview
```

A WebGL 2 capable browser is required. The compressed geometry is loaded once
at startup. Reduced-motion preferences pause animation. The upper-right button
requests browser fullscreen where supported.

## Regenerate geometry

Install Python, NumPy and Pygame, then run

```sh
python export_geometry.py
```

This writes `public/bouquet-geometry.bin.gz` and `scene-points.json` from the
original scene. The binary contains packed positions, normals, material colors
and material IDs. The web renderer lives in `src/`.

## Deployment

The `geckaldim` Vercel project tracks the `geckaldim-bouquet` branch. Vite builds
the site to `dist/`.
