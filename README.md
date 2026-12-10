# DUI: React interface components you can copy

DUI is a component library for websites and admin dashboards. The pieces are built with liquid glass, springs, shaders and physics. Open one, tune it, and copy the code into a React app. Or start from a daily dashboard for one of 21 industries.

Live site: [dui.nkdebugged.workers.dev](https://dui.nkdebugged.workers.dev)

By [Nitin Kanish](https://github.com/nitinkanish). Contact: [nitin.kanish@debugged-pro.com](mailto:nitin.kanish@debugged-pro.com). Source: [github.com/DebuggedPro/debugged-ui](https://github.com/DebuggedPro/debugged-ui).

Stack: Next.js 15 (App Router), TypeScript, Tailwind CSS 4 and Framer Motion. Fonts: Manrope and Geist Mono.

## See it

![DUI home. The headline reads Made to be taken apart. Live widgets sit on the right, and the page credits Nitin Kanish and Debugged Pro.](docs/screenshots/home.jpg)

![The component library. Search sits above 55 components. The first cards are the Liquid, Solid, Gaseous, Vapor, Texture and Moisture galleries.](docs/screenshots/library.jpg)

![Liquid Lens Carousel. Halden Architects is sharp in the centre while the cards on either side bend, flare and blur like thick glass.](docs/screenshots/liquid-carousel.jpg)

![Templates index. Real screenshots of the SaaS Focus plan, the e-commerce ledger and the retail board.](docs/screenshots/templates.jpg)

## What's in it

- **55 components** in eight groups: Effects, Loaders and feedback, Actions, Forms, Navigation, Overlays, Website and Admin.
- **21 industry dashboards**, each with its own day of work. Six layouts: Ledger, Queue, Board, Book, Xyroo and Focus. Appearance can switch the layout of any industry.
- A docs site with live preview, a settings panel, copy-paste source in TypeScript or JavaScript, and a Sandpack editor.
- A shadcn-compatible registry and an `llms.txt` index for AI tools.

## Run it

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # static export
npm run lint
```

`npm run gen` runs before `dev` and `build`. It writes one self-contained source file per component and per template.

## Pages

| Route | What it is |
|---|---|
| `/` | Home. A sticky hero, the component library, and the install call to action. |
| `/components` | Every component, grouped, with search, New and Favourites. |
| `/component/<id>` | Preview, Code and Live editor. Shortcuts: C copies the configured code, R resets. |
| `/templates` | The 21 industry dashboards. Each card is a screenshot of that template. |
| `/templates/<slug>` | The live dashboard, with Appearance (theme, accent, density, corners, layout) and Copy code. |
| `/docs` | Installation, usage, the registry, loaders, templates, appearance, FAQ and changelog. |
| `/r/<id>.json` | Generated shadcn registry item. |
| `/sitemap.xml`, `/robots.txt`, `/llms.txt` | Index files for search engines and AI tools. |

Search with ⌘K or Ctrl-K across components, templates and docs. An unknown path shows a custom 404.

## Components

| Group | Components |
|---|---|
| Effects | Liquid, Solid, Gaseous, Vapor, Texture and Moisture lens carousels and galleries, Magnetic Smear, Fire Cursor, Water Cursor, Ice Cursor |
| Loaders and feedback | Wave Preloader, Web Loader, Site Loader, Toast |
| Actions | Action Button, Segmented Control, Switch, Hold-to-Confirm, Quantity Stepper |
| Forms | Smart Field, Password Field, Range Slider, Merging Chips, Dropdown Select, OTP, Checkbox and Radio |
| Navigation | Glass Tab Bar, Carousel, Tabs, Accordion, Search Command Menu |
| Overlays | Dialog, Popover, Tooltip |
| Website | Sign In, Contact Form, Newsletter, Site Search, Cookie Notice, Buy Box, Checkout, Verify Code, Plan Picker |
| Admin | Team Invite, List Filters, Staff Filter, Metric Strip, Approval List, Account Settings |

Website and Admin blocks are compositions of the same controls, so one set of pieces can build a marketing page or an admin screen.

## Copy code

Copy code fills in the look you picked (Filled or Bordered) and every setting you changed. The file needs `react` and, for the animated pieces, `framer-motion`. The Liquid Lens Carousel is self-contained WebGL and does not need an extra package.

Install one component from the registry:

```bash
npx shadcn@latest add https://dui.nkdebugged.workers.dev/r/switch.json
```

`SITE_URL` in `src/lib/site.ts` is the origin used by those install commands, the registry and `llms.txt`.

## Templates

Each industry is data (`data-ops.tsx`, `data-field.tsx`) drawn by one of six frames (`frames.tsx`):

| Layout | Feels like | Opens on |
|---|---|---|
| Focus | A dark daily plan | SaaS / IT ops, logistics, school |
| Ledger | A column of numbers | E-commerce, pharmacy, fintech, agriculture |
| Board | Cards across columns | Retail, manufacturing, HR |
| Book | A day book | Hotel, construction, marketing agency, salon |
| Queue | A line of work | Clinic, real estate, CRM, auto dealership |
| Xyroo | A warm morning board | Restaurant, warehouse, gym |

Appearance settings are CSS variables, applied before the first paint. `npm run gen` also writes one copy-paste file per template.

## How the motion is built

- **Hero dot field**: a WebGL fragment shader. Dots, lines or mesh, a cursor lens, and a pulse from the Hold widget.
- **Hero widgets**: spring physics on a pointer drag, with a gravity toggle.
- **Liquid Lens Carousel**: cards slide under a WebGL lens that stays clear in the middle and bends, flares and colour-splits at the sides. A drag keeps its speed and settles on a spring.
- **Liquid Gallery**: SVG turbulence and displacement along the edge between two pictures.
- **Fire Cursor, Wave Preloader, Web Loader**: canvas.
- **Fire call to action**: canvas particles, with an optional crackle through Web Audio.
- **Small controls**: Framer Motion springs, and CSS transitions on `cubic-bezier(.3, 1.35, .5, 1)`.

## Notes

The waitlist form confirms in the browser. It has no backend. The logo, favicon and social preview live in `public/brand/`.
