# Amit Kumar Singh, portfolio

A one-page portfolio. One silver thread links six chapters, from a web above a
night city to first light. Project rules live in `CLAUDE.md`.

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
| `NEXT_PUBLIC_SITE_URL` | Canonical URL, Open Graph image, sitemap, structured data |

## Change the content

All copy and facts live in `src/data/`. Components hold none.

| File | Holds |
| --- | --- |
| `profile.ts` | Name, role, study, links, About, headings, button labels |
| `projects.ts` | The four projects. A project without a `repo` shows no code link |
| `skills.ts` | The skill groups and the current focus |

The CV is `public/Amit_Kumar_Singh_CV.pdf`.
