---
"@med-o/ui": patch
---

Fixed: `ColorField` takes a color of three digits only when the field is left or with Enter, so a half typed `#12345` no longer becomes `#112233`.
