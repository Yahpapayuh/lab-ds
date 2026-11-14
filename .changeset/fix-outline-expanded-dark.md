---
"@yuhpapayuh/lab-ds": patch
---

Button: the `outline` variant now keeps its muted fill when `aria-expanded` is set in dark mode. Previously `dark:bg-transparent` overrode it, so an open menu trigger looked unpressed.
