# Changelog

> What changed in each version and what to change when upgrading.

Each version has a tag of the same name in the repository (for example `v0.3.0`); the version is in `nsh.json`. NSH caches modules by version, so upgrade by tag. During 0.x, breaking changes to stable APIs go into minor versions; experimental and internal exports may change at any time, see `exports.json`.

## 0.5.8 (2026-12-23)

Charts now morph when their data changes, plus colour and clipping fixes. No code change needed; segments and lines drawn with `brand-soft` come out lighter, so refresh any screenshot baselines.

### Improvements

- `LineChart`, `DonutChart`: new data morphs from the current shape instead of redrawing, across a different number of slots too, and several changes in a row do not jump. The donut stays a whole ring while segments are removed or reordered. `ColumnChart` and `BarList` grow from 0 on first show.
- `LineChart`: the cursor and its dots glide to the next slot with the pointer, and the dots stay on the line, also while the data changes; a gap in the data has a small dot at each end, so it reads as missing data.

### Fixed

- Charts: `brand-soft` was drawn solid on the canvas, so it looked the same as `brand` and did not match its legend dot. Segments and lines in `brand-soft` are now lighter than before.
- Charts: grid lines were nearly invisible in dark mode; they now use `chart-track`.
- `LineChart`: “100%” on the y axis was cut to “100…”; after switching to shorter data the cursor still pointed at a slot that was gone. In `ColumnChart` and `BarList` the rest stayed dimmed after the pointed item was gone. Line and column charts now point at the slot under the pointer, and a bar list with no row left there clears pointing.

## 0.5.7 (2026-12-23)

Additions only. Code written for 0.5.6 needs no change.

### Added

- New `FixedTextField` (experimental): a sentence with a piece of text the user can’t change or delete, free to write on both sides. The frame, focus, error and count match `TextField`; longer text wraps and the field grows.

## 0.5.6 (2026-12-23)

Additions only. Code written for 0.5.5 needs no changes.

### Added

- `QueryTable` has `actionsOverflow`, `RowActionsCell` has `overflow`, and `splitActions` and `actionsWidth` take a third argument. The default `absorb` still shows a single extra action inline; `strict` moves it into More, so every row shows the same number of actions.
- `SectionList` rows accept `revealActions`. With `always` the row actions stay visible and the content makes room for them; by default they still appear on hover or when focus is inside the row.

## 0.5.5 (2026-12-23)

Fixes only; code written for 0.5.4 needs no changes.

### Fixed

- `TitleSelect`: the title's size and line height now sit on the button's own label (`Button` gains `labelClass`), so a 16pt panel title is no longer squeezed into the 12pt label's line height, which clipped descenders such as g and y in English; the pane size also gets its 13pt line height of 20. The title text's testID is `${testID}-label`. While the current value is not yet in `options` (still loading), the width reserved for the longest option is kept and the count no longer shifts left.

## 0.5.4 (2026-12-23)

Adds the panel groups `Dock` and `DockTabs`, and tunes the three list components from 0.5.0 after a design review: spacing, alignment, the stuck-header shadow and the contrast of search matches. No code changes are needed; tests that assert the sizes or colors below may need a look.

### Upgrading

- New color token `brand-text-selected`: if you generate your theme with `theme-import.ts`, run it again after upgrading (`node <nacre-ui>/theme/theme-import.ts --app .`), or `assertTheme()` reports the token as missing. If you write your own skin, give it a value in both light and dark (at least 4.5:1 on the selected fill).

### Added

- New `Dock` (experimental): NSH `DockArea` with the workbench skin, a 48-tall tab bar and only a 1pt line between groups; dragging tabs splits, joins and reorders groups. It comes with `DockIconTab` (a 28 square icon tab), `DockDragPreview` (the drag preview) and `DockDropIndicator` (the drop indicator); `onDropTarget` reports where a drag would land.
- New `DockTabs` (experimental): a tab bar for switching between panel combinations. A single panel is one icon tab, a combination is a joined tab; icons can be dragged out and inserted beside other entries, reported by `onDetach`. `dockDragValue` reads the panel id from a drag value, for drop targets in the content area.
- `Avatar` gains `ring` and `ringed`: on desktop hover a pressable avatar draws a brand-colored ring, and its tooltip moves out to keep the usual gap to the ring; when an avatar and a name share one hover state, use `ringed` to control it from the caller. `textTooltip` gains a fourth parameter `gap`.

### Fixed

- `Pill`: the text truncates when its container narrows instead of spilling out of the capsule.
- `MediaViewer`: drag to pan while zoomed in, press the empty area around the image to close, and the backdrop is now translucent.
- `DropdownMenu` and context menus: a row with a submenu and `disabled` now fades like other disabled rows and reports disabled to screen readers; its arrow still shows.
- `Highlight`: in a selected row a match uses `brand-text-selected` (a new token), so the cyan, purple and amber light skins reach 4.5:1 on the selected fill too; in text that is already 500 or 600 (the `ListPreview` title and subject) a match also gets a 1pt dotted underline.
- `ListPreview`: a one-line excerpt is at least 20 tall too; the title and time are 8 apart only once, and no gap is left when there is no time.
- `SectionList`: in preview rows with a leading avatar, the avatar's left edge lines up with the header text and sits 12 from the text.
- `stuckShadow()`: the 0.5pt line on top of the shadow is gone; it is one soft downward shadow (in light, Whale's stuck-header shadow).
- `TitleSelect`: in a pane header the chevron sits 8 from the count, as a plain title does; the panel size reserves width for 16pt text, so the chevron and count stay put when a shorter data set is chosen. `DropdownMenu` gains `valueFontSize`.

## 0.5.3 (2026-12-23)

Additions only; code written for 0.5.2 needs no changes.

### Added

- Menu items take an optional `testID` (the `MenuEntry` of `DropdownMenu`, the items of `MenuContent`; touch menus too). When set, it is the row's id; otherwise it stays `${menu testID}-item-${index}`. Set it on every item of a menu whose items come and go with permissions or state, and the other items keep their ids. A submenu's row ids are prefixed with the parent row's own id.

## 0.5.2 (2026-12-23)

In apps with several windows, confirmations, context menus and toasts now show in the window that triggered them. Single-window apps and phones need no change and behave as before.

### Added

- `OverlayScope` (experimental): wrap the root of each window in it, with its own `ContextMenuHost` and `ToastHost` inside. `focused` tells whether the window has the keyboard focus; the main window also passes `main`. When a window closes, its unanswered confirmations resolve to false and its remaining toasts move to the main window.
- `confirmDialog`, `confirmAt`, `confirmNear`, `openContextMenu` and `toast.show` take an optional `window`. Without it they use the most recently focused window, and context menus use the window under the pointer; `'main'` always means the main window.
- `useOverlayWindow()` and `activeOverlayWindow()` (experimental): get the window in a component body or in an event handler, and pass it as `window` when asking after a request, so the question shows where it was started even if the user has switched windows.

### Fixed

- `Dialog`: with a dialog open in each of two windows, Escape closes the one in the focused window.

## 0.5.0 (2026-12-23)

Three new list components (all experimental) and a few detail changes. Code written for 0.4.0 needs no changes; tests that assert the looks below may need a look.

### Added

- `SectionList`: a long list in groups (rows under day or status headers), virtualized on `List`.
  - Headers: stick to the top once scrolled past and cast a shadow only while stuck. Their background follows the surface they sit on, so inside a drawer or popover they no longer show the window background.
  - Keyboard: ↑↓ move the opened row and Enter opens it. `keyScope` sets whether keys answer only while the list has focus (default) or across the page. While a row is open, right-clicking another row leaves the keyboard cursor where it was.
  - Loading: `onLoadMore` appends near the end; `footer` holds load more, skeletons and retry; `onMovePastEnd` fetches the next page when ↓ passes the last row.
  - State: `hidden` starts from the opened row while the list is collapsed; `active` is a controlled cursor.
  - Rows: `renderRow` gives each row its content, `testID`, `tooltip` and accessible name.
- `ListPreview`: the content of an inbox-style row. Title and time, subject and status, excerpt and detail lines step down in weight from top to bottom. It goes inside a `ListRow` or `SectionList` row; the component sets type size, color and line height.
- `TitleSelect`: a title that is itself a switch ("Online messages ⌄") and swaps the whole data set. `PaneHeader` gains `titleSelect`, which replaces `title` when given; the accessible heading stays in place.
- `stuckShadow()`: the drop shadow for a stuck header (group or table header), in light and dark.

### Changed

- `Segmented` counts use the label's size at regular weight: secondary color when selected, the label's color otherwise. The gap between label and count is one step wider.
- `Button` with `trailingIcon="chevron-down"` uses a 12 icon across the library.
- `Highlight` hits only add weight: inside a semibold title they stay semibold.

### Fixed

- Under development hot reload, a vertical `Timeline` no longer throws "not a function".

## 0.4.0 (2026-12-22)

The library is renamed Nacre UI and the package from `nacre` to `nacre-ui`. Components and APIs are unchanged. The public repository is now `Lemenxzy/nacre-ui`; the old address redirects.

### Upgrading

- First move the dependency to 0.4.0. For a local clone, run `git fetch --tags && git checkout v0.4.0` in the clone (you may rename the directory to `nacre-ui` and update `path` in `nsh.json`). For a Git dependency, set `tag` to `v0.4.0` and the address to `Lemenxzy/nacre-ui`. 0.3.x only exports `nacre`, so renaming without upgrading cannot resolve `nacre-ui`.
- In the application's `nsh.json`, rename the dependency key `"nacre"` to `"nacre-ui"`, then run `nsh build` to refresh `nsh.lock`.
- Replace import paths: `'nacre'` → `'nacre-ui'`; `'nacre/chat'`, `'nacre/call'`, `'nacre/testing'`, `'nacre/theme.json'` and `'nacre/tailwind.json'` take the `nacre-ui/` prefix.
- Theme validation errors now start with `Nacre UI theme` instead of `Nacre theme`; update tests that assert the message.
- MCP resource URIs stay `nacre://…`.

## 0.3.5 (2026-12-21)

Additions only; code written for 0.3.4 needs no changes. Verified on the official NSH release 0.10.1.

### Added

- `Cascader` adds `variant`: `ghost` shows only the text and ⌄, gets a fill on hover and shrinks to its content, for editing a value in place inside a description list; the default `field` is unchanged.

## 0.3.4 (2026-12-18)

Additions and fixes only; code written for 0.3.3 needs no changes.

### Added

- `ListRow` adds `selectOnPress`: in master-detail lists where pressing a row selects it, no pressed fill is drawn, so switching rows no longer flashes grey.

### Fixes

- `RevealableValue` with `truncate={false}` lets both the masked value and the revealed value wrap, so a long email can be checked in full; by default only the masked value is truncated.

## 0.3.3 (2026-12-18)

Additions and improvements only; code written for 0.3.2 needs no changes.

### Added

- `Avatar` adds `onImageError(src)`: called with the failed address when the image fails to load, so the caller can switch to a fallback image.

### Improvements

- On desktop, an `Avatar` of 64 or larger scales its initials to a third of its size, like the person glyph, so two wide letters still fit; suited to an expanded large avatar (optionally with `shape="rounded"`).

## 0.3.2 (2026-12-18)

Additions and fixes only; code written for 0.3.1 needs no changes.

### Added

- `Tabs` with `variant="document"` adds `onReorder`: documents can be dragged left and right, neighbouring tabs make room, and on release the full order (including the home tab and overflow items) is reported. Ctrl+Shift+← / → moves the focused tab. The home tab stays first and the selection does not change.
- experimental: `TouchTabBarAction`, a separate glass round button on the same baseline as `TouchTabBar`, placed on the right (the search button beside the iOS 26 tab bar).
- `TouchSearchField` adds `surface="glass"` (a search field inside a glass top bar), `size` (`sm` 36 / `md` 44; use `md` for a full-page search) and `autoFocus`.
- `ChatBubble` adds `wrapSurface`: wraps only the bubble surface, for wrappers whose target is the bubble itself such as long-press menus, so the iOS system menu lifts the bubble without the name and time.
- New icon `arrow-right-left`.

### Fixes

- When the page holding a `QueryTable` is hidden, the table gives up focus and no longer takes ⌘C away from other pages.

## 0.3.1 (2026-12-18)

Additions and improvements only; code written for 0.3.0 needs no changes.

### Added

- `Tabs` adds `variant="document"`: browser-style document tabs for opening several records side by side in one pane. The home tab stays first; other tabs can be closed (`onClose` only reports the target, and the caller decides which tab to select next). Tabs that do not fit go into a "More" menu, and tabs can carry a short suffix such as a number.
- `FilterBar`'s collapsed mode adds `sidebar`: in a list sidebar, field search, filters and `controls` share one row, and active conditions are managed in the filter popover. When only the condition named by `summaryField` is active, the filter button shows its short value.
- `SortMenu` adds `compact`: only the sort icon is shown; the tooltip and screen readers announce the current field.
- `CommandPalette`'s `renderPreview` receives a second argument, `select`, so a button in the preview can select the current item.
- `PaneHeader`'s `close` adds `shortcut`, shown in the tooltip (the owning pane binds the key).
- `animateLayout` adds `'resize'`: when a split pane widens or narrows, existing views only move, and wrapped controls leave no fading copy behind.

### Improvements and fixes

- A pressable `Avatar` shows its `label` as a tooltip on desktop.
- Tabs such as "Overview" size to their content and align with the content below.

## 0.3.0 (2026-12-17)

Verified on NSH 0.10.0; also works on 0.9.

### Changes required when upgrading

- `DropdownMenu`'s `alignToValue` is renamed `selectLike`. Behavior is unchanged and the old name has no alias.
- The `ChatTimeDivider` export (`nacre/chat`) is removed. Use `ChatSystemLine`: a centered system line used for recall notices and system text messages, which can be located, matched by search and right-clicked.
- The `TOUCH_CELL` export is removed. Use `touchCell()` together with `touchSeparator()`.
- From NSH 0.10, `computed((previous) => …)` without a parameter type is inferred as load info and fails type checking (NSH #6341 fixes it after 0.10.0). The library now writes `(previous: T | undefined) => …`; apps with the same pattern need the same change.

### Renamed, old names still work

Display modes no longer use booleans. The old props are deprecated; when both are given, the new one wins:

| Component | Old | New |
|---|---|---|
| `Tabs` (rail) | `compact` | `size: 'default' \| 'sm'` |
| `ToolbarButton` | `compact` | `display: 'labeled' \| 'icon'` |
| `Pager` (also through `QueryTable`'s `pager`) | `compact` | `variant: 'default' \| 'minimal'` |
| `PaneHeader` back button | `back.compact` | `back.variant: 'labeled' \| 'icon'` |
| `RadioRow` | `inline` | `variant: 'default' \| 'inline'` |
| `Alert` | `inline` | `variant: 'default' \| 'inline'` |

### Added

- stable: `PanelLoading`, the shared loading and empty state for panels.
- experimental: `FormGroup` / `FormRow` (grouped settings cards), `LanguagePicker`, `RecordDisclosure`, `DisclosureContent`, `SeparatedText` / `SeparatorDot` (inline text separated by dots), `SwipeRow` (swipe actions on touch), `ChatSystemLine`, `bubbleRadii`, `textParts` / `joinText`, `touchContentInset` / `touchPageValue` / `touchTextStyle` / `TOUCH_PAGE_TOKENS`.
- `QueryTable` adds `headerAccessory`: placed over the right end of the header row without taking column width, for a column settings button.
- `Tabs` adds `bar="pane"`: the tab bar matches the pane header height (48).
- `Avatar` adds `shape` (`circle` / `rounded`) and per-person colors through `colorSeed` / `colorIndex`.

### Improvements and fixes

- Chat bubbles are the same color on both sides, with names and times outside the bubble; group headers align with the outer edge of the bubbles.
- Stat strip cells can be pressed and can share the row evenly; `StatCard` keeps the change below the number.
- The icon rail is one size larger (36 cells, 20 icons) with filled icons for the current page; icon-only actions all have tooltips.
- Filter menus and dropdowns are sized by the trigger and options; the command palette no longer shifts left in narrow windows.
- `QueryTable` no longer flashes the skeleton when querying again after a batch; rebuilding after paging and filtering is spread over frames.
- Loose motion values moved into tokens; color themes and the docs site palette are updated.
- The docs site and galleries are rebuilt, with the same structure for the touch and desktop galleries.

## 0.2.0 (2026-12-09)

Size and tone names follow the component standard (`docs/component-standard.md`, §1, §2).

### Changes required when upgrading

- `ListRow` `size`: `md` changes from 36 to 32 (the old compact `sm` row) and the default size is renamed `lg` (36). Change `size="md"` to `size="lg"`; the old `sm` still works and equals the new `md`. An explicit `height` always wins over `size`; compact rows keep their horizontal padding regardless of `height`, and on touch a pressable row shorter than 44 gets hitSlop up to 44.
- `QueryTable` `density` and `ColumnSettings` `density` / `onDensity`: the compact value is `compact`, `onDensity` reports `'compact'` (was `'dense'`), and its parameter type narrows to the new `TableDensityValue` (`'default' | 'compact'`). Inputs (`density`, `TableDensity`) still accept `'dense'` as compact; when reading values stored by an older version, accept both `'compact'` and `'dense'`.
- These exports are removed without aliases:
  - `ChatComposerFrame` in `nacre/chat` → `ComposerFrame`.
  - `CallStatusCard` in `nacre/call` → `CallPanelHeader` (the call panel header; the app lays out the rest of the status card).
  - `TouchTextArea` → `TextField` with `multiline` (lines via `rows`).
  - `RailTabs` / `RailTabItem` → `Tabs variant="rail"`.
  - `POPUP_CARD`, `fadeStyle`, `SHELL_CARD_CLASS`: no replacement. Content areas no longer draw floating cards; use `FloatSurface` for popups.

### Renamed, old names still work

Deprecated; when both are given the new name wins: `ListActionRow` `size="md"` → `lg`, `IconBadge` `size="sm"` → `xs`, `Button` `tone="danger"` → `destructive`, `Badge` `tone="attention"` → `destructive`, `toast.show` `kind` → `tone` (`error` → `destructive`), `QueryColumn` `tone` → `emphasis`, `DescriptionList` `density="comfortable"` → `default`, `FloatSurface` `bare` / `solid` / `mark` → `variant` (`shadow` / `solid` / `mark`).

### Other

`TEXT_SIZE` becomes stable.
