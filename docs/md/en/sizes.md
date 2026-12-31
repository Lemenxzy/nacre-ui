# Sizes and alignment

> Buttons, icon buttons, inputs, selects, search fields and segmented controls in one row share one size, which gives them the same height and radius. The default is sm.

## Desktop

| size | Height | Radius | Used for |
|---|---|---|---|
| `2xs` | 16 | 6 | Icon buttons only, inside a line of small text |
| `xs` | 24 | 8 | Table footers, compact toolbars |
| `sm` (default) | 28 | 10 | Toolbars, filter bars, page actions |
| `md` | 32 | 10 | Dialogs and forms |
| `lg` | 36 | 10 | A main action on its own |

Segmented controls have no `lg`.

## Phone

| size | Height | Radius |
|---|---|---|
| `xs` | 28 | 10 |
| `sm` (default) | 36 | 12 |
| `md` (main actions) | 44 | 14 |
| `lg` | 50 | 16 |

Anything drawn shorter than 44 still gets a tap area of 44. Buttons and segmented controls are fully rounded on phones.

## Alignment

- One size per row. Don’t mix two.
- Items at the same level share a left edge. Items that fill the column share the right edge too.
- Only children, icon slots and form label columns are indented, by at least 4.
- Spacing comes in steps of 4, with 2 as the half step. Panels have 16 of padding, sections are 21 apart.
- Text of different sizes in one row lines up on the baseline, icons line up with the middle of the text, and numbers align right.
- Change the density of the whole app, not the height of one control.
