# StyleLease screen designs

- `png/`: one image per design board (50 boards). This is how each screen must look. Fonts in the PNGs are stand-ins; see `docs/SCREENS.md`.
- `html/`: the same boards as static HTML. Open any file in a browser (it loads `../css/sl.css` and Google Fonts). Use it to read exact markup, copy, classes, inline styles and SVG icons.
- `css/sl.css`: the stylesheet the boards use (identical to `docs/design/stylelease-screens.css`).
- `source/`: original design-canvas files (`*.dc.html`, `canvas.json`, `ds/stylelease/`). They need the canvas runtime (`support.js`, not included) to display; use them only to see a board's states (`data-props` → `state` options) and the logic that fills them.

The index of boards, numbered states, Phase 1 scope and features is `docs/SCREENS.md`.
