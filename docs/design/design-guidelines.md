> **Kit note.** This is the design system's own README, copied unchanged from the "StyleLease" design system (https://claude.ai/artifact/1vzPYtWZBanHHb4Jy6kTVi). In this kit, `components/bundle.css` is `stylelease-components.css`, and `tokens.css` was generated from `tokens.json`. The screens it says are "not yet designed" have since been designed: see `docs/SCREENS.md`. How to use all of this in the Next.js app: `implementation.md`.

# StyleLease

Designer outfits for every occasion, rented. StyleLease is a women's clothing rental platform for Pakistan, focused on mehndi, baraat, valima, Eid and party wear. The look is a warm ivory boutique with Pakistani craft details: ajrak block-print bands, gota lace edges, floral dividers, and a flash of ajrak red and saffron orange.

The rules for every screen are below. Tokens live in `tokens.json`, shared component styles in `components/bundle.css`, and every component has a live preview.

## Principles

1. **The clothes are the colour.** The UI stays ivory, white and soft brown so real model photos lead. Red and orange are small pops, not fills.
2. **Crafted, not app-like.** Corners are square (`radius-none`). Cards use a thin double frame instead of rounded boxes and drop shadows. Images carry a gold inner line.
3. **Festive in the details.** Use ajrak bands to separate big sections, gota lace under the navbar and above alternate bands, and a flower ornament under centred section headings.
4. **Plain, honest words.** Write "Rent for 3 days" and "Deposit returned after pickup". Avoid hype.

## Colour

| Role | Token | Light | Use |
|---|---|---|---|
| Page | `bg` | #FBF8F3 | Background behind everything |
| Card / nav | `surface` | #FFFFFF | Cards, inputs, dialogs |
| Band | `surface-alt` | #F5EFE6 | Alternate sections, footer, photo placeholders |
| Text | `ink` | #4A3B32 | All headings and body text |
| Secondary text | `ink-muted` | #7A6A5E | Meta, helper text |
| Main action | `primary` | #8A6A55 | Rent Now, Confirm Booking |
| Gold | `accent` | #C9A873 | Lace, lines, ajrak dots (decoration only) |
| Ajrak red | `pop-red` / `pop-red-ink` | #C8453A / #A8352B | Ornaments / text and festive fills |
| Saffron | `pop-orange` / `pop-orange-ink` | #E07B39 / #A34A14 | Stripe and dots / offer text |

Rules:
- Use one `primary` button per section. Secondary actions are outlined in `primary`. Use the red `pop-red-ink` button only for festive offers (Eid Sale, Wedding Week).
- `accent`, `pop-red` and `pop-orange` are decorative and never used for text. For text, use their `-ink` versions.
- Text on `accent-soft` uses `ink`, not `primary`, which is too low in contrast there.
- `error` (#B3261E) is close to festive red, so error messages always come with an icon and words.
- The **Medium** theme is the same system with slightly richer browns, if Light ever feels too pale.

## Typography

- Headings use **Playfair Display** 600 (`display`), and everything else uses **Jost** (`sans`). Both are free on Google Fonts:
  `https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;1,500&family=Jost:wght@400;500;600&display=swap`
- Headings use sentence case. Buttons, nav links and kickers are uppercase with letter-spacing (`button`, `kicker`).
- Centre section headings, with a red `kicker` above and a floral divider below.
- Format prices as `PKR 4,500 / 3 days`, with the retail price struck through in `ink-muted`.

## Cultural details

These are all in the **Ornaments** component:
- **Ajrak band:** a 30px block-print strip of diamonds and dots in brown, red, orange and gold. Use it between major sections and above the footer. Use at most 3 per page.
- **Gota lace:** a 10px scalloped gold edge. Put it under the navbar and at the top of alternate bands.
- **Festive stripe:** a 6px red, gold, orange and brown stripe at the very top and bottom of the page.
- **Floral divider:** a red four-petal flower between two gold rules, under section headings and at the top of dialogs.
- **Jaali lattice:** optional faint interlocking circles in gold, behind one hero area at most.
- **Gold-line image:** a 1px gold line inset 10px inside every product and hero photo.

## Iconography

- Use **Lucide** icons (`lucide-react`), outline only, 1.5px stroke, 20px in the nav and 24px in feature rows. The colour is `primary`. A liked heart is filled `pop-red`.
- Core set: `search`, `heart`, `shopping-bag`, `user`, `calendar-days`, `ruler`, `truck`, `rotate-ccw`, `shield-check`, `sparkles`, `shirt`, `map-pin`, `credit-card`, `star`, `sliders-horizontal`, `menu`, `x`.

## Layout

- Spacing is on a 4px base (`space-1` … `space-24`). Max content width is 1240px, with `space-8` side padding (16px on mobile).
- The product grid is 4 columns on desktop and 2 on mobile, with a `space-6` gap. Images are 3:4 portrait, and hero images 4:5.
- Sections are `space-16` tall on desktop and `space-12` on mobile, alternating `bg` and `surface-alt`.
- The only drop shadow is `shadow-float`, for dialogs and dropdowns.

## Imagery and content

- Use real model photos only, with no illustrations or AI-looking figures. Put the landing hero in a runway-style video or a model carousel.
- Name outfits by occasion and fabric: "Mehndi Gharara Set, Size M, Organza".
- Always show the rental period, the deposit and the delivery city near the price.
- Don't use Urdu text in the UI. The English copy carries the brand.

## Components

| Group | Components |
|---|---|
| Actions | Button |
| Forms | Input, Chip |
| Display | Badge, ProductCard |
| Feedback | Dialog |
| Navigation | AnnouncementBar, Navbar |
| Layout | SectionHeading |
| Patterns | Ornaments |
| Foundations | Icons |

All the component styles are plain CSS classes with the `sl-` prefix in `components/bundle.css`. Load `tokens.css` and then `bundle.css`, and copy the markup from each component's preview.

## Not yet designed

Page layouts (landing, catalog, product, checkout, dashboard) will be designed later as screens. The landing page should **not** use the generic "big image on the right, headline on the left" hero.
