# Dhruv Gohel (DG.) — Interactive 3D Data Science Portfolio

An interactive Three.js + React + Tailwind CSS portfolio featuring a custom GLSL ocean & atmospheric sky dome, Day/Night mode transitions, a morphing concentric-ring to 3D panoramic project gallery, an interactive 3D character on a rocky island, and adaptive GPU performance scaling.

## Features
- **3D Concentric Ring → Island Gallery:** Scroll or click to fly from an overhead dual-ring showcase down to a 3D island panoramic gallery.
- **Interactive 3D Character:** Click the character to trigger a jump, one-hand wave, and `"Hii! 👋"` speech bubble.
- **Day & Night Mode:** Smoothly interpolates sky dome, sun/moon reflections, shoreline foam, lighting, and HUD contrast.
- **Detailed GLSL Ocean & Sky Blend:** Multi-swell Gerstner waves, analytic-derivative micro-ripples, Fresnel sky reflections, and seamless horizon mist.
- **Data Science Modules:** Includes an **About Me** modal (skills, focus areas, 60-day build sprint), coding platform links (LinkedIn, GitHub, Kaggle, LeetCode, HackerRank), project case study modal, and contact dialog.
- **Low-GPU & Vercel Ready:** Automatic GPU tier detection, rolling FPS auto-scaling, 2D fallback if WebGL is unavailable, Rollup chunk splitting, lazy-loaded modals, and `vercel.json` caching headers.

## Customize
Edit [`src/data/projects.js`](src/data/projects.js) to update `SITE_CONFIG` (bio, email, social/coding links) and `PROJECTS`.

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
```
