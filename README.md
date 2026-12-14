# Spurgeon — Portfolio 2026

Portfolio website of **Spurgeon**, a multidisciplinary designer (and founder of GraphInk Studios) working across brand identity, film posters, ad campaigns, streetwear and digital art.

Three pages, with Spurgeon's work moving through 3D layouts (fields, rings, rolls, tilted grids, trails and reveals):

| Page | Link | What's on it |
| --- | --- | --- |
| Intro | `/#/` | Who Spurgeon is, with the work flying past |
| Work | `/#/work` | All 13 projects; each previews in its own motion layout |
| Project | `/#/work/<id>` e.g. `/#/work/alpha-dox` | Description, role, tools and the full gallery (click any image to enlarge) |
| Say hi | `/#/say-hi` | Email, socials, résumé and a note form that opens the visitor's mail app |

Built with React, framer-motion, UnoCSS (for icons) and Vite. Routing is hash-based, so the `dist/` folder works on any static host.

## Editing content

| What | Where |
| --- | --- |
| Name, role, intro, email, socials, skills, services | `src/configs/profile.ts` |
| Projects: title, category, year, description, cover, motion layout, images | `src/configs/portfolio.ts` |
| Project images | `public/work/<project>/` (`NN.jpg` full size, `NN-t.jpg` thumbnail) |
| Colours, type and layout | `src/site.css` |
| Résumé | add it as `public/resume.pdf` |

## Originals

Spurgeon's original files (PSDs and full-size exports), the `images/` folder and the reference video are kept on Google Drive, not in this repo:

**https://drive.google.com/drive/folders/1_vhqK4yu-vNcI4wxHCNWCbO66OVYCA9L**

They are listed in `.gitignore`, so they can't be committed by accident. To re-export the website images, download `Portfolio stuff/` from Drive into the project folder, then run:

```bash
python scripts/resize_images.py "Portfolio stuff" public/work manifest.json
```

then point the entries in `src/configs/portfolio.ts` at the new files.

## Code

```
src/
  App.tsx              header, navigation, page switching
  router.ts            #/ , #/work , #/work/<id> , #/say-hi
  pages/               Intro.tsx, Work.tsx, SayHi.tsx
  components/Motion.tsx  the 3D image layouts and the lightbox
  configs/             profile.ts, portfolio.ts
  site.css             all styles
```

## Usage

```bash
pnpm install
pnpm dev      # dev server with hot reloading
pnpm build    # production build → dist/
```