---
"@yuhpapayuh/lab-ds": minor
---

ProductCard: add a `link` prop. Pass an empty link element (`<a href="…" />` or a router `<Link href="…" />`) and only the product name becomes the link, with its click area stretched over the whole card. Screen readers announce just the product name, the card keeps its hover style and shows the focus ring around the whole card, and the image becomes decorative unless `imageAlt` is set. `asChild` still works but is no longer recommended; it is ignored, with a dev warning, when `link` is also set.

ProductCard: a broken image with an empty `imageAlt` is now hidden from assistive technology instead of rendering as an unnamed image.
