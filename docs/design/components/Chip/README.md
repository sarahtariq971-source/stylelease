# Chip

Square toggle chips for picking one option, such as size, rental period or a filter.

- Markup: `<button class="sl-chip" aria-pressed="true">M</button>`.
- Selected: `pop-red-soft` fill, `pop-red` outline, `pop-red-ink` text.
- Sold-out or booked options use `disabled`, which strikes the text through. Keep them visible so the customer knows the size exists.
- Put chips in a `sl-row` with an 8px gap. Each chip is at least 36px tall (44px tap area including the gap on mobile).
