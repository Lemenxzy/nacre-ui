# Tokens and themes

> Colors, sizes, radii, type and motion come in three layers: the brand layer is yours to change, the semantic layer can be overridden, and the structure layer is locked. Change the brand color and every component keeps its shape.

## Three layers

| Layer | What it holds | In your app |
|---|---|---|
| Brand | Primary, accent, brand text and focus ring: `primary*`, `brand*`, `chart-brand`, `ring` | Change it. Theming starts here |
| Semantic | Colors for backgrounds, text, surfaces, actions and status | Override it with both a light and a dark value, and check the contrast |
| Structure | Sizes, radii, type scale, motion and elevation | Locked. It ships with the library version |

## Contrast when you override a color

- Text needs at least 4.5:1 against what it sits on: `*-foreground` on the background of the same name, `*-text` on the page background.
- The focus ring, `ring`, needs at least 3:1 against the page background.

## Using tokens

- Name colors by role, such as `bg-background` and `text-muted-foreground`. Don’t write values like `#1a1a1a` or palette classes like `bg-zinc-100`.
- Don’t write `dark:` in a component. Every color has a light and a dark value and switches with the appearance.
- Don’t change a radius, font size or control height for one page. To make things tighter or looser, change the density of the whole app.

See `docs/tokens.md` for every variable and where it is used.
