# Surfaces and elevation

> Background, border and shadow show how far a surface sits above the window, from plane to tile, float and overlay. The library defines the radius, border and shadow of each layer, so use them as they are.

## Four layers

| Layer | Used for | In code | Radius, desktop / phone |
|---|---|---|---|
| plane | The window background | `bg-plane` | None |
| tile | Dashboard tiles, grouped boxes | `TILE_CLASS` with `tileStyle()` | 14 / 18 |
| float | Menus, dropdowns, popovers | `FLOAT_CLASS` with `floatStyle()` | 10 / 14, phone menus 24 |
| overlay | Dialogs, drawers | `OVERLAY_CLASS` with `overlayStyle()` | 14 / 32 |

Floating layers are solid on desktop. On phones they are glass, except for bottom sheets, which are solid. Tooltips are never pure black and have a radius of 8.

## Rules

- One kind of depth per layer. To divide a card further, pick a fill, a border or a shadow; don’t stack a second card on it.
- Don’t open a floating layer from inside another.
- Keep nested corners concentric: the inner radius is the outer radius minus the inset. An outer 14 with an inset of 6 gives 8.
- Draw outlines with a real border, not with a zero-blur shadow, which blurs on macOS.
- Show a state with color, not with a thicker border.
- The ring around a status dot has the color of the surface it sits on.

## Dividers

Dividers are 1pt in `border`. Skip the line when the two sides already differ visibly.
