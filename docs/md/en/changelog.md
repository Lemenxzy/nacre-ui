# Changelog

> What changed in each version and what to change when upgrading.

Each version has a tag of the same name in the repository (for example `v0.3.0`); the version is in `nsh.json`. NSH caches modules by version, so upgrade by tag. During 0.x, breaking changes to stable APIs go into minor versions; experimental and internal exports may change at any time, see `exports.json`.

## 0.5.19 (2026-12-28)

Chatting with AI has its own icon, so it reads apart from entries such as AI answers. No code changes are needed.

### Added

- Icons `ai-chat` and `ai-chat-filled`: a bubble holding the seven dots, for an entry that opens a back-and-forth conversation with AI. Use the filled one when selected. One-press generation and marks that say content came from AI keep using `ai`.

## 0.5.18 (2026-12-28)

A tab can say it needs attention: a dot or a number travels with the tab and stays visible and readable when the tab moves into More. No code changes are needed.

### Added

- Items of `Tabs` gain `badge` (underline, pill and rail, and on phones), written as `{ label, count }`. `label` says what it is about, such as “Waiting for you”, and screen readers say it after the tab name. Text tabs show a dot without `count` and a number with it; 0 and negative numbers count as no badge. Rail tabs always show a dot at the icon’s top right, with `label` in the tooltip. The type `TabBadge` is exported too.
- When a tab with a badge moves into More, the dot moves to More, screen readers say which tabs it stands for, and the menu row ends with `label`.
- The panels of `DockTabs` and `DockIconTab` gain the same `badge`; the dot follows a panel wherever it is dragged. If you positioned your own dot over an icon tab, pass `badge` instead.

### Improved

- When a menu item’s `detail` is long and the row runs out of room, `detail` is cut first and the item’s name stays; on desktop, hover to read it in full. Before, the name was squeezed out. A `detail` that fits, or a short one, looks the same.

## 0.5.17 (2026-12-28)

A card you can press no longer needs a hand-written `View` around it, and a stat card can flag a number that needs attention. No code changes are needed.

### Added

- `Card` gains `onPress`: the whole card is one button with hover and press fills, a focus ring, and Return and Space. Pressing a disabled or loading button or switch in the content does not open the card. `onDoublePress` opens on a double click; the keyboard still uses Return and phones open it on one tap. Along with it come `role`, `selected`, `expanded`, `disabled`, `onContextMenu`, `tooltip`, `onFocus` and `onBlur`, plus `onFocusIn` and `onFocusOut` for focus entering and leaving the whole card.
- `Card` gains `actions` and `header`: a More button or a switch in the top-right corner, lined up with the first line. Pressing it does not press the card, and screen readers list it on its own. Put the first line in `header` and it leaves room for them. On a `flush` card, `actionsInset` sets how far they sit from the edges.
- `Card` gains `height`, `contentClass` (how the content is laid out) and `borderTone` (recolors only the border, to mark a card that needs work), and `variant` gains `dashed` for the “New” card.
- The function trigger of `Popover` also receives `press`: pass it to `onPress` when the trigger is a pressable `Card`. `Button` and `IconButton` need nothing.
- `StatCard` gains `attention`: a short reason. A warning icon appears before the title, and the border turns to the warning color. Rest the pointer on the icon, reach the card with the keyboard, or tap the icon on a phone to see the reason.

### Fixed

- `ListRow`, `TouchRow` and the rows of `QueryTable`: pressing a disabled or loading button, switch or checkbox inside a row no longer runs the row. It used to on macOS, the web and phones: a double click on “Enable” opened the row with its second click. In a table, pressing a disabled control selects the row without opening it.

## 0.5.16 (2026-12-28)

Menus and row actions can say why something is disabled, and menu items can be marked as external links. No code changes are needed.

### Added

- `RowAction` gains `disabledReason`: why the action is disabled. Inline buttons and selection bar buttons show it on hover; actions under More, and context menus built with `actionMenu`, show it under the name. Screen readers hear it everywhere. It is hidden while the action is available or already running.
- `MenuEntry` (`DropdownMenu`, `openContextMenu`, `LongPressMenu`, `GrowMenu`) gains `disabledReason`: a line under the item name that wraps and does not fade with the name. Disabled items without a reason look as before. A `GrowMenu` submenu that shows a reason is at most 320 wide. `MenuContent` items have neither this field nor `external`.
- `MenuEntry` gains `external`: an external-link icon at the end of the row, to the right of the shortcut and on the same right edge as the checks of other rows. When the item itself has a check or a submenu arrow, the icon sits to the left of it. Screen readers add “opens an external page”. The leading icon stays free for the item.

### Fixed

- `GrowMenu`: hovering a disabled parent row no longer opens its submenu. It used to open after a moment although the row was disabled, and the items inside still ran.

### Documentation corrected

- The docs said a disabled button shows no tooltip. It does: `tooltip` on a disabled `Button` or `IconButton` still shows on hover. Tab skips the button, so the keyboard and phones never see it. Keep using `footerHint` in `Dialog`.

## 0.5.15 (2026-12-27)

Charts for reports: two axes, reference lines, values on the chart, and a donut you can point at. Most code written for 0.5.14 needs no change; the default donut colors changed, so check “Improved” if you put a legend beside one.

### Added

- Added `ComboChart` (experimental): bars, lines, areas, stacks, and bars with a line on a second axis. Negative values go below 0, stacks pile the two signs apart, and the zeros of two axes line up. It draws reference lines and marks the data that misses them, can write values on the chart, and shows or hides a series from the legend. Pointer, arrow keys and screen readers all step through every series with its value, unit, comparison and distance to the target.
- Added `ChartFrame` (experimental): wraps any chart so that loading, empty, failed and not ready take the same space; a failure can be retried.
- `DonutChart` gains `onActiveChange`, `onOpen` and `active`: segments can be pointed at, pressed and reached with the arrow keys, and the lit one can be set from outside. New `labels` writes names and shares outside the ring and switches to a list when there are many segments or little space, with no limit on segments. Also `unit`, `formatValue`, `class`, and any `color` per segment.
- `ChartLegend` gains `active`, `onActiveChange` and `onOpen` to link both ways with a donut, `class` (it scrolls when given a height), and any `color` per row.
- `BarList` gains `target`: one target line through all the rows; rows that miss it turn to the alert color with ▼ or ▲, and rows slide when the order changes. Also `onOpen`, and any `color` per row.
- `Sparkline` gains `labels`, `formatValue` and `readout`: point at it or use the arrow keys to read the time and value of each point; the readout floats beside the line and takes no space. On touch, screen readers read every point.
- Added `createSeriesColors` and `chartPalette` (experimental): 24 default series colors for light and dark. Series without a color take them in order and avoid the ones already chosen. Use it to share one set of colors across charts.

### Improved

- `DonutChart`: when several segments have no `tone`, each takes a different default color; they used to be all brand and looked the same. A single segment is still brand. If a `ChartLegend` sits beside it and neither is given colors, change the code: a legend without colors is still all brand and no longer matches the ring. Create one `createSeriesColors` and pass its `color` to both, or set the colors on both sides.
- `RetryRow`: `onRetry` can be left out; the row then hides Retry, and `actions` still work.
- `EscapeClose` (internal): it now gives a function that returns the current close function, or `undefined` when no close handler was given. If you read it directly, change `close?.()` after `const close = EscapeClose()` to `close()?.()`. Nothing to change if you only use dialogs, drawers, popovers and fields.

### Fixed

- `DonutChart`: when all the data went to 0 or was cleared, a full circle in the last segment’s color stayed on the ring and read as 100%; now only the track is left.
- Collapsed `FilterBar` no longer shows the Filter button when there is no field to pick (all fields live in the keyword box). It used to open an empty "No options" panel.
- `SeparatedText`: with a `tooltip` and more parts than fit, the whole app crashed (engine `invalid key`). The tooltip now sits on an outer `View`, and the classes that size the line in its parent (`flex-1`, `shrink`, `min-w-0` and the like) move to that view. Usage is unchanged.
- `CommandPalette`: the result count in the footer only counts rows you can pick; disabled notice rows such as “No customers found” are no longer counted.

## 0.5.14 (2026-12-26)

Two new skins and a few small APIs, plus some performance work. No code changes needed.

### Added

- `RetryRow` takes `actions`: secondary actions to the left of Retry, such as an icon button that copies the error details.
- `toast.dismiss` accepts a `key` as well as an id. It closes the toast shown with that `key`, or does nothing if it’s already gone. Failure toasts on phones never close by themselves, so use this once the problem is resolved.
- New skins `ocean` and `rose`: they change only the brand layer and keep the lightness relationships of the existing skins. `theme-import.ts` and `get_tokens` in the csp-ui MCP accept both names.

### Changed

- On desktop and web, a `toast` with an action grows with its content, from 356 up to 480 wide, in windows at least 1440 wide, so a longer button label (English, Japanese) no longer squeezes the title onto two lines. Toasts without an action, and all toasts in narrower windows, stay 356; phones are unchanged.

### Performance

- The `loader` spinner of `Icon` and the pulse of `Skeleton`, `SkeletonRows`, `PanelLoading` and the `QueryTable` skeleton are capped at 30 fps; they used to draw at the screen's refresh rate all the time.
- `SeparatedText`: when only the text changes (a duration that ticks every second, say), the whole line and its dots are no longer rebuilt; only that piece of text is replaced.
- `Tag`: when the text is truncated, changing it no longer rebuilds the hover tooltip, and an open tooltip is no longer closed by it.
- Calendar (date and date range pickers): the frame that opens it creates almost half as many views, and the focus ring is built only once keyboard focus reaches the calendar. With two months side by side the days draw one frame later; the settled picture and the public props are unchanged.

## 0.5.13 (2026-12-25)

Fixes only; code written for 0.5.12 needs no change.

### Fixed

- `DockTabs`: a panel dropped in the 4-point gap between two tabs no longer falls back to where it was; it goes in where the insertion line is. It was easiest to hit in a narrow bar that scrolls during the drag.
- `DockTabs`: when the first panel of a joined tab is dropped on the insertion line to its left, `before` in `onDetach` is no longer the dragged panel itself but the first panel left in that tab; looking the dragged panel up used to put it in the wrong place. Dropping a single tab on the right half of the one before it changes nothing, so `onDetach` is no longer called.

## 0.5.12 (2026-12-25)

Fixes three problems in `FixedTextField`. No code change needed.

### Fixed

- Disabling the field while it is being edited, or closing the dialog or drawer it is in, now calls `onBlur`, as `TextField` does. Before, it did not, and closing the command palette could hand the focus back to a field that could no longer be edited.
- When keys were pressed faster than the interface could keep up, ⌘Delete among them sometimes deleted too little. Fixed while the text fits on one line; on wrapped text it can still happen, and can be undone.
- When keys were pressed faster than the interface could keep up, ⌥Delete among them threw an error if it reached past the fixed text into the middle of an emoji. It now stops before that emoji.

## 0.5.11 (2026-12-25)

The table footer is now a single quiet line, and there are a few additions. No code changes needed; update assertions on its text or height, and screenshots if you compare them.

### Added

- `AiMark`: a mark made of seven dots, used only for AI, with rest, think, search, write, done and fail states. New icon `ai`.
- New semantic colors `ai` and `ai-dot`, only for the AI mark and fields waiting for AI.
- `Button` and `IconButton` gain `loadingIcon`, shown in place of the spinner while loading.
- `Shimmer` gains `placement`: `edge` sweeps a thin light along the bottom edge, for fields waiting for AI. The default, `fill`, is unchanged.
- New `ShimmerText`: text such as “Thinking” with a band of light sweeping across it while work is under way.
- `QueryTable`'s `loadMore` and `pager`, `LoadMoreBar` and `Pager` gain `updateFailed`: the footer says “Update failed” when a refresh fails and the table still shows the old data.
- `RowActionsCell` takes `onFocusIn`, called when focus lands on one of its buttons. `QueryTable` uses it to know that a control inside a row has the focus.

### Improved

- The table footer is 28 high instead of 48, with `xs` controls. Touch is unchanged.
- The count reads “200 / 450” while rows remain, “450 total” once loaded and “200+” when the total is unknown. `Pager` reads “1–20 / 120”, or “N total” for a single page.
- The update time is in the tooltip of the count. It appears on the left only while updating, after a failed update or when the data is more than 5 minutes old.
- `SelectionBar` buttons have no fill and match the footer height; the count reads “N selected”.

### Fixed

- `QueryTable`: with no current row yet, More in the first row, and menus and dialogs in its custom cells, closed as soon as they opened and needed a second press. Opening one in another row, opening a popover in a cell, or closing a select in a cell with Escape marked the first row as the current one. On NSH 0.11.0, More already stays open on the first press; what remains there is the first row being marked after Escape closes the menu. Earlier versions of NSH have both.
- `QueryTable`: tabbing to a row action in the first row lost the focus, and Enter did nothing. The focus now stays on the button, Enter runs the action, and the first row isn’t made the current one.

## 0.5.10 (2026-12-25)

Code written for 0.5.9 needs no change. Menus and confirmations inside a dialog and `confirmNear` behave differently, and so do row and batch actions in a table. `ConfirmPopover` also handles focus differently after a wait. The five changes are listed under Changed.

### Added

- `confirmDialog`, `confirmAt` and `confirmNear` take `onConfirm` and `errorText` to wait for a request. While it is pending the confirm button spins, repeat presses are ignored, and Cancel, Escape and outside presses do nothing. Success closes the confirmation; a failure keeps it open with the reason, to retry or cancel. Until the request settles, asking for the same operation again shows nothing and resolves as cancelled, even if another confirmation has replaced the first one, and on phones too. If the user has moved on by then (to a text field, a button, a table, or a dialog or menu opened later), the result doesn’t take the focus and Return doesn’t retry. For a `confirmAt` or `confirmNear` opened from a kept-alive page (`Activity`), switching to another page counts too, also when the page is inside a dialog. `confirmDialog` covers the whole window, so switching the page beneath it doesn’t count unless a field on the new page takes the keyboard. Phones use the system alert, which has no spinner and is shown again after a failure.
- The same three take `key`, which names the operation, such as `rule:12:delete`. The same key is the same operation, whichever window asks and however it is worded. Without a key, two requests are the same only in the same window with the same title, description and anchor (button or point). Pass one when several records share the same wording; otherwise the second record does nothing until the first settles.
- The same three take `alternative` (a third button, such as Don’t save) and `checkbox`. With either one they resolve to `{ action, checked }`, or `null` when cancelled; without them they still resolve to a boolean. The system alert on phones has no room for a checkbox, so `checked` is always `false` there.
- `ConfirmPopover` takes `errorText`, `alternative`, `checkbox` and `anchor`, and passes the checkbox state to `onConfirm`. Without `errorText` it still closes on failure.
- `confirmDialog`, `confirmAt` and `confirmNear` take `returnFocus`, a function returning the view that gets the focus back when they close.
- The button given to `confirmNear` can also be a function returning the current one. Tables rebuild their cells, and the popover moves to the new button.
- `RowAction` takes `confirm` to ask before running. `weight` defaults to `popover`, under the button or More; `dialog` uses a centered dialog. It waits for `run` and stays open on failure. `QueryTable`, `RowActionsCell` and `SelectionBar` all support it, and `run` receives the checkbox state as an optional argument.
- `actionMenu` takes a third argument `at`, the position of the right-click, where the confirmation opens. It moves from internal to experimental. Pass `row` as the second argument. Without it the menu can’t tell records apart, and until the action finishes on one record, choosing it for another at the same spot does nothing.
- `RowActionsCell` takes `paused`. While it returns `true`, presses neither run an action nor ask. It also takes `onAsk`, called just before a confirmation opens. `QueryTable` uses it to make that row the current one. Give every cell of a table the same object as `owner`, and an open confirmation moves to the new button when its cell is rebuilt.
- `QueryTable` takes `rowKey`, which identifies a record and defaults to the row’s `id`. It is how the table recognizes the same record after a background refresh replaces the row objects.
- `SelectionBar` takes `rows`, the selected records. A button is disabled while one of them is already running the same action. The bar inside `QueryTable` passes them for you.
- New `FormPane` (experimental): one layout for drawer forms and full-page forms. The body scrolls, the actions stay at the bottom, and a divider appears above them while more content is below. While `busy` is true the surrounding drawer can’t be closed.
- `FormActions` takes `hint`, a short note left of the buttons such as Unsaved changes.
- New `useDrawerLock` (experimental): while saving, `Drawer` doesn’t report `onDismiss` and `DrawerHeader` disables Back, Previous, Next and Close. Inside a `Dialog`, Escape and presses on the scrim do nothing either. `back` and `close` on `PaneHeader` take `disabled`.
- `Popover` takes `dismissible`. Set it to `false` and Escape, outside presses and the trigger no longer close it.
- `icon` is now optional on `SidebarItem`. Without it the item is a plain text row that lines up with the group title. Collapsed to a column of icons, the row shows the first character of its label, or `shortLabel` when given.
- `Sidebar` takes `collapsedAs`. Set it to `hidden` to collapse the whole sidebar to zero width, out of reach of Tab and screen readers. The default `icons` works as before.

### Changed

- Context menus and the `confirmAt` and `confirmNear` popovers opened inside a `Dialog` appear above it instead of under its scrim. While one is open, Escape closes only it; before, the dialog closed too.
- The `confirmNear` popover follows its button while scrolling, returns focus to the button when it closes, and closes when the button is pressed again, except while it waits for a request. Before, it stayed where it opened, focus was not returned, and pressing the button opened it again.
- If the user has moved on by the time `onConfirm` of a `ConfirmPopover` settles, the focus stays where they are: a text field, a table, another dialog or menu, another page, or wherever Tab took them. Before, it always went back to the button. In a window without `OverlayScope` at its root, a click on empty space also counts as moving on; wrap a single-window app in `<OverlayScope main>` to tell the two apart.
- A row action in `QueryTable` stays disabled through a background refresh until it finishes. Before, a refresh enabled the button again and the same record could be submitted twice. Rows with neither an `id` nor a `rowKey` can’t be recognized and work as before.
- Row actions and batch actions in `QueryTable` share one list of what is running. Until an action finishes on a record, the same `key` can’t run on that record again from the row, the context menu, a batch action or another table showing it. Before, a batch action only watched its own bar, so clearing the selection and picking the same rows ran it twice. Now only the record and the action count, not the wording. While one confirmation waits for its request, you can start another record or another action, even at the same spot with the same question, and a different selection doesn’t have to wait for the previous batch.

### Fixed

- In a real macOS window, focus did not reach the Cancel button when `ConfirmPopover`, `confirmAt` or `confirmNear` opened, so Return did nothing.
- With `skip` on `ConfirmPopover`, a second press before the first one finished ran the action again.

## 0.5.9 (2026-12-24)

List separators now follow one rule, plus a few additions. No code changes needed; update list screenshots if you compare them.

### Added

- `SectionList` gains `dividers`: fixed-height rows can draw separators too. Preview rows draw them by default.
- `LoadMoreBar` gains `compact`: a 28-high footer for single-column lists that only shows "8/12"; the update time is in the tooltip.
- New icons `inbox` and `inbox-filled`.

### Improved

- `SectionList`: a separator is also drawn between a header and its first row. A separator fades out when a row next to it is hovered, selected or the keyboard cursor, and the first one fades out while its header is stuck.
- Menus (`DropdownMenu`, `SelectMenu`, `Combobox`, `Cascader`, `MenuContent`, context menus) opened with the pointer no longer highlight the first row; a key press brings up the current row.
- `SidebarGroup` with `slide={false}`: the selected background moves to the new item at once instead of cross-fading.

### Fixed

- `SectionList`: the stuck shadow under a header sometimes stayed after scrolling back to the top.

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
