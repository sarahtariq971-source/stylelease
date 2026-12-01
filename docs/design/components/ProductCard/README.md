# ProductCard

An outfit tile for the catalog grid. It has a double-line frame, a 3:4 photo with a gold inner line, and centred text below.

- The consumer provides: a photo (`<img>` inside `.sl-photo`), one badge, the wishlist state, the outfit name, size, fabric, rental price, period and retail price.
- Structure: `article.sl-card`, which holds `.sl-card__badge`, `.sl-card__like` (round icon button), `.sl-photo`, and `.sl-card__info` (name, meta, `.sl-price`).
- Name the outfit by occasion and garment ("Mehndi Gharara Set"), and list size and fabric in the meta line.
- Format the price as `PKR 5,500 / 3 days`, with the retail price struck through in `ink-muted`.
- Use a grid of 4 columns on desktop and 2 on mobile, with a `space-6` gap. The whole card links to the product page, and the heart is its own button.
- Photos are real model photos only, so no illustrations.
