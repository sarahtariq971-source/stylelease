# Input

Square text fields with a label above them and a helper or error line below.

- Markup: `<label class="sl-field">Label<input class="sl-input"><span class="sl-field__msg">Helper</span></label>`.
- Field height 46px, 16px text (this stops iOS from zooming in), `border-strong` outline, `radius-none`.
- On focus, the outline turns `primary` with a 3px `accent-soft` glow.
- For an error, add `sl-field--error` to the label. The outline turns `error`, and the message shows an alert icon and plain words ("Use at least 8 characters").
- Labels use sentence case and always stay visible. Never use the placeholder as the label.
