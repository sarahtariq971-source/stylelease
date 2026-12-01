# Design system components

One folder per component from the "StyleLease" design system: `README.md` (when and how to use it) and `preview.html` (the component's markup in each variant).

The previews are HTML fragments, not full pages: to view one, put it in a page that loads `../../tokens.css` and `../../stylelease-components.css` (the `sl-` classes) and the fonts Playfair Display and Jost. They are a reference for variants and states (primary, festive, secondary, link, disabled, icon buttons ...). The app's screens are built with the screen classes in `stylelease-screens.css`, which give the same look; see `../implementation.md`.

`Cover` is the design system's cover card, not used in the app.
