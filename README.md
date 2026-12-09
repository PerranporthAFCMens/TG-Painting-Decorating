# Tom Goodman · Painting & Decorating

Static website for Tom Goodman Painting & Decorating.

## Home page and brand style switcher

`index.html` is the first page. It is built from the brand guidelines (website chapter) and can show all three colourways:

- **A** Heritage Green (default)
- **B** Midnight & Champagne
- **C** Tobacco & Ochre

Use the switcher in the bottom-right corner, press `1`, `2` or `3`, or link straight to a style with `?style=B`. The choice is remembered in the browser.

All three palettes live as CSS variables in `assets/styles.css` under `[data-theme="A|B|C"]`. Once Tom picks one, keep that block, delete the other two and remove the `.switcher` markup and script.

Open `index.html` in a browser to view; no build step.

Tom's logo is drawn inline as an SVG in `currentColor`, so it takes each style's colour. Vector files in every palette colour are in `assets/logo/`. Still to come: photography, reviews, contact details and accreditations.
