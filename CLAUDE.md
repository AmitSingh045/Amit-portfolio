# One Thread: rules for this project

Portfolio of Amit Kumar Singh. One silver thread, spun by a small mechanical
spider, links six chapters: opening, hero (living web), about (spider sense),
projects (city swing into four comic universes), skills (playable web),
contact (the catch, at dawn). It must feel like one camera move, not six demos.

Work on the branch `one-thread`, one phase at a time: build, look at real
screenshots, commit, report in 3 to 5 lines, then wait for "next".
Phases: 1 foundation, 2 threads, 3 spider and opening, 4 city swing and images,
5 universes and demos, 6 skills and contact, 7 polish.
No `TODO`, stub or "rest stays the same" in the code.

## Originality
- Webs, threads, swinging, night cities, comic printing, danger-sense. Never
  Spider-Man or any Marvel character, mask, suit, emblem, name, quote, font or
  sound. No swinging human figure: the camera swings.
- The spider is an original machine: a body like a camera lens, eight thin
  jointed legs in dark metal, one blue light. Curious, never frightening.
- Geometry and shaders are made in code. No downloaded models, no web images.

## Facts
- All copy lives in typed files in `src/data/`. Components hold none.
- Use only facts already there. No invented metrics, clients, jobs or awards.
- Never claim Spring Boot, Hibernate or any Java framework. No project is a Java
  project. No OCR or AI in Expense Tracker. No skill levels, bars or ratings.
- Never show the phone number. Django Blog has no public repo, so no link.
- Screenshots are real captures of the real apps with made-up data, taken
  outside this folder, and only after asking. Missing image: use the artwork.

## Look
- Colours: night #07080D, steel #11141D, line #2A3040, silk #EEF1F6,
  mist #A3ABBA, blood #C81E36 (fills with white text), flare #FF5468 (red text),
  volt #4D8DFF (spider light, focus, links). Add no others.
- Red is tension, blue is awareness. Most of each screen stays night. No
  gradient blobs, no glass cards, no grid of identical rounded boxes.
- Anybody (width axis) for display, narrow when pulled and wide when released.
  Geist for text, Geist Mono for real code only. Nothing below 14px.
- Sentence case. No terminal labels, no `//`, no small label above headings.
- Angled cut corners on surfaces, 4px radius on controls.

## Motion and stack
- Next.js App Router, strict TypeScript, SCSS modules, Three.js with React Three
  Fiber, GSAP, Framer Motion, Lenis. No Tailwind, UI kit, physics library,
  `locomotive-scroll` or major upgrades. Remove unused packages.
- Lenis: smooth scroll on `gsap.ticker`. GSAP: chapter timelines, camera, pins.
  Framer Motion: demos, menu, forms. `useFrame`: ropes, spider, panels, rain.
- One property on one element has one owner. Scroll, pointer and tension live in
  refs or one small store, never in React state per frame.
- One canvas behind the HTML. Mount the current chapter and the next only.
- Never hijack scroll. Pins under 400vh, projects up to 600vh. Horizon within
  6 degrees. System cursor always visible.
- Reduced motion: one still per chapter, short fades, everything reachable.

## Quality
- First-load JS under 220 kB gzipped, 3D loaded after first paint, LCP under
  2.5s, CLS under 0.05, 60fps laptop, 30fps mid-range Android.
- Tiers: high (dpr 1.75), medium (1.25, no post), low and phones (1), no WebGL
  (the SVG webs). Stop when the tab is hidden, dispose when a chapter leaves.
- Every word is real HTML, canvas `aria-hidden`, full keyboard use, 2px volt
  focus ring, skip link, 4.5:1 contrast, 44px targets, nothing hover-only.
- Check 390, 768, 1366x768 and 1920 wide, reduced motion and WebGL off.
- Set `NEXT_DIST_DIR=.next-check` for check builds while a server is running.
