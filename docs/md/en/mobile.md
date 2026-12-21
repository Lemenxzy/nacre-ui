# Mobile design guidelines

> Build phone layouts with Nacre UI components. Use the same touch sizes, typography, spacing, shadows and interactions on iOS, Android and in touch previews.

## Choose components

Use the public `nacre-ui` components and semantic colors. Share data and actions across platforms. Let each device determine layout and let components handle state feedback.

- Use `TouchNavigationBar` for a centered title and `TouchTabBar` for root destinations. Keep selection and page content in sync. Reserve `touchTabBarInset()` at the bottom of scroll content. Keep Back available on detail pages.
- Group `TouchRow` items in `TouchGroup`. Use `description` for supporting text, `trailing` for a switch and `TouchValueRow` for a label and value. Make the full row actionable for navigation and selection.
- Use `SelectMenu`, `ComboboxPopover` or `Cascader`. On phones these open a bottom sheet. Single selection commits on tap. Multiple selection commits on confirmation. Cancel or swipe down to discard drafts. Go back one level at a time in a cascade.
- Use `TouchSheet` for custom panels. Cancel and Back share the leading slot. Keep confirmation at the bottom. Give each `TouchAction` an accessible label and expose its expanded state when applicable.
- Reveal a row’s trailing actions (flag, delete, more) with `SwipeRow`; the same actions must also be reachable from the detail or a long press menu. Call `closeSwipeRows()` when the list scrolls.

## Sizes and shapes

Merge `touchStructureTokens(seed)` into `cssVars.theme`. For the standard preset, `xs / sm / md / lg` buttons, single-line fields and select triggers are 28 / 36 / 44 / 50 pt tall. Use `sm` for regular actions and `md` for primary actions. Segments, search fields and chips have their own visible heights.

Aim for a touch target of at least 44 pt. Small controls extend their hit area. `TouchAction` defaults to 48 × 48 pt. Keep pressed feedback inside the visible surface. Keep trailing actions visible and clear buttons independently tappable.

Buttons, icon buttons, search fields, segment tracks and thumbs use `r-pill`. Segment options retain their inner corners. Single-line inputs and select triggers use `r-control-*` and a solid fill. Radius, padding and density follow the theme.

## Type and spacing

Use `TEXT_SIZE` with `smallLoose` for multi-line hints and `body` for chat text. Keep size and line height together. Data pages can layer `TOUCH_PAGE_TOKENS` over the touch structure while preserving the light and dark palettes. Existing themes retain their defaults.

Apply `touchTextStyle(role)` over `TEXT_SIZE`. The `m-text-size` reference is 16px. Use `page`, `section` and `navigation` for headings, `group` for group labels, `row` and `body` for rows, `supporting` and `caption` for secondary text, and `metric` with tabular figures for metrics. Chat, fixed-height controls and chart axes keep their type scales.

Read spacing with `touchPageValue(key)`. Align group labels with the first row using `touchContentInset()`. The data page defaults are listed below.

- Page inset: `m-page-inset`, 16px
- Card inset: `m-card-inset`, 16px
- Section gap: `m-section-gap`, 20px
- Row padding per side: `m-row-inset-y`, 12px
- Content gap: `m-content-gap`, 8px
- Label gap: `m-label-gap`, 4px

## Surfaces and shadows

Use `plane` behind `card` groups. Place existing groups directly on the page. Use the `tile` variant of `Card` for standalone cards. `m-tile-shadow` sets the card blur to 10px and `m-float-shadow` sets the floating surface blur to 9px. Zero removes the respective outer shadow. The lit preset keeps its inner highlight. Set `m-press-overlay` to 1 for a `touch-press` overlay on rows and toolbar actions.

Forms and pickers have solid surfaces. Floating navigation and lightweight actions use system glass or its fallback where appropriate. Use whitespace and dividers aligned with the text to separate rows.

## Verify on a phone

Check narrow screens, long translations, large type, pressed and disabled states in light and dark mode. Verify that the last row scrolls above the tab bar, actions remain reachable with the keyboard open, switching preserves drafts and Back restores scroll position. Review accessible names, selection and reduced motion.

Pass `{"device":"touch"}` to `get_rules` and `get_tokens` in the csp-ui MCP server for phone rules and tokens. Use `get_component` for examples and API details.
