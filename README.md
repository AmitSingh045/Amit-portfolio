# Amit Kumar Singh, portfolio

A one-page portfolio. One silver thread links six chapters, from a web above a
night city to first light. Each project has its own page with a working demo.
Project rules live in `CLAUDE.md`.

Built with Next.js, TypeScript, SCSS modules, Three.js with React Three Fiber,
GSAP, Framer Motion and Lenis. The spider, the webs, the city and all shaders
are made in code.

## Run it

Needs Node 20 or later.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run start      # serve the production build
npm run typecheck
```

The build downloads Anybody and Geist from Google Fonts, so it needs a network
connection. To check a build while a server is running, set `NEXT_DIST_DIR` to
another folder, such as `.next-check`.

## Before you deploy

Copy `.env.example` to `.env.local`, or set the variable with your host:

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, share images, sitemap, structured data |

On Vercel the production address is used when the variable is not set.

## Change the content

All copy and facts live in `src/data/`. Components hold none.

| File | Holds |
| --- | --- |
| `profile.ts` | Name, role, study, links, About, headings, button labels |
| `projects.ts` | The four projects. A project without a `repo` shows no code link |
| `skills.ts` | The skill groups, their places on the web, and what is true of each one |
| `demos.ts` | Copy and sample data of the four demos |

The CV is `public/Amit_Kumar_Singh_CV.pdf`. Pictures go in `public/images/`.
Drawn artwork stands in for any that is missing:

| File | Size | Status |
| --- | --- | --- |
| `amit.webp` | 800 x 1000 | in place |
| `expense-tracker-1` to `-3`, `decision-app-1` to `-3`, `task-manager-1`, `-2` | with a `-small` copy | in place |
| `blog-1.webp` | like the others | missing, the labelled `blog-recreation.webp` hangs there until it exists |

## How it is put together

| Folder | Holds |
| --- | --- |
| `src/app/` | The home page, `/projects/[slug]`, the 404 page, share images, sitemap |
| `src/components/sections/` | The chapters as plain HTML |
| `src/components/canvas/` | The one canvas behind them. It stays when the page changes |
| `src/components/demos/` | The demos |
| `src/lib/` | Everything that moves without React: spider, threads, camera route |
| `src/shaders/` | GLSL |

The words never depend on the canvas. With reduced motion, without WebGL or if
the scene fails, still drawings take its place.

The scene picks a quality level in `src/lib/quality.ts` and lowers it by itself
when frames take too long.

## Look around

- The spider follows the cursor. "Let the spider rest", at the very bottom,
  stops that, and the choice is remembered.
- The sound of the skills web is off until it is turned on.
- A tiny spider hides in one of four places on every visit.
