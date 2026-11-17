# A Peony Just for You 🌸

A small, handcrafted digital gift: a closed peony bud rests on a deep wine-coloured
stage until she presses **“Çiçeği aç 🌸”** — then 35 original SVG petals unfold one
by one into a lush pink peony, glowing particles drift through the air, little
hearts float up in the background, and your message fades in beneath the flower.

Built with **HTML5 + CSS3 + vanilla JavaScript + SVG**. No frameworks, no runtime
dependencies, no external requests (the serif font is embedded), no audio files
(the optional music box is synthesised live with WebAudio and **never autoplays**).
The whole site is ~100 KB gzipped and deploys free on Vercel.

---

## 1. Run locally

Requires [Node.js](https://nodejs.org) 20.19+ (or 22.12+).

```bash
npm install     # installs Vite (dev tooling only)
npm run dev     # → http://localhost:5173
```

No build step is needed for development — Vite serves `index.html`, `style.css`
and `script.js` directly with hot reload.

> Tip: because the site is plain static files, any static server works too,
> e.g. `npx serve .` — Vite is only a convenience.

## 2. Build for production

```bash
npm run build     # outputs a tiny optimised bundle to dist/
npm run preview   # serve dist/ locally to double-check → http://localhost:4173
```

## 3. Upload to GitHub

```bash
git init
git add .
git commit -m "A peony just for you 🌸"
git branch -M main
# create an empty repository on github.com first, then:
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

`.gitignore` already excludes `node_modules/` and `dist/`.

## 4. Deploy on Vercel (free)

**Option A — Git integration (recommended)**

1. Go to [vercel.com](https://vercel.com) → **Add New… → Project**.
2. Import the GitHub repository you just pushed.
3. Vercel auto-detects Vite (this repo also pins it in `vercel.json`):
   - Build command: `npm run build`
   - Output directory: `dist`
4. Press **Deploy**. Every future `git push` redeploys automatically.

**Option B — Vercel CLI**

```bash
npx vercel        # first run: link/create the project, accept detected settings
npx vercel --prod # promote to production
```

The site is fully static — the free Hobby plan is more than enough.

## 5. Change the romantic message 💌

Everything she reads lives in **one clearly marked object at the top of
`script.js`** — `CONFIG`:

```js
export const CONFIG = {
  title: 'Sana Özel 🌸',
  eyebrow: 'SANA ÖZEL',
  introText: 'Senin için küçük bir sürprizim var...',
  bloomButtonText: 'Çiçeği aç 🌸',
  messageLines: [
    'Senin kadar güzel olmasa da bu şakayık senin için,',
    'Eğer bana evet dersen, baştan aşağı mutluluk olurum.',
    'Bırakırım şairliği, şairlik zaten mutsuz adam işi.',
    'Senden âlâ şiir mi var? Senin yüzünden âlâ?'
  ],
  signature: 'İyi ki varsın.',
  replayButtonText: 'Tekrar izle',
  // ...
};
```

- Edit `messageLines` — each array item becomes its own line (add or remove lines freely).
- `signature` is the large italic closing line.
- `introText`, `bloomButtonText`, `eyebrow`, `title` control the first screen and tab title.

Save, and the gift updates everywhere. No other file needs touching.

## 6. Customise the flower colours 🎨

Also inside `CONFIG` in `script.js` → `palette`. Each petal ring is
`[base, middle, tip]` — the gradient from the deep heart of a petal to its
light-kissed edge, outer ring → inner ring:

```js
palette: {
  rings: [
    ['#8f2d55', '#c65c86', '#f0b3c8'],  // outer petals
    // ... three more rings ...
    ['#ba527e', '#ea91b4', '#fce2ea']   // inner petals
  ],
  petaloid: ['#cf6f9a', '#f2b9cd', '#ffefe4'], // ruffled golden-heart petals
  stamen: { filament: '#e2ae47', anther: '#ffd267', glow: '#ffdf8f' },
  sepal: [...], leaf: [...], stem: [...], bud: [...]
}
```

Ideas: ivory peony → raise all ring colours toward `#f6e7e2`; coral peony →
shift hues toward `#d96a5f`. The SVG gradients are generated from these values,
so one edit recolours the whole flower.

**Background mood** lives in `style.css` → `:root`:

```css
--bg-hi: #3a0d24;   /* glow at the centre of the backdrop */
--bg-mid: #24071a;  /* deep wine */
--bg-lo: #13030c;   /* near-black edges */
```

**A different flower every time:** change `CONFIG.seed` (any integer) — petals,
ruffles and veins are grown from a seeded generator, so each seed is a unique
but stable bloom. `CONFIG.ringCounts` changes how many petals per layer.

## 7. Timing, music & atmosphere

Still in `CONFIG`:

- `timing` — `layerGap`, `petalGap`, `petalDuration`, `messageAt`, `heartsAt`,
  `burstsAt`… slow the bloom down for extra drama, or speed it up.
- `music: true/false` — show/hide the top-right music-box toggle. The lullaby is
  generated with WebAudio (sine plucks + soft pads + echo). It starts **only**
  when she clicks the button, and pauses when the tab is hidden.
- `particles`, `hearts` — toggle ambient dust / floating hearts.

## 8. Accessibility & quality notes

- Semantic HTML, real `<button>`s, `aria-live` message reveal, `aria-pressed`
  music toggle, visible focus rings, Turkish `lang` attribute.
- `prefers-reduced-motion` is respected: sway, tilt, cursor light and particles
  are disabled and the flower opens as a calm, quick fade.
- No horizontal scrolling on any viewport; the flower stays centred from a
  320 px phone to a 4K display.
- Zero console errors, zero network requests at runtime — it even works offline
  once loaded. Tested in headless Chromium on desktop, mobile and reduced-motion
  profiles.

## 9. Project structure

```
/
├── index.html      # semantic page: intro, stage, message, controls
├── style.css       # design tokens, layout, bloom choreography, embedded font
├── script.js       # CONFIG 💌 + SVG peony generator + sequencer + FX + music
├── package.json    # Vite scripts (dev/build/preview) — no runtime deps
├── vite.config.js  # relative base + dev-server config
├── vercel.json     # pins framework/build/output for Vercel
└── README.md
```

## 10. Credits & licence

- Typography: **Cormorant Garamond** by Christian Thalmann (Catharsis Fonts),
  SIL Open Font License 1.1 — embedded as base64 woff2 subsets (latin + latin-ext).
- The peony illustration, animation and music are original, generated in code.
- Do whatever you like with this gift. Made with care. ❤️
