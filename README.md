# Amit Kumar Singh, portfolio

A one-page portfolio built around one idea: scrolling the page follows an HTTP
request through the layers of a Django app, from the browser to the database
and back.

## Run it

Needs Node 20 or later.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run start      # serve the production build
npm run typecheck
```

The build downloads Archivo and JetBrains Mono from Google Fonts, so it needs a
network connection.

## Before you deploy

Copy `.env.example` to `.env.local`, or set the variable with your host:

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL, Open Graph image, sitemap, structured data |

## Change the content

All copy and facts live in `src/data/`. Components hold none.

| File | Holds |
| --- | --- |
| `profile.ts` | Name, study, contact links, section headings, button labels |
| `projects.ts` | The projects, their links and the sample data in the demos |
| `skills.ts` | Skills, where each was used, and the slab each one lights up |
| `requestSteps.ts` | The five steps and their code samples |

A project's `repo` or `live` link stays hidden while its value is `undefined`.

## How it fits together

- **Static first.** `page.tsx` is a server component. The page is complete
  without WebGL or motion, and code samples are highlighted at build time.
- **The stack** is described once, in `src/lib/stackGeometry.ts`. The WebGL scene
  and the SVG stand-in both read from it, so one can replace the other in place.
- **One canvas** sits fixed behind the page. Elements marked `data-stack-anchor`
  reserve space, and the stack is drawn over whichever one is in view. Three.js
  loads after the first paint, and rendering stops when nothing is visible.
- **One loop.** `gsap.ticker` runs Lenis, then ScrollTrigger, then the canvas.
  Scroll and pointer values live in `src/lib/scrollStore.ts`, not React state.
- **Reduced motion** turns off Lenis, pinning, parallax, the load sequence and the
  canvas. The five steps become a plain list.

| Tool | Owns |
| --- | --- |
| Lenis | Smooth scrolling |
| GSAP and ScrollTrigger | Pinning, the stack's timeline, heading reveals, `data-speed` parallax |
| Framer Motion | The demos and the mobile menu |
| CSS | The hero headline, so it starts with the first paint, and hover states |

In development, add `?debug` to the URL to adjust the gradient shader live.
