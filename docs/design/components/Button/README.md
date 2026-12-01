# Button

Square, uppercase buttons. The primary button has a thin gold "gota" ring inside it.

| Variant | Class | When |
|---|---|---|
| Primary | `sl-btn sl-btn--primary` | One main action per section: Rent Now, Confirm Booking, Browse Collection |
| Festive | `sl-btn sl-btn--festive` | Seasonal offers only: Eid Sale, Wedding Week. At most one per screen |
| Secondary | `sl-btn sl-btn--secondary` | Second action next to primary: Add to Wishlist, How It Works |
| Link | `sl-btn sl-btn--link` | Low-weight actions: Size guide, View all, Close |
| Icon | `sl-iconbtn` (+ `--round` over photos) | Search, bag, filter, wishlist heart (`aria-pressed="true"` fills it red) |

- Height 48px (13px vertical padding), 26px side padding, `radius-none`.
- Disabled buttons use the `disabled` attribute and turn `border` grey with `ink-muted` text.
- Focus shows a 2px `focus` (ajrak red) ring.
- Write labels as a verb plus the thing: "Rent Now", "Confirm Booking". Never "Submit".
