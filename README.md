# Tom Goodman · Painting & Decorating

Static website for Tom Goodman Painting & Decorating.

## Home page

`index.html` is the first page. Its layout is calm and picture-led: a centred name, a light menu bar, a full-width slideshow, one quiet line of text, then grids of pictures with short captions, a pale "Book a visit" band and a plain footer.

The site uses one colourway, **Midnight & Champagne**. Its palette lives as CSS variables in `:root` at the top of `assets/styles.css`. The earlier A/B/C style switcher (with Heritage Green and Tobacco & Ochre) was removed in December 2026; it is in git history if it is needed again.

Open `index.html` in a browser to view; no build step.

Until Tom's photography arrives, every picture is a painted-room illustration (SVG `<symbol>`s at the top of `index.html`, `s-panel`, `s-arch`, `s-sash`, `s-kitchen`, `s-paper`, `s-facade`, `s-hotel`, `s-dining`). Each tile sets `--wall` to a palette colour. To use a photo, replace the `.ph` block's `<svg>` with an `<img>`. The "Recent Projects" entries are samples to replace with real jobs.

## The Album

`album.html` is a book of Tom's photographs. On wide screens it opens as a hardback in the main brand colour, and the pages turn when you click them, use the arrows, or press the arrow keys. On phones it becomes a deck of prints to swipe through. Each photo sits on its page as a mounted print with a short caption and a "View larger" link, and a contents grid underneath jumps straight to any picture. The home page links to it from the menu and from a stack of prints above "About Tom".

The pictures come from `assets/album/photos.js`. To load Tom's photos, list the chosen files in album order in a small JSON file and run:

    python3 tools/prepare_photos.py selection.json

That fixes rotation, strips location data, writes large and thumbnail JPEGs to `assets/album/` and rewrites `photos.js`. The first 19 photos (four jobs: a blue sea-view bedroom suite, a wallpapered bedroom, a pink cottage exterior and a sage green office) are in. The best are also used on the home page: the slideshow, the Interior, Wallpaper and Exteriors cards, the first four Recent Projects and About Tom. The Specialist Finishes card plays a short silent clip of Tom brushing on a cloudy blue finish (`assets/video/`, sped up 2x, held still when reduced motion is on). The other cards still use the painted-room illustrations until more photos arrive.

Tom's logo is drawn inline as an SVG in `currentColor`, so it takes the palette colour. Vector files in every palette colour are in `assets/logo/`. Still to come: photography, reviews, contact details and accreditations.
