# Using the StyleLease design system in the app

How the design files in this folder turn into the Next.js frontend. Read this with `design-guidelines.md` (the design system's own rules) before the first UI task. Styling follows assumption A3 in `docs/DECISIONS.md`.

## The files

| File | What it is | Used for |
| --- | --- | --- |
| `tokens.json` | The design system's source of truth: colours (Light and Medium themes), type scale, spacing, radius, shadows, ornament sizes, each with a usage note | Reference |
| `tokens.css` | The same tokens as CSS variables (`--bg`, `--primary`, `--font-display`, `--space-4`, `--radius-none` ...), Light theme on `:root`, Medium on `[data-theme="medium"]` | Copy to `frontend/src/styles/tokens.css` |
| `stylelease-screens.css` | The stylesheet every design board uses (`sl.css` in the canvas). Short variable names (`--pr` = primary, `--ink`, `--mut` = ink-muted, `--alt` = surface-alt, `--gold` = accent, `--redi` = pop-red-ink, `--fd` = display font, `--fs` = sans font ...) and all screen classes: `.scr`, `.wrap`, `.sec`, `.btn .btn-p`, `.fld`, `.in`, `.card`, `.box`, `.bdg`, `.chip`, `.tbl`, `.toast`, `.modal`, `.side`, `.nav`, `.ajrak`, `.gota`, `.stripe`, `.orn`, `.ph` and others | Copy to `frontend/src/styles/stylelease.css`; build screens with these classes |
| `stylelease-components.css` | The design system's component library (`sl-` classes: `sl-btn`, `sl-input`, `sl-card` ...), the same look as packaged components | Reference for component states; the screens use `stylelease-screens.css` |
| `components/<Name>/` | README (usage rules) and `preview.html` per component: AnnouncementBar, Badge, Button, Chip, Cover, Dialog, Icons, Input, Navbar, Ornaments, ProductCard, SectionHeading | Reference |

The two variable sets hold the same values (checked when the kit was made): for example `--pr` and `--primary` are both `#8a6a55`. One screen variable has no token: `--infos` (`#e6eef7`), the background of info alerts and badges.

## Setting it up (F0)

1. Copy `tokens.css` and `stylelease-screens.css` into `frontend/src/styles/` (as `tokens.css` and `stylelease.css`). Do not edit the copied screen classes except to fix a real bug, and say so in `PROGRESS.md` if you do.
2. In `globals.css`: import Tailwind, then `tokens.css`, then `stylelease.css`. Map the tokens into the Tailwind theme (for example `--color-primary: var(--primary)`, `--font-display`, `--font-sans`, spacing) so the few Tailwind utilities you use stay on the system. Turn off Tailwind's default rounded corners and shadows by not using them; the system has square corners and one shadow (`shadow-float`).
3. Fonts: load Playfair Display (500, 600, and 500 italic) and Jost (400, 500, 600) with `next/font/google`, each with a CSS variable, and point the screen variables at them: `--fd: var(--font-playfair), Georgia, serif;` and `--fs: var(--font-jost), "Helvetica Neue", Arial, sans-serif;` (also `--font-display` and `--font-sans`). Do not load Google Fonts with a `<link>`.
4. Give the root element of every page the class `scr`, as the boards do. `.scr` is a size container: the mobile layout rules in `stylelease-screens.css` use `@container (max-width: 760px)`, so the same markup gives the 390 px layouts in the mobile boards. The classes `hide-m` and `only-m` hide or show parts on mobile.

## Building a screen

1. Open the board's PNG (`screens/png/`) to see it, and its HTML (`screens/html/`) to read the exact markup, classes, inline styles, copy and SVG icons.
2. Rebuild it as React components using the same classes and the same inline style values (the boards set some sizes and grids with `style="..."`; keep them, as Tailwind utilities or inline styles).
3. Replace the boards' inline SVG icons with the matching `lucide-react` icon (outline, stroke 1.5). The SVG paths in the HTML are Lucide paths, so the names usually match the shape (`search`, `heart`, `calendar-days`, `map-pin` ...).
4. Grey `.ph` boxes ("Model photo ...") are where uploaded photos go: render the uploaded image inside the same frame, with the gold inner line (`image-inset` 10 px). When there is no photo, keep the designed placeholder frame. Never add stock or sample photos.
5. States: every loading, empty, error and success state shown in the state sheets is built. Inline states (spinners, empty boxes, alerts `.alert .a-er/.a-wa/.a-ok/.a-in`) come from the `States` board.
6. Toasts use the `Toasts` board (`.toast` with `.t-ok`, `.t-er`, `.t-in`, `.t-wa`, `.t-fe`); dialogs use the `Modals` board (centred on web, bottom sheet on mobile, Escape closes, focus starts on the first button).
7. Accessibility as designed: real `<button>`, `<a href>`, `<label>` with `<input>`; visible focus ring (`--focus`, 2 px); icon-only buttons get `aria-label`; error messages always have an icon and words (never colour alone).

## What not to do

- No Tailwind UI kits, shadcn/ui, Material UI, Bootstrap or other component libraries.
- No new colours, fonts, radii or shadows. If a screen seems to need one, ask.
- No gradients, glows, emoji, purple, rounded cards, Urdu text, or dome and arch-shaped image frames.
- No 8th-semester elements (see `docs/PHASE-1-PLAN.md`).
