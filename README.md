# Debugged UI

A Next.js rebuild of [uipeak.io](https://uipeak.io/) that copies its layout, text, hover effects and animations, on desktop, tablet and mobile.

Stack: Next.js 15 (App Router) + TypeScript + Tailwind CSS 4 + Framer Motion. Fonts: Manrope and Geist Mono through `next/font/google`.

## Run it

```bash
npm install
npm run dev            # http://localhost:3000
# or a production build
npm run build && npm start
npm run lint
```

## Pages

The original site's sitemap lists only `/` and `/component`. Each component lives on `/component?c=<id>`. In this rebuild each one is a static route, and the old `?c=` links redirect to it.

| Route | What it is |
|---|---|
| `/` | Home: sticky hero with the WebGL dot field, 6 draggable spring widgets, the fire CTA and social proof. It scrolls into the component library (search with the `/` key, category chips, cards with like and share, an empty state and the footer). |
| `/component` | Without `?c=`, it shows the original's "That component was not found" state. With `?c=<id>`, it redirects to `/component/<id>`. |
| `/component/<id>` | 26 component pages. Each has a live stage, the settings sidebar, the Copy as Filled/Bordered option, a "Where to paste" popover, Copy code (every component is free: it copies a working React/TSX component with your chosen look and settings baked in), the C/R/S keyboard shortcuts and a mobile layout. |
| any other path | A custom 404 page. |
| (overlay) | The "Get early access" waitlist modal, opened from the nav and from the CTAs. |

Component pages:

| Route | Name | Category | Tier |
|---|---|---|---|
| `/component/liquid-gallery` | Liquid Gallery | Media | Free |
| `/component/wave-preloader` | Wave Preloader | Feedback | Free |
| `/component/magnetic-smear` | Magnetic Smear | Effects | Free |
| `/component/fire-cursor` | Fire Cursor | Effects | Free |
| `/component/web-loader` | Web Loader | Feedback | Free |
| `/component/glass-tab-bar` | Glass Tab Bar | Navigation | Free |
| `/component/smart-field` | Smart Field | Forms | Free |
| `/component/carousel` | Carousel | Navigation | Free |
| `/component/dialog` | Dialog | Overlays | Free |
| `/component/toast` | Toast | Feedback | Free |
| `/component/action-button` | Action Button | Actions | Free |
| `/component/segmented-control` | Segmented Control | Actions | Free |
| `/component/password-field` | Password Field | Forms | Free |
| `/component/tabs` | Tabs | Navigation | Free |
| `/component/switch` | Switch | Actions | Free |
| `/component/accordion` | Accordion | Navigation | Free |
| `/component/range-slider` | Range Slider | Forms | Free |
| `/component/hold-to-confirm` | Hold-to-Confirm Button | Actions | Free |
| `/component/quantity-stepper` | Quantity Stepper | Actions | Free |
| `/component/merging-chips` | Merging Chips | Forms | Free |
| `/component/popover` | Popover | Overlays | Free |
| `/component/select` | Dropdown Select | Forms | Free |
| `/component/otp` | OTP Code Input | Forms | Free |
| `/component/checkbox-radio` | Checkbox and Radio | Forms | Free |
| `/component/command-menu` | Search Command Menu | Navigation | Free |
| `/component/tooltip` | Tooltip | Overlays | Free |

## Copy code

Every component is free. `npm run gen` (also run automatically before `dev` and `build`) reads the page components in
`src/components/demos/page-*.tsx` plus `page.css`, and writes one self-contained TSX file per component to
`src/generated/sources/<id>.tsx.txt`: the component, every helper it uses, its imports and only the CSS rules it needs.
Copy code fills in the chosen look (Filled/Bordered) and every sidebar setting you changed. The copied file needs only
`react` and `framer-motion`.

All sidebar settings change the live demo: shape and colour settings become CSS variables on the stage, the rest are read
by the components through a settings context.

## How the animations are built

- **Hero dot field** (`src/components/DotField.tsx`): a custom WebGL fragment shader. It draws dots, lines or mesh, has a cursor lens, pushes away from the panels, and adds waves and a pulse ring from the Hold widget. The density stepper uses cells of 28/22/17/13/10. The light switch flips `data-up-theme`.
- **Widgets** (`Hero.tsx`): spring physics run in rAF, with pointer drag and a gravity toggle. On phones they sit in a 2-column grid.
- **Scroll hand-over**: the hero is sticky inside a wrapper of height H + 0.7·VH. As you scroll, it fades, scales by `1 − 0.04e` and moves up 28px. The library rises 56px as it fades in, and the nav turns frosted (`upn--solid`).
- **Fire CTA** (`FireButton.tsx`): a canvas particle system behind the button on hover, with an optional crackle sound through WebAudio.
- **Logo**: an SVG split into wave, dot and word. On hover it plays the `upl-wave`, `upl-dot` and `upl-write` keyframes.
- **Cards, chips, buttons**: CSS transitions on the `--up-ease` curve, `cubic-bezier(.3,1.35,.5,1)`.
- **Waitlist modal and component demos**: Framer Motion springs and `layoutId` markers (tabs, segmented, radio, command menu). The Liquid Gallery uses SVG feTurbulence/feDisplacementMap. Fire Cursor, Wave Preloader and Web Loader use canvas.

## Known differences

- The components are my own code, tuned frame by frame against the originals (see `uipeak-next-shots/motion/`). The original component code (and the paywalled Pro code) was not copied, so motion is close but not byte-identical.
- The waitlist has no backend: the form only shows a success message in the browser. The waitlist count (258) is fixed in the code and the "here now" count is simulated. Copy counts are static numbers.
- The original's ASCII style mode is not recreated.
- The original's library grid is an iframe. Here it is rendered inline, so the spacing can be off by a few pixels.

## Assets

All images, the logo, the favicon and the OG image were downloaded from the original site into `public/`. There are no placeholders.

Reference crawl: `/workspace/uipeak-next-ref/`. Side-by-side screenshots: `/workspace/uipeak-next-shots/`.
