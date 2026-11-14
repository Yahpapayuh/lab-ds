---
"@yuhpapayuh/lab-ds": minor
---

Harden Button, Badge and ProductCard against long, translated and missing data.

- **Button**: text sizes now use `min-h-*`, can shrink and wrap a long label onto more lines instead of overflowing their row. Icon sizes stay square and don't shrink.
- **Badge**: is capped at 10rem, or its container if narrower (override with any `max-w-*` class), and can shrink. Text children are wrapped in a `data-slot="badge-label"` span that ends in an ellipsis, and the badge gets a `title` with the full text. An empty badge is hidden. Stacked Thai and Vietnamese marks are no longer at risk of vertical clipping.
- **ProductCard**: new `locale` (default `"en-US"`) and `imageLoading` (default `"lazy"`) props. `price` accepts `null`/`undefined`. The price line is omitted when the price is missing, not finite or negative, and an invalid currency code no longer throws. A broken image shows an empty tile. An empty brand is omitted, brand and name get a `title`, and the price is pinned to the bottom so prices line up across a grid row.
