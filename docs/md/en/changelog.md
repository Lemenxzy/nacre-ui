# Changelog

> What changed in each version and what to change when upgrading.

Each version has a tag of the same name in the repository (for example `v0.3.0`); the version is in `nsh.json`. NSH caches modules by version, so upgrade by tag. During 0.x, breaking changes to stable APIs go into minor versions; experimental and internal exports may change at any time, see `exports.json`.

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
