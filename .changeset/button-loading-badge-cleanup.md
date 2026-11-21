---
"@yuhpapayuh/lab-ds": minor
---

Button: add a `loading` prop. It shows a spinner over the label, keeps the button's width and focus, sets `aria-busy`, and ignores clicks, form submits and link navigation while true.

Badge: deprecate `variant="link"`. It still works but logs a warning outside production and will be removed in the next major version; use `Button variant="link"` or a plain link instead.

Badge: remove the `aria-invalid` red border and ring. A badge isn't a form control, so show validation errors next to the field instead.
