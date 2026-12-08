# DUI

Interfaces you can feel. A component library for websites and admin screens, built with shaders, springs, and physics. Copy a component and ship it.

By [Nitin Kanish](https://github.com/nitinkanish). Contact: [nitin.kanish@debugged-pro.com](mailto:nitin.kanish@debugged-pro.com).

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

| Route | What it is |
|---|---|
| `/` | Home: sticky hero with the WebGL dot field, spring widgets, the fire call to action, then the component library. Search with the `/` key, filter by category, like and share a card. |
| `/component` | An unknown component shows “That component was not found”. `?c=<id>` redirects to `/component/<id>`. |
| `/component/<id>` | A live stage, the settings sidebar, Copy as Filled or Bordered, and Copy code. Keyboard shortcuts: C, R, and S. |
| `/templates` | Daily SOP dashboard templates for 21 industries, with a preview card for each. |
| `/templates/<slug>` | A live dashboard with Appearance settings (Light, Dark or System, colour themes, accent, density, corners) and Copy code. |
| `/docs` | Docs for the loaders, the templates, the SOP data model and the themes. |
| any other path | A custom 404 page. |
| (overlay) | The “Get early access” waitlist, opened from the nav and the call-to-action buttons. |

## Components

| Route | Name | Category |
|---|---|---|
| `/component/liquid-gallery` | Liquid Gallery | Media |
| `/component/wave-preloader` | Wave Preloader | Feedback |
| `/component/magnetic-smear` | Magnetic Smear | Effects |
| `/component/fire-cursor` | Fire Cursor | Effects |
| `/component/web-loader` | Web Loader | Feedback |
| `/component/site-loader` | Site Loader (full-screen preloader, spinners, skeletons) | Feedback |
| `/component/glass-tab-bar` | Glass Tab Bar | Navigation |
| `/component/smart-field` | Smart Field | Forms |
| `/component/carousel` | Carousel | Navigation |
| `/component/dialog` | Dialog | Overlays |
| `/component/toast` | Toast | Feedback |
| `/component/action-button` | Action Button | Actions |
| `/component/segmented-control` | Segmented Control | Actions |
| `/component/password-field` | Password Field | Forms |
| `/component/tabs` | Tabs | Navigation |
| `/component/switch` | Switch | Actions |
| `/component/accordion` | Accordion | Navigation |
| `/component/range-slider` | Range Slider | Forms |
| `/component/hold-to-confirm` | Hold-to-Confirm Button | Actions |
| `/component/quantity-stepper` | Quantity Stepper | Actions |
| `/component/merging-chips` | Merging Chips | Forms |
| `/component/popover` | Popover | Overlays |
| `/component/select` | Dropdown Select | Forms |
| `/component/otp` | OTP Code Input | Forms |
| `/component/checkbox-radio` | Checkbox and Radio | Forms |
| `/component/command-menu` | Search Command Menu | Navigation |
| `/component/tooltip` | Tooltip | Overlays |
| `/component/sign-in` | Sign In | Forms |
| `/component/contact-form` | Contact Form | Forms |
| `/component/team-invite` | Team Invite | Forms |
| `/component/buy-box` | Buy Box | Actions |
| `/component/checkout` | Checkout | Forms |
| `/component/verify-code` | Verify Code | Forms |
| `/component/list-filters` | List Filters | Navigation |
| `/component/plan-picker` | Plan Picker | Actions |
| `/component/account-settings` | Account Settings | Forms |

Sign in, contact, invite, checkout, verify, filters, plans, buy box, and account settings are compositions of the existing controls, so the same pieces can build a site page or an admin screen.

## Copy code

`npm run gen` (also run automatically before `dev` and `build`) reads the page components in `src/components/demos/page-*.tsx` plus `page.css`, and writes one self-contained TSX file per component to `src/generated/sources/<id>.tsx.txt`. Copy code fills in the chosen look (Filled or Bordered) and every sidebar setting you changed. The copied file needs only `react` and `framer-motion`.

Shape and colour settings become CSS variables on the stage. The rest are read by the components through a settings context.

## Templates and docs

`/templates` has a daily SOP dashboard for each of 21 industries: SaaS / IT ops, e-commerce, retail, restaurant, hotel, healthcare clinic, pharmacy, manufacturing, logistics / fleet, warehouse, construction, real estate, fintech / banking, school, HR, CRM / sales, marketing agency, gym, salon / spa, auto dealership and agriculture. They share one shell (`src/components/templates/sop.tsx`) built from DUI components, with two layouts: **Xyroo** (the warm board) and **Focus** (`focus.tsx`, a dark daily plan with a timeline, glowing widgets and many DUI components). SaaS / IT ops, CRM / sales, marketing agency, healthcare clinic, manufacturing, logistics / fleet and school open in Focus by default, and Appearance › Layout switches any template, so each industry is only data (`data-ops.tsx`, `data-field.tsx`, typed by `model.tsx`). Appearance settings are CSS variables applied before the first paint (`theme.tsx`, `look.tsx`). `npm run gen` also writes one copy-paste file per template to `src/generated/templates/<slug>.tsx.txt`.

Read the full guide at [`/docs`](src/app/docs/page.tsx): Site Loader props and usage, the templates, the Focus layout and their data model, adding or customising an industry, the theme tokens and adding a theme, and how to copy a template.

## How the animations are built

- **Hero dot field** (`src/components/DotField.tsx`): a custom WebGL fragment shader. It draws dots, lines, or mesh, has a cursor lens, pushes away from the panels, and adds waves and a pulse ring from the Hold widget. The density stepper uses cells of 28/22/17/13/10. The light switch flips `data-up-theme`.
- **Widgets** (`Hero.tsx`): spring physics run in rAF, with pointer drag and a gravity toggle. On phones they sit in a 2-column grid.
- **Scroll hand-over**: the hero is sticky inside a wrapper of height H + 0.7·VH. As you scroll, it fades, scales by `1 − 0.04e`, and moves up 28px. The library rises 56px as it fades in, and the nav turns frosted (`upn--solid`).
- **Fire call to action** (`FireButton.tsx`): a canvas particle system behind the button on hover, with an optional crackle sound through WebAudio.
- **Logo**: the DUI monogram only. On hover the dot bounces and the letters flex with the `upl-dot` and `upl-wave` keyframes.
- **Cards, chips, buttons**: CSS transitions on the `--up-ease` curve, `cubic-bezier(.3,1.35,.5,1)`.
- **Waitlist modal and component demos**: Framer Motion springs and `layoutId` markers (tabs, segmented control, radio, command menu). The Liquid Gallery uses SVG feTurbulence and feDisplacementMap. Fire Cursor, Wave Preloader, and Web Loader use canvas.

## Notes

- The waitlist has no backend. The form shows a success message in the browser. The waitlist count is fixed in the code, and the “here now” count is simulated.
- Images, the logo, the favicon, and the social preview live in `public/`.
