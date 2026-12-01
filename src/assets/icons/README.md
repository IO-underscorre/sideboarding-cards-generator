# Icons

[Material Symbols](https://fonts.google.com/icons) by Google, Apache License 2.0 (see `LICENSE`),
in the **Rounded** style: weight 400, fill 0, grade 0, optical size 24.

Each file keeps the icon's Material name and is used through the `Icon` component:

```vue
<Icon name="dark_mode" />
```

To add an icon:

1. Download its SVG from the official repository, e.g. for `undo`:
   `https://raw.githubusercontent.com/google/material-design-icons/master/symbols/web/undo/materialsymbolsrounded/undo_24px.svg`
   (or from fonts.google.com/icons with the settings above), and save it here as `undo.svg`.
2. Import it in `src/components/ui/icons.ts` and add it to `SOURCES`. The name then
   type-checks wherever `<Icon>` is used.

`src/components/ui/__tests__/icons.spec.ts` fails on a file that isn't shaped like a Material
Symbols download, on a file missing from `SOURCES`, and on an `<svg>` drawn by any component other
than `Icon`.
