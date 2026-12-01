# Ornaments

The Pakistani craft details that make StyleLease feel like a local boutique rather than a generic app. They are all drawn in the palette's own colours, and copied from the preview markup.

| Ornament | Markup | Where | Limit |
|---|---|---|---|
| Ajrak band | `svg.sl-ajrak` filled with the `sl-ajrak` pattern: red diamonds, orange and brown dots on `accent-soft`, gold rules above and below | Between major landing sections, above the footer | 3 per page |
| Gota lace | `div.sl-gota`: a 10px scalloped gold edge | Under the navbar, at the top of `surface-alt` bands | Any |
| Festive stripe | `div.sl-stripe`: 6px red, gold, orange and brown | Very top and very bottom of the page | 2 per page |
| Floral divider | `div.sl-divider` with the flower SVG (see SectionHeading) | Under section headings, top of dialogs | 1 per section |
| Jaali lattice | `svg.sl-jaali` filled with the `sl-jaali` pattern, absolutely placed behind content | Behind one hero or banner | 1 per page |
| Gold-line photo | `.sl-photo`: a 1px `accent` line inset 10px | Every product and hero photo | — |

- Define the two SVG `<pattern>`s once per page (hidden `<svg>` at the top of the body). Their fills read the colour tokens, so they follow the theme.
- Ornaments are decoration, so mark them `aria-hidden="true"`. Never put text on them.
- Don't use extra motifs (mosques, trucks, calligraphy) or Urdu text.
