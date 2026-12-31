# Changelog

> What changed in each version and what to change when upgrading.

Each version has a tag of the same name in the repository (for example `v0.3.0`); the version is in `nsh.json`. NSH caches modules by version, so upgrade by tag. During 0.x, breaking changes to stable APIs go into minor versions; experimental and internal exports may change at any time, see `exports.json`.

## 0.5.33 (2026-12-31)

Table columns now report changes throughout a drag. Buttons, numbers and disclosure panels respond to state changes. Destructive actions have dedicated colors.

If you are upgrading from 0.5.27, also check drag handles, the desktop image viewer, status tag widths and the trigger layout in `ConfirmPopover` described in 0.5.28. The changes below supersede the resize callback and action column behavior described there. We did not verify the appearance on a 1× display.

### Added

- Three new exports are experimental. `Collapse` expands and collapses content according to `open`. `Digits` accepts a formatted string and rolls only the digits that change. `IconSwap` transitions between icons in the same space.
- `Button.done` accepts a success flag or count. Reset the flag to `false` before each attempt and set it to `true` on success, or increment the count for each success. Once `loading` ends, the button shows a checkmark for 1.5 seconds and announces completion. Its accessible name stays the same.
- `StatCard` gains `fullValue`: the full number behind an abbreviated value (“123.5M”). Hover shows it and screen readers read it.
- `Sparkline` gains `color`: the line, the fill and the dots all use it, ahead of `series` and `tone`. Use it when the line stands for a channel that has its own color in a chart on the same page.
- On phones, `ColumnChart`, `LineChart`, `ComboChart` and `Sparkline` can be read slot by slot: tap to stay on a slot, drag sideways to move along, and lift to stay on the last one; tap the same slot or outside the chart to close it. Swiping up or down still scrolls the page. With `onActiveChange`, `ColumnChart` and `LineChart` report the slot as they do on hover on desktop, and the page writes the readout below the chart; without it, `describe` shows in place of the axis labels. Before, a phone showed only the default slot of `ComboChart`.

### Changed

- `EmptyState` illustrations now appear on touch devices too. Full-page states use 192 × 112 illustrations in the theme color. Smaller areas such as tables use 128 × 75 grayscale illustrations. Use `illustrationAsArt` for a custom illustration with the full-page layout.
- `Avatar.placeholder` supplies a fallback image when the avatar URL is missing or the image fails to load.
- Buttons transition between the original icon, the loading indicator and the checkmark. Badge and pagination counts roll by digit. Stat card trend arrows change in place. Disclosure arrows move with the content, and calendar rows slide in when changing months. With reduced motion, numbers, disclosure height and month changes settle immediately, and icons use a short fade.
- `QueryTable` calls `onColumnResize` at each step of the drag as before. Passing the width back at each step now keeps the drag going on NSH 0.11. Releasing the pointer adds no extra call.
- `RowActionsCell` uses `moreSlot`: keeps the place of the “…” button when this row has none. `QueryTable` reserves this space when the text fits. In narrow tables it gives the space back to the text and keeps every menu accessible.
- Destructive actions such as Delete use a separate `danger-action` palette. Error and market colors stay the same. Older themes can omit all seven color tokens to keep their `destructive` palette. If a theme supplies only some of them, `assertTheme` reports the missing tokens.
- In the built-in dark desktop themes, secondary destructive buttons, including those in confirmation popovers, use a red fill at 10% opacity at rest, 18% on hover and 23% while held down. A selected button or one that keeps a popover open uses 28% with a 1pt inner border at 45%.
- In dark Whale, the current destructive menu item gets a dedicated highlight. The keyboard row in `QueryTable` uses this highlight only when a visible, enabled destructive action appears at the end of the row. An open row keeps its selected background.
- `RowActions` uses brand-colored text for ordinary row actions. Destructive actions in rows, menus and the selection bar use the new action red.
- Status tags gain a light fill and 8 points of padding on each side. An existing `Tag` with `variant="dot"` and no `tone` previously showed only text. It now includes a neutral dot and a light fill. Omitting `variant` still defaults to `text`.
- A `StatCard` number that does not fit goes from 30pt (28 on phones) to 20pt, and only a number that still does not fit is truncated, with the full number on hover. When one card in a `StatCardGroup` has to do this, the whole row does, and the cards keep their height. On phones, grouped cards share the row equally. The long-number example wraps the cards if a title or the smaller number still needs more room. It used to be cut right away, and `12,345,6…` does not say how many digits there are.
- The named back button in `PaneHeader` and `DrawerHeader` no longer shows an ellipsis: it writes the full name when it fits, “Back” when it does not, and only the arrow when there is no room for that either. Hover a shortened label for the full name; screen readers always read it. Tests that find this button by the text on screen should find it by its accessible name.

### Fixed

- Text that fits its cell in `QueryTable` no longer shows a tooltip repeating it on hover. Columns without `width` used to show one on every cell, and columns with it went by a rough estimate, so numbers and codes full of narrow letters often got one too. Text that is cut off still shows in full, including in columns sized to their content. When it cannot be sure, the table still shows the tooltip: on Windows when the estimate is close, on the web when the text fits by only a point or two or the cell has two or three lines and the estimate is close, and whenever the text contains a tab.
- On the web, `TextField` with only `defaultValue` shows that value. It used to be empty.
- On the web, the phone style of `Tabs` fills the 44 height of the bar and the selected line sits on the bottom rule. Tabs used to be only as tall as their text.
- In a narrow place, a long condition in the collapsed `FilterBar` ends with an ellipsis instead of sticking out of its container.
- `SeparatedText` no longer draws the dot at the end of a line that has room for the words but not for the dot. Text sized to its content draws none after its widest line. Before, macOS put the dot alone at the start of the next line, and the web broke that part in the middle, which could split an amount, a number, a time or an English word, or pushed the dot past the edge. A part wider than its container wraps inside it even when the text is sized to its content.
- The press area of `DragHandle` grows from 20 × 20 to 24 × 24. It looks the same.
- Closing `FloatingLayer`, `Popover` or `GrowMenu` by pressing an empty spot returns focus to the control that opened it, as `Drawer` already did. Before, focus was lost: Enter did nothing and the next Tab started at the top of the window. A `FloatingLayer` without `returnFocus` that never had focus leaves it alone. A control that has been scrolled out of sight does not get it back either, so the page stays where it is; Escape still returns focus to it.
- On macOS, pressing a `TextField` or `SearchField` outside to close a layer lets you keep typing in that field. Before, the caret went away once the layer had closed and nothing could be typed. This also holds when the app closes the layer a moment later, after measuring something first. A page that uses the nsh `Input` directly still does this until NSH is upgraded.
- After a press outside starts to close `FloatingLayer` or `Popover`, Enter and Space no longer press the button inside that had focus. Enter and Space bound to the window inside a `Drawer` stay quiet too.
- While `Drawer`, `FloatingLayer`, `Popover` or `GrowMenu` is closing, Tab no longer goes back into it.
- As soon as `GrowMenu` or `MenuContent` starts to close, Tab, the arrow keys and the first letters belong to the page. They used to wait for the animation to end, and Tab did nothing until then.
- A `Popover` reopened halfway through closing now behaves as if it had closed first: its content is created again and takes the focus. Focus used to stay on the trigger, and typing did nothing.
- When the page closes a `Popover` or `GrowMenu` while the focus is in a text field or on a button or row outside, the focus stays there. It used to be pulled back to the trigger, and whatever was typed next was lost.
- When a `Popover` is still open inside a layer and both close together, focus returns to the control that opened the outer one.
- A `Popover` that was never opened no longer puts focus on its trigger when the page takes it away.
- Shortcuts bound with `useWindowKeymap` inside a layer are released as soon as it starts to close. Before, they stayed until the animation ended, and ⌘⏎ in that time still submitted.
- “No data” and the numbers in `ComboChart` no longer sit on a grid line or a reference line.
- On phones, the inline `FilterBar` keeps refresh, clear and export at the right of the first row. More aligns with its neighboring chips and keeps a separate tap area. An option chip that would overflow shows the field name and selection count, such as “Issue type 2”. With larger text, a long name wraps to keep the count visible. Tap to see all options. Date ranges show both days and omit a repeated year. Screen readers still read both full dates. Expanding and collapsing restores the same chips and More count when the width and selection stay the same.
- Menus and select boxes leave enough width for options that mix Chinese with Latin letters or digits, so the longest one reads in full on macOS. Options like “余额USD” used to come out slightly too narrow and could end in an ellipsis.
- `ChatReplyReference` shortens the quoted text first and keeps the author's name whole; next to quoted text on desktop, the name is still at most 160 wide. A long quote used to squeeze a name of three characters into an ellipsis.

## 0.5.32 (2026-12-30)

A new way to pick a skin: six skin cards. Amber’s primary and warning colors move apart; if you use amber, primary buttons, links and warning tags change color after upgrading. Other skins stay the same.

### Added

- `SkinPicker`: radio cards for the skin, three to a row, each drawing a small chat page in that skin’s colors with a color dot and the name below. Same width and columns as `ThemePicker`.

### Changed

- Amber’s primary goes one step deeper (light `#9b4805`, dark `#db940e`), and its warning color turns yellower in this skin only (light `#95800f`, dark `#f2e252`), so a primary button next to a warning tag reads as two colors. Hover, press, link text and the chart primary follow. The dark `brand` accent becomes `#f59e0b`, same as light.

## 0.5.31 (2026-12-30)

Segments can say that something new arrived in another segment, and a group title's count rolls when it changes. No code changes needed to upgrade.

### Added

- `Segmented` options take `dot`: a primary dot in the top-right corner, for something new in that segment. They also take `flash`: each time the number changes, the segment lights up once in the light primary fill, for something that has just moved there.
- `ContentSwap` takes `instant` (switch without the animation when the content belongs to another object) and `onSwap` (the moment the new content is in place).
- Motion recipes for list rows that arrive, leave and move, and for content that opens by itself; see the motion inventory. `createRowShift` moves a row from its old place to its new one, and `playEnter` plays an entrance on something already mounted.

### Changed

- `Disclosure` on desktop: when `count` changes, the new number slides in from the direction of the change, like `Badge`. Mobile is unchanged.

## 0.5.30 (2026-12-30)

The submit button can show its shortcut on hover. No code changes needed to upgrade.

### Added

- `FormActions` adds `submitTooltip`: the submit button's hover hint, for its shortcut (“⌘↵”) or why it is disabled. Phones have no hover, so nothing is shown.

## 0.5.29 (2026-12-30)

The arrow and clear button in select triggers sit closer to the right edge, matching the left padding.

### Changed

- The desktop `SelectTrigger` (used by `SelectMenu`, `Cascader` and combobox fields) has a right padding of 10 instead of 15, and the clear button of a clearable `Cascader` moves with it. Content-sized triggers are 5 narrower. Menu check marks stay where they were, so they no longer line up with the arrow. Touch is unchanged.

## 0.5.28 (2026-12-30)

The image viewer is now a panel sized to the image that grows out of its thumbnail and zooms around the pointer. Dragging to reorder moves the whole row, and status tags and row actions have a new look. When upgrading, read the entries on reordering, `onColumnResize` and `ConfirmPopover` under Changed.

### Added

- `MediaViewer` gains `originOf`: tell it where the thumbnail is, and on desktop the viewer grows out of it and returns to it. `presentation="window"` fills a window opened just for viewing, with `onEntered` and `onExited`. `MediaViewerItem` gains `size` (original pixels): pass it when you know it, so the size is set before the image loads.
- Icons `smile`, `meh` and `frown`: the three levels of a three-level satisfaction rating.
- Icon `megaphone`: messages sent by the system, announcements.
- `Tag` gains the variants `status`, `level` and `category`: a status has a dot, a level and a category do not; a category takes no tone and is always gray. `dot` is the old name of `status` and still works.
- `Button` gains `ink="brand"`: text in the brand color, only with `ghost`, for text actions at the end of a table or list row.
- `IconBadge` gains the tone `brand`: a light brand fill with a brand icon.
- `LoadMoreBar` and the `more` of `QueryTable` gain `count`: `false` leaves out the number of rows, for rule lists matched in order.
- `ReorderRow`: the wrapper of one row in a reorderable list; it makes the whole row follow the pointer and the others move aside. `ScrollArea` gains `scrollValue`; connect the value of the same name returned by `createRowReorder` so the dragged row stays steady while the list scrolls.
- `RowActionsCell` gains `moreSlot`: keeps the place of the “…” button when this row has none. `QueryTable` passes it by itself, nothing to change.

### Changed

- `MediaViewer` on desktop no longer covers the whole window: a centered panel is sized to the image, with an overlay behind it that closes the viewer when clicked. 100% is one image pixel per point. `⌘0` is now actual size instead of fit to window, which is `⌘9`. The wheel, a pinch and ⌘ with scrolling zoom around the pointer. At either end the side button is disabled instead of going away. A single item has no side buttons and no filmstrip. Phones are unchanged.
- Dragging to reorder now lifts the whole row, the other rows move aside to show where it will land (a row gives way once the leading edge of the lifted row passes its middle), and `onMove` is called after the row has slid into place. The drop line and the card that followed the pointer are gone. The handle is always at the far left of the row, with the content to its right. If you build the list yourself, wrap each row in `ReorderRow` and connect `scrollValue` on the scroll container; `SectionList` needs no change. `handle` in `createRowReorder` now only takes `left`, the distance from the row’s left edge to the area you can grab, 8 by default; `right` is removed.
- `QueryTable` calls `onColumnResize` once on release instead of on each step of the drag (NSH 0.11 aborts the drag when it receives new columns). Code that reacted during the drag should read the width after release.
- Row actions in a table are aligned to the right, so “…” shares its right edge with the column settings button at the end of the header.
- A ghost button with `tone="destructive"` has no fill at rest, only red text; the light red fill and the red edge show on hover.
- `SectionList` group headers are 34 high instead of 40 and the group footer is 4 instead of 12: 16 from the last row of a group to the next header text, 8 from the header text to the first row.
- In the light mode of all skins, `background`, `card` and `chat-surface` are now pure white, `#ffffff`. Dark mode is unchanged.
- `RowActions` draws row actions in the brand color; actions such as delete stay red. The “…” menu and the selection bar are unchanged.
- Filters in effect (`FilterChip`, `FilterPicker`) use a light brand fill, brand text and a light edge, with the value in semibold.
- A status tag now has a light fill, a dot and text in the same color, instead of a dot and text with no fill. It has 8 of padding on each side; use `variant="text"` where that does not fit.
- The trigger of `ConfirmPopover` now sits inside one more `View`. `flex-1`, `w-full` and `ml-auto` on a trigger written as a function, and `self-end` in a row, no longer take effect: wrap `ConfirmPopover` in a `View` and put them there.

### Fixed

- `Popover` with a plain element as its trigger now returns focus to the trigger when it was opened with the mouse and closed with Escape or a button inside, and when Tab leaves it. Before, this needed a function trigger that passed `ref` to `viewRef`; without it focus was lost, or stayed on the next control. Focus you move elsewhere as it closes still stays there.
- `ConfirmPopover`, `confirmNear` and `confirmAt` move focus onto the page while the request runs, instead of leaving it on Cancel inside the bubble. Before, after confirming with the mouse on macOS or the web, switching pages while it ran and then pressing Return closed the bubble, so the reason it failed was never seen. On macOS, Tab could not reach the page either, and typing in a field you clicked did nothing; after confirming with the keyboard, pressing Return in that field sent the request again. With a `ConfirmPopover` placed in the page, Tab now goes to the control after its trigger; it used to start again from the top of the window.
- While a `ConfirmPopover` inside a `Popover` waits for its request, or a `FormPane` inside it is saving, pressing outside or pressing the trigger again no longer closes that `Popover`, as with `Dialog` and `Drawer`. It closes as usual once there is a result. Before, it could be closed and opened again, and the same item confirmed a second time, sending the request twice.
- Pressing Return or Space just after `confirmNear` or `confirmAt` succeeds, while the bubble is still closing, no longer opens it again, as with `ConfirmPopover`. They now fade out as they close; before, they vanished at once.
- `Popover` no longer closes when code moves focus out after Tab was pressed inside it. It used to take that for tabbing out.

## 0.5.27 (2026-12-29)

The selection bar marks destructive actions, table headers match the size of the cells, and TextField gains a gray fill. List rows can be dragged to reorder. Grouped rows on phones are a little tighter, and the arrow at the end of a row is easier to see. No code changes are needed.

### Added

- Colors `chat-surface` (behind the message list, the same as `background`), `rating-star` (a lit satisfaction star) and `primary-solid-hover` (hover fill for `primary-solid`, for pages that draw their own solid brand blocks; the library’s buttons do not use it).
- `TextField` gains `variant="filled"`: a gray fill with no border until it is focused, when the border takes the accent color, and a darker placeholder. Use it when two inputs share a screen and must read apart, such as a question for AI next to a message to a customer. The fill is the one `SearchField` uses for `filled`. On phones a multiline field keeps the card fill of other multiline fields and gains a border while focused.
- Icon `shield`: marks sensitive or protected content. Keep `lock` for no access and for locked items.
- Icons `book` and `book-filled`: for entries such as a knowledge base or a set of documents. Use the filled one for the current page; the icon rail has its own drawing at 20. Keep `file` for a single file.
- List rows can be dragged to reorder: `createRowReorder` handles the drag, the drop position and auto-scrolling, `ReorderHandle` is the handle on a row, and `ReorderArea` wraps the scroll container to draw the drop line and the card that follows the pointer. `SectionList` takes `reorder` directly; other lists put the handle in the new `handle` prop of `ListRow`. On drop it only calls `onMove(from, to)`; the caller reorders and saves. The drop is judged against where the list is at that moment, and releasing outside it calls nothing; neither does a drag during which, from press to release, rows were added, removed, reordered or replaced. The area you can grab is 24 × 24 and works with a mouse only, so also provide Move up and Move down for keyboards and screen readers. Desktop and web only, phones show no handle.
- Icon `grip`: six dots, for the reorder handle.

### Changed

- Batch actions in `SelectionBar` and `QueryTable` marked `destructive` have red text, like the buttons at the end of a row. Before, only row buttons, menus and the confirm button turned red.
- Red buttons at the end of a row and in batch actions (`Button` with `ghost` and `tone="destructive"`) no longer darken their fill on hover, on press or while their confirmation is open. They gain a 1pt red border instead, so the text stays readable when the row itself darkens: across six skins in light and dark, the lowest contrast goes from 3.65 to 4.54. The size is the same, and red text in other variants is unchanged.
- Column names in `QueryTable` on desktop go from 12 to the size of the cells: 13 by default, still 12 when compact. A column sized tightly for 12 may now cut its name off; give it a few more points. Phones are unchanged.
- A focused multiline `TextField` only changes its border, without the soft ring around it. Single-line fields are unchanged, and an invalid field keeps its red ring.
- Read-only gray tags (`Tag` with `soft` and `neutral`) are filled with the translucent `fill-subtle` instead of `secondary`, so they show on hovered rows, open rows and cards. Across six skins in light and dark, the smallest color difference from the ground goes from 0.002 to 0.034; the standard asks for 0.025. At rest they are slightly darker in light mode and slightly fainter in dark mode, at the same size. Pressable gray tags keep their solid fill, because hover and press each go a step darker.
- `TouchRow` and `TouchValueRow` on phones are at least 48 tall instead of 52, so a group of ten is 40 shorter. The line between rows runs from the text to the right edge of the card instead of stopping short.
- The arrow at the end of a row on phones is now `chevron-right` from the icon set, in `text-tertiary` instead of a 30% gray. Its contrast on the card goes from between 1.7 and 2.5:1 to over 4.5:1. The color name `disclosure` stays and equals `text-tertiary`.
- `grouped`, the page color behind grouped rows on phones, now equals `plane` on desktop. Light mode no longer uses its own `#f2f2f7`.

### Fixed

- When a pushed page in `TouchPageSheet` has no `back`, or a blank name, the back button on Android reads “Back”; it used to have no name. Without `onPop` there is no back button, which used to do nothing when pressed; swiping right and the system back stay on that page, without popping it or closing the sheet.
- With `dismissible` set to `false`, `TouchPageSheet` on iOS is no longer closed by the system back, such as the screen reader’s back gesture.
- While `QueryTable` swaps rows over a few frames, ↑↓, page keys, Home, End and Enter are no longer lost: they replay in order once the swap is done. Enter opens a row only if it is still the one you were on when you pressed. Keys pressed while a request is pending are still ignored.

## 0.5.26 (2026-12-29)

Sliders can point out places on the track, and pressing one jumps there. When an icon tab bar runs out of room, the extra tabs can go into More. No code changes needed.

### Added

- `Slider` takes `marks` and `onMarkPress`: points out places on the track, such as issues found in a recording. Pressing one jumps there, and dragging still works however many there are. Point near a mark, or hold a finger on it, and it darkens, with its label above it; the jump happens on release. With the slider focused, ⌥← / ⌥→ go to the previous / next mark, the same as pressing it. With `onMarkPress`, pressing a mark no longer calls `onChangeEnd`. Neutral, warning and error marks differ in height as well as color. The type `SliderMark` is exported too.
- `DockTabs` takes `more`: entries that do not fit move whole into More at the end, none cut in half, and the current entry always shows. When a hidden one has a badge, the dot is on More and the menu says which. Menu rows drag back onto the tab bar, or use Move to front from the keyboard. Without it the bar scrolls sideways as before. The type `DockTabsMore` is exported too.
- `DockTabs` takes `handle`: called once on creation with `focus()`, which moves focus to the current entry's tab. Use it when a shortcut jumps to this bar. The type `DockTabsHandle` is exported too.

## 0.5.25 (2026-12-29)

A round of keyboard and focus fixes. A group of rows you can press, such as a legend or a bar list, is now a single Tab stop. No code changes needed; tests that press Tab several times to reach a row, or that find a dialog by its role, need changing.

### Changes required when upgrading

- A legend, a bar list with `onOpen` and a readout table that stands in for the legend are now one Tab stop each. Arrow keys move inside, and Home and End go to the first and last row. Every row used to be a stop, so tests that press Tab several times to reach a row should use the arrow keys.
- `Dialog` reports its dialog role once, on the modal layer, whose test ID is `<testID>-layer`. The card at `<testID>` still takes the focus and keeps its name, but no longer calls itself a dialog too.
- A placeholder that does not fit is no longer covered by an extra layer, so `<testID>-placeholder-tip` is gone. To check whether a placeholder is cut, hover the field and look for the full text in the tooltip.

### Added

- The placeholder of `ComposerFrame` ends in an ellipsis when it does not fit and shows in full on hover, like the other fields.
- `Tag` gains `returnFocus` and `viewRef`. When removing a tag waits for a request, `returnFocus` takes the focus as the tag goes away. If a confirmation dialog stays open until the tag is gone, set `returnFocus` on `confirmDialog` instead. When the last one is gone, `viewRef` lets you move the focus to the “add” tag.
- `ChoiceList` without `invalid` follows the `Field` around it: with an `error`, the frame of the whole list turns red. The search box inside does not, and screen readers do not call it invalid.

### Fixed

- With the command palette open, Tab no longer reaches the page behind it. Moving down to the last row keeps the 8 points below it, so the row no longer touches the footer.
- After a drawer closes because you pressed a blank area, the focus returns to the button that opened it (the window root needs an `OverlayScope`). Escape pressed on the resize edge returns the focus too.
- When `Drawer`, `FloatingLayer`, `GrowMenu` or `Popover` closes with Escape, Return and Space pressed on a button or field outside before the animation ends are no longer swallowed. The same goes for a `GrowMenu` closed by a press outside. After closing with Return or a button inside, and for ⌘Return, presses still count only once the layer is gone.
- While `Drawer`, `FloatingLayer` or `Popover` is closing with the focus still inside, because a right click outside closed it or you tabbed back in, its buttons no longer respond. A left click outside is not covered yet for `FloatingLayer` and `Popover`: until they are gone, Return and Space still press the button inside.
- Right-clicking a `TextField` or `SearchField` whose placeholder is cut opens the paste menu as usual. The cut is also more exact: every character that fits stays, and combined ones such as が, keycaps and family emoji are never split.
- `SelectMenu` searches option names only. Searching for “error” used to find options marked with an error, and the reason an option is disabled was searched too.
- In `ComboChart`, the slot you point at changes color only. It no longer turns bold, so its neighbors on the x axis stay. The focus ring now also goes around the values above and below the chart, and the seams in stacked bars sit on whole points, so they are no longer blurry at 1x.
- The dash of a mixed `CheckBox` is a solid 8 × 2 bar, clear at 1x.
- When `AvatarCropper` is too narrow for two columns, its previews go under the crop area instead of out of the dialog.

## 0.5.24 (2026-12-28)

You can now choose the slot a combo chart rests on and where its readout goes, and a target line on a bar list can mark only the values. No code changes needed; tests that find charts by English legend or screen reader text need a look.

### Added

- `ComboChart` gains `current`: the slot shown while nobody points at the chart, such as “now”. The tint rests there, its x label turns bold, only its values are written on the chart, leaving out any that do not fit, and screen readers read them all. Pointing at another slot shows that one first, and the chart returns when the pointer leaves.
- `ComboChart` gains `readout`: `dock` keeps the readout under the chart; `none` leaves it out, so the page can write it elsewhere from `onActiveChange`. Without it the readout still follows the pointer where it fits and moves under the chart where it does not.
- `ComboChart` gains `tickCount`, the number of ticks on the y axes, fewer when the chart is too short for them. `left` and `right` gain `tick`, which changes how the ticks are written and leaves the readout and the values on the chart alone. `references` gain `tag`, the words on the tag beside the line.
- The `target` of `BarList` gains `missed`: `value` turns only the value that misses and its mark red, and the bar keeps its own color. With a target, `legend={false}` hides the legend.

### Fixed

- In `ComboChart`, pointing at a slot that misses the target no longer covers the red ring on the line with a plain dot.
- English legend items now all start with a capital letter: “below Target” is “Below Target” and “above Limit” is “Above Limit”. “On target” in the `BarList` legend is now “Met”, which also reads right for an upper limit; screen readers say “Target met”.

## 0.5.23 (2026-12-28)

Status icons are now one solid set, used only where the eye has to find them. Dialog titles, field errors and retry rows no longer have an icon, and alert text is neutral. Existing code still compiles; themes need one more token, and a few places are worth a look.

### Changes required when upgrading

- `icon` and `tone` of `Dialog` are deprecated; remove them. The confirm button’s `tone="destructive"` carries the danger, errors and warnings go in an `Alert` in the body, and an avatar or a tag goes in `header`. If you still pass them, they are still drawn.
- When `Field` or `FormRow` has an `error`, a `TextField`, `FixedTextField`, `SearchField`, `TimeField`, `ComposerFrame` or `SelectTrigger` inside it without `invalid` now gets a red border and reports invalid to screen readers. When a field holds several controls and only one is wrong, pass `invalid={false}` to the others.
- `${errorTestID}-icon` of `Field` is gone; tests that look for that icon need changing.
- New color token `info-strong`: the info icon next to neutral text. If you generate your theme with `theme-import.ts`, run it again after upgrading (`node <library>/theme/theme-import.ts --app .`); otherwise `assertTheme()` reports the missing token. Without that step the app still runs, but info icons turn pure black, which is almost invisible in dark mode, and `nsh check` fails in `StatusIcon.tsx`. In your own skins, set it for light and dark, with a contrast of at least 3:1 on the 10% `info` fill.
- Replace status icons you draw yourself with `warning`, `circle-x` or `info` by `StatusIcon`, and an icon with one line of text by `StatusText`. The three line icons are still there for menus, clear buttons and empty states.

### Added

- `StatusIcon` picks the shape and color from `tone`: a triangle for warning, an exclamation mark in a circle for error, a check in a circle for success and an i in a circle for info, so the outline alone tells them apart. The icon names are in `STATUS_ICONS`.
- `StatusText`: an icon with one line of status, next to a field, a row or a message. When it wraps, the icon stays on the first line; `announce` has screen readers say a result that appears after an action.
- Icons `warning-filled`, `circle-alert-filled`, `circle-check-filled` and `info-filled`, plus `info-small` for small text.

### Changed

- `Alert`: the title and text are always neutral, and the tone colors only the fill and the icon. On desktop every icon is 14, and the gap between icon and text at `sm` goes from 6 to 8.
- `toast`, `Alert`, `attention` of `StatCard` and a failed `ChatDeliveryIndicator` use the new icons; errors no longer show a triangle or a circled X. The info icon of `toast` (also the default when `tone` is not set) goes from gray to blue, matching `Alert`. The gap between icon and text in the sticky banner on phones goes from 10 to 8.
- The `warning` and `destructive` icons of `IconBadge` use the stronger base colors, and `success` uses `success-strong`.
- The ⓘ of `HelpTip` goes from 12 to 14, with a shape drawn for small sizes.
- The `error` mark on `Segmented` and `SelectMenu` options is now the circled exclamation mark used for errors, and goes from 12 to 14.
- Error text of `Field`, `RetryRow` and the reasons shown in filters when a range is reversed are text only, aligned with the control. Screen readers announce the reason when a `RetryRow` appears.

### Fixed

- A text field in a `Popover`, `Dialog`, `Drawer`, `FloatingLayer`, `TouchSheet` or `TouchPageSheet` opened from inside a `Field` no longer takes that field’s label as its own accessible name.

## 0.5.22 (2026-12-28)

Text fields report the caret, and your own plots have ready-made colors. No code changes are needed.

### Added

- `TextField` takes `onSelectionChange`, which reports the caret or selection while the field has focus. After another button is pressed, the last report is still where the user left off, so you can insert there. The type `FieldSelection` is exported too.
- New `chartClass`: colors for plots you draw yourself with `nsh/base/plot`, the same set the library’s charts use. Write `chartClass('success')` for a semantic color, `chartClass({ series: 2 })` for the series colors in order, and add `soft` for a lighter step; the second argument picks nodes, links or lines. The type `ChartPart` is exported too.

### Fixed

- With both `continues` and `collapseAfter`, `Timeline` no longer draws an extra connector above the “Show more” row.
- Components written directly in `leading`, `aside` or `children` of `PageIntro` are built once. They used to be built twice, both alive, so requests and timers inside ran twice.

## 0.5.21 (2026-12-28)

The whole library was checked against the new component standard: state colors, sizes, corner radii, keyboard use and accessible names are now consistent. Where a prop was renamed, the old name still works. Themes need a few new tokens. Review tests that compare screenshots or find controls by accessible name or `testID`.

### Changes required when upgrading

- New color tokens `primary-pressed`, `destructive-pressed`, `primary-solid-pressed` and `destructive-solid-pressed` (pressed colors) and `chart-brand` (the main chart color). If you generate the theme with `theme-import.ts`, run it again after upgrading (`node <library>/theme/theme-import.ts --app .`), or `assertTheme()` reports them as missing. For a skin you write yourself, give each a light and a dark value. When a skin changes a color whose hover or pressed step is a fixed color in the default theme, it has to give that step too, or `theme-import.ts` names the one that is missing.
- `Segmented` turns into a dropdown when it does not fit. Tests that find an option by `<testID>-<value>` need to open the dropdown first and then look for `<testID>-list-option-<value>`.
- A loading `Button` or `IconButton` is no longer disabled: it is announced as busy, ignores presses and keeps focus. Tests that expect it to be unavailable should check `busy` instead. The same goes for a running action in `RowActionsCell` and `SelectionBar`, which now shows a spinner rather than fading.
- Accessible names are more complete, so tests that find controls by name need changing: the remove button of a tag is “Remove …”, the close button of a toast includes its title, a copyable value reads its label, its value and “Copy”, a row’s details button includes the row’s name, a pressable `StatCard` also reads its secondary figures, and `GrowMenuFooter` reads the line below the name too.
- The current row of `SectionList` and `QueryTable` now follows its record instead of its position. Rows without an `id` field need a `rowKey`; without one, no row is current after the data is refreshed.
- When a `Combobox` searches remotely with `onSearch`, set `loading` to true as soon as the user types, not after the debounce: while it is true, the options of the previous search and the retry row cannot be chosen.
- A `confirmDialog` with `destructive` opens with the focus on Cancel: Enter cancels, and one Tab reaches the confirm button. Tests that work it from the keyboard need a different number of Tab presses.
- Add `antialiased` to the root view of every window (see Quick start). Without it macOS thickens light text on dark backgrounds, and the strokes of Chinese characters run together.

### Renamed, old names still work

There are four rules: a name that is not visible is `accessibilityLabel`; waiting is `loading`; a chosen item is `selected`; different looks are a `variant`, not a boolean. When both are given, the new one wins.

| New | Components and old names |
|---|---|
| `accessibilityLabel` | `label` of `Avatar`, `Badge`, `ChatDeliveryIndicator`, `CheckBox`, `CopyText`, `DockIconTab`, `GrowMenuTrigger`, `IconBadge`, `InlineAction`, `MediaButton`, `PresenceDot`, `Progress`, `RatioBar`, `SegmentBar`, `Slider`, `TouchAction`, `TouchTrigger` |
| `loading` | `busy` of `AvatarCropper`, `FormActions`, `RetryRow`; `pending` of `ChatMessage`, `RecordDisclosure`; `refreshing` of `FilterBar`; `submitting` of `TouchComposer`; `active` of `Shimmer` and `ShimmerText`; `loadingText` of `ChoiceList` |
| `selected` | `active` of `SidebarItem`, `TabPanel`; `current` of `ChatBubble` |
| `variant` | `dot` and `ring` of `Badge`; `iconOnly` of `ColumnSettingsButton`; `compact` of `Dock`; `mode` of `FilterBar`; `surface` of `FloatingLayer`; `footer` of `GrowMenuTrigger`; `bare` of `Kbd`; `flush` of `ListRow`; `scrim` and `inverse` of `LongPressMenu`; `framed` of `MediaButton`; `ring` of `PresenceDot`; `selectedTint` of `RadioRow`; `indicator` of `RevealableValue`; `size` of `SectionHeader`; `rail`, `collapsed` and `collapsedAs` of `Sidebar`; `collapsed` of `SidebarAccount`, `SidebarGroup`, `SidebarItem`, `SidebarStatusEntry`; `shape` of `SkeletonRows`; `compact` of `SortMenu`; `joined` of `StatCardGroup`; `titled` of `TouchComposer`; `plain` of `TouchGroup`; `weight` of `RowActionConfirm` |
| Callbacks | `onSelect` → `onChange` of `RadioRow`; `onToggle` → `onPress` of `RecordDisclosure`; `onToggle` → `onChange` of `RevealableValue`; `onDensity` → `onDensityChange` of `ColumnSettingsButton`; `onFocusIn` → `onFocusChange` of `RowActionsCell` |
| Tone and color | `destructive` → `tone="destructive"` of `FormActions`; `borderClass` → `tone` of `ChatBubble`; `detailClass` → `detailTone` of `TouchRow`; `tone` → `colors` of `Avatar`; `accent` → `colors` of `ThemePicker`; the values `muted` and `default` → `neutral`; `good` and `bad` of a metric change → `success` and `destructive`; the chart tones `chart-1` to `chart-5` → `series={1}` to `series={5}`, and `brand-soft` → `tone="brand"` with `soft` |
| Others | `ringed` → `hovered` of `Avatar`; `open` → `expanded` of `Chevron`; `stacked` → `orientation="vertical"` of `ComposerFrame`; `hoverCopy` → `reveal` and `textClass` → `textSize` of `RevealableValue`; `size` → `textSize` of `SeparatedText` and `SeparatorDot`; `leading` → `leadingShape` of `SkeletonRows`; `size="inline"` → `variant="inline"` of `EmptyState`; `size` of `StatStrip` takes `xs` and `sm`; `size="default"` → `md` of `SidebarItem` and rail `Tabs` |

In `ChatJumpToLatestButton`, `text` is now `label` and the former `label` is `accessibilityLabel`; `title` and `label` of `SidebarStatusEntry` change the same way. Without the new names the old meaning applies. These are no longer needed: `selectOnPress` of `ListRow` and `SectionList`, `ring` of `Avatar`, `medium` of `Tag`, `width` and `rail` of `SidebarAccount`, `copyLabel` of `DescriptionItem`.

### Added

- `SelectTrigger` gains `opens`: whether it opens options (the default, with a double arrow) or a panel such as a calendar or a time range (`panel`, with a single arrow pointing down).
- New public component `LinkedText`: text with links in it, each reachable with Tab. `ToastLayer` is now experimental.
- Inputs gain the missing `readOnly`, `invalid` and `disabled`: `TextField`, `SearchField`, `TimeField`, `ComposerFrame`, `TouchSearchField`, `TouchComposer`. `TimeField` gains `size`.
- Images gain loading and failed states: `loading` and `failed` on `MediaButton`, `onRetry` on `MediaViewer`; `AvatarCropper` says why when a picture cannot be read.
- `Shimmer` gains `radius`: the band of light takes the corner radius of what it wraps. Use `xl` around a whole card, so no light shows past its corners. `viewRef` on `FilterChip` and `clearable` on `DateRangeEditor`.
- `Avatar` gains `hovered`, `pressed` and `disabled`; `Card` gains `selected`; `StatCard`, `TitleSelect`, `CommandTrigger`, `ThemePicker`, `LanguagePicker` and `SwatchPicker` gain `disabled`; `CommandTrigger` gains `expanded`.
- `Drawer` gains `accessibilityLabel`, `autoFocus`, `returnFocus` and `level`. The splits of a `Dock` and the width of a `Drawer` can be changed from the keyboard.
- `FloatingLayer` gains `returnFocus`: if Tab has moved into the layer by the time it closes, focus goes to the view returned here. It defaults to the anchor. A layer placed at a selection or docked to the window needs one.
- Controls that go away once pressed can name what takes the focus: `returnFocus` on `Button`, `IconButton`, `ToolbarButton`, `InlineAction`, `LoadMore`, `Alert`, `EmptyState`, `ChatReplyReference`, `ChatJumpToLatestButton`, `CallPanelHeader`, `ToastHost`, `ToastLayer`, and on `back` and `close` of `PaneHeader`. Without it nothing changes: the next Tab starts at the top of the window.
- `focusable` on `MediaButton` and `viewRef` on `Disclosure`. `focusedField()` can be asked about one window: pass what `useOverlayWindow()` returns; without it, the window focused last is used.
- `FloatSurface` gains `onTouchStartCapture`: it hears every press inside the surface first.
- `QueryTable` and `RowActionsCell` gain `rowLabel`, so the accessible name of a row action says which row it belongs to.
- `SectionList` gains `rowKey`, which tells it which record is which after the data changes, and `onMovePastStart`, called when ↑ is pressed again on the first row, for giving the focus back to a search field above.
- `ListRow` gains `checked` for lists where one item can be picked: `true` draws a check at the end of the row, `false` on the other rows keeps the same space, so text does not move when the choice changes.
- `ListRow` gains `onPointerMove`, called only when the pointer really moves over the row. Use it instead of `onHoverChange` in suggestion lists whose current item follows the pointer: once arrow keys scroll the list, a pointer at rest reports hover too and would steal the current item.
- `Button` gains `autoFocus`: it starts with the focus when the dialog it is in opens. Meant for Cancel in a dangerous confirmation.
- `tone` on `InlineAction`, `surface` on `InlineLink`, `pressedIcon` on `ToolbarButton`, `onError` on `CopyText`, `defaultMonth` on `SkinnedCalendar`, `action` on `TouchTabBar`, `defaultOpen` on `SwipeRow`, and `series` and `soft` on charts.
- `Timeline` gains `continues`: the last item also gets a connector, for long lists with one timeline per row. New `ChromeFillContext`: the gap around a presence dot follows when the rail’s color changes. Inside a `ListRow`, the gap around presence dots and overlaid badges now follows the row’s hovered and selected color.
- `ListBox` gains `variant="framed"`: it draws the border itself, with the same corner radius as a card and concentric with the rows.
- Dozens of leaf components gain `class` for layout.
- `Segmented` options take `disabled` and `disabledReason`, for when just one segment can’t be chosen. It drops to 40%, can’t be pressed, arrow keys skip it, hovering shows the reason, and screen readers read it after the name. Inside a pressable card or list row, pressing it doesn’t trigger the row.
- `Segmented` options take `error`: a warning icon follows the name, stays when you switch to another segment, and screen readers say “Has errors”. Use it in forms filled in per language or per level.
- `Segmented` options take `icon`, drawn before the name.
- `Segmented` takes `dropCounts`: when space runs out, counts go first, and it becomes a dropdown only when the names don’t fit either. Both come back when there is room, and screen readers always read them. The width doesn’t shrink when a count gets shorter. Without it the whole control becomes a dropdown, with the counts inside the options.
- `SelectMenu` options take `error` and `disabledReason`: something inside the option still needs fixing, and why it can’t be chosen. When a `Segmented` becomes a dropdown, both are still shown and read.

### Changed

- Pressed is one shade deeper than hover everywhere; nothing turns transparent when pressed. Hover, pressed, selected and current rows of a list share one fill layer, so they no longer add up.
- A loading button no longer fades to 70%, so its label stays readable. A button without an icon shows its spinner over the label, so the width stays the same and no gap is kept for it beforehand. When an action opens its own confirmation inside `run` (`confirmDialog`, `confirmAt` or `confirmNear`), the button stays pressed while it asks and spins only after it is confirmed.
- `destructive` in `confirmDialog` now draws the confirm button in solid red instead of red text on a light red fill. Confirm popovers (`confirmAt`, `ConfirmPopover`) are unchanged.
- Hovering an `Avatar` no longer draws a brand-colored ring; a light layer covers the picture instead. The step in progress in a `Timeline` has a ring around it, and steps without a title sit on one line. The gray comparison line in charts is darker, and the corner radius of `ComboChart` columns, `BarList` bars with a target and reference tags goes from 3 to 4.
- Pointing at one item in a `DonutChart`, `ChartLegend` or `BarList` dims only the other shapes; names and values stay as they are, and rows that can be pressed have a hover and a pressed ground. The dot at the end of a line and the seams between segments take the color of the surface the chart is on, so nothing shows a white edge on a selected card.
- Every row on a chart that can be pressed (legend, the table that replaces the legend, the list beside a donut, horizontal bars) now accepts a press at least 24 high, 44 on phones, without overlapping its neighbors. On desktop only the table looks different, each row 2 taller; on phones all of these rows are 44 apart.
- Titles in `PaneHeader`, `CallPanelHeader`, `Alert`, `EmptyState` and `ConfirmPopover` are semibold instead of medium. A single-line `ComposerFrame` has round ends, and `ChatJumpToLatestButton` without text is a circle.
- Unchecked boxes, unselected radio circles and the unreached part of a slider are darker, above 3:1. Focus rings are all 1.5 thick with a gap of 1.
- Tooltips leave a little faster: 150 → 100 ms.
- When the page changes, the selected fill of a `SidebarGroup` moves to the new item at once instead of sliding. `slide` is no longer needed.
- A focused `ComposerFrame` has a solid 1 pt edge instead of a translucent edge with a glow, and the focus ring inside `ScrollArea` is solid too. Both reach 3:1.
- `ListRow` has `selectedTone="accent"`: a light tint of the primary color for the open item in a main list. The color token `row-selected` now holds this tint; a flush row that is selected uses `selected-tint`, like an inset row.
- `Combobox` with `multiple` and `ChoiceList` with `mode="multiple"` have a checkbox on the left of every row instead of a check at the end, so it is clear that several can be picked. In `TreeEditor` the disclosure arrow comes first, then the checkbox and the text. On phones, `TouchRow` with `checkRole="checkbox"` and sheets with multiple selection have the round box on the left too. Single selection is unchanged, with a check at the end of the row.
- A desktop `Switch` that is off now has a light track, a dark edge and a 12 pt gray thumb, so its outline can be seen. The on state and the phone switch are unchanged.
- Desktop `Card` radius 16 → 14; the text of check and radio rows 12 → 13; full rows keep their height, the `inline` `RadioRow` is laid out 20 high instead of 16, like `CheckRow`; a `ListRow` with a `footer` is 8 taller, with the same padding as other rows; side padding of the smallest field 6 → 13; text in multiline inputs starts 4 further right.
- Dropdowns are as wide as their longest option, end at half a row when there are more, and open with the selected option in view. Text in a menu starts on one line.
- The `tray` look of `StatCard` is one flat panel instead of a card inside a card. A selected `tile` has a fill and a check mark at the top right instead of an outline; with `attention` it keeps the warning border.
- On a pressable `Card`, hover, press and selection only change the fill of the whole card and the border stays as it is. In 0.5.17 the border of a `tile` darkened on hover.
- Notice dots on tabs, icon buttons and the collapsed sidebar use a stronger color on the selected fill and keep a ring in the fill of their cell, so they reach 3:1 in every skin, light and dark.
- `ChatUnreadDivider` uses the brand color with a short line on each side, so it stands apart from the date divider. “Read” in `ChatDeliveryIndicator` is a check mark in a solid circle.
- `QueryTable` no longer fades its content while refreshing; the footer says so only after 0.3 seconds. Skeletons line up with the real content.
- A checked row in `QueryTable` no longer gets a fill, only its checkbox changes; the open row and the current row for the keyboard each have their own fill. Checking a row with the mouse does not make it current, but the arrow keys continue from it; while a detail is open they continue from the open row instead of jumping to the first one.
- `QueryTable`: when the focus is on the checkbox or an action of a row, that row becomes the current one. Since 0.5.11 no row was made current then.
- With ↑ and ↓, `QueryTable` scrolls only when the next row is out of view, and just far enough to show it. It used to move by one row on every press.
- The `ghost` look of `SelectTrigger` (sort, page size) also has the double arrows, right behind the value.
- The current page in a `SidebarItem` is no longer bold. Each sidebar group and each `SectionList` takes one Tab stop, with the arrow keys moving inside.
- After opening a `Combobox` or `Cascader` without a value by mouse, the first ↑ goes to the last option instead of the first.
- Dialogs and popovers move focus to their first input when they open; a `Popover` closes when Tab leaves it. Toasts are drawn above dialogs.
- With Reduce Motion on, popovers only fade, in 0.08 seconds. Dialogs, the picture viewer, the command palette and toasts continue from the current frame when closed while opening, or reopened while closing.
- `CopyText` and copyable description items always show the copy icon, and a failed copy shows a toast by default.
- `variant="icon"` of `ColumnSettingsButton` is 24 instead of 28, like the other icon buttons in a table header.
- With a range already chosen, `DateRangeEditor` opens on the month of its start date instead of the current month.
- The main chart color of the amber skin is a deeper orange in light mode, and greens that mean done or on target are one step deeper in light mode. The neutral skin is pure gray, the neutral and amber skins gain values for hover, pressed, dividers and hint text and a brighter offline ring in dark mode, and the ocean and rose skins gain a pressed color for the primary button on phones.
- The base, whale, ocean and rose skins get new values: hint and placeholder text reaches 4.5:1; dividers are translucent and show on gray and sidebar grounds; hover, pressed and the current menu row can be told apart; online and offline dots reach 3:1 on the darker icon rail and on selected rows; the tooltip bubble is opaque; the main chart color of the base skin is a deeper cyan, `#007a7a`, in light mode.

### Fixed

- `Highlight`: a dozen or more matches in a line too long to fit closed the whole app (engine `invalid key`). Any number of matches now shows as usual. Usage is unchanged.
- In a `Dialog` or `Popover`, Enter now opens the current row of a `QueryTable`, and the arrow keys work in a `SectionList`.
- In a `QueryTable` with buttons in its cells or row actions, pressing ↓ after tabbing in lost the focus, and Enter did nothing.
- A searchable `Combobox` or `SelectMenu` with a value opened at the top, so the selected option could be out of view, and Enter right after opening it from the keyboard switched to the first option. It now opens on the selected option. The selection sheets, `Cascader` and menus on phones, and the tree in `FilterBar`, open there too. When the options arrive after the list is open, it moves there once they do.
- When the data of a `SectionList` or `QueryTable` was refreshed and a row was added above, removed or moved, Enter opened a different record. The current row now stays on its record; if that record is gone, it moves to the next one, and if none is recognized, no row is current.
- A `SectionList` lost the focus when its data was refreshed while a row had it, so the arrow keys and Enter did nothing.
- In a `Combobox` with remote search, pressing Enter right after typing chose the first option of the previous search.
- When a `Dialog` or `Popover` with scrolling content was drawn in a cell of a `QueryTable`, its buttons could not be pressed; the press went to the row underneath.
- `SkinnedCalendar`: the number of the selected day disappeared under the pointer; pressing the month or year in the title squeezed all the months into one line; picking a range showed nothing after the first press.
- `DateRangeEditor`: an end date in the first days of the next month, shown at the end of this one, was hard to read; hovering a date box was barely visible in light mode.
- `DateRangeEditor` with time: when the end was before the start on the same day, Apply was dimmed without a reason, and without `isValid` it could still be applied. It can no longer be applied, the reason takes the place of the day count, and both time boxes get a red edge.
- `FilterBar`: Tab closed the Filter panel, so the keyboard could not reach Clear filters, the × of each condition or Back; when the second step was a date, the focus did not follow.
- The editor of a required date condition in `FilterBar` still offered Clear.
- The first item of a `GrowMenu` submenu sat 1 higher than its parent row.
- `FilterBar`: a tree condition opened from the Filter menu left a gap 20 wide on the right, so row fills and dividers stopped short of the edge.
- `SkinnedCalendar`: days, arrows, months and years now react when pressed; the weekday row can’t be pressed and no longer reacts to the pointer; the height stays the same for months of five weeks and when the month table opens.
- A `Tag` that can be removed or selected, and the tabs of `DocumentTabs`, had two layers of fill when pressed, which left the text too faint.
- A disabled submenu in a `DropdownMenu` still changed its fill on hover.
- `TouchCascader` ignored `variant="ghost"` and stayed a filled, full-width field.
- The edge of an unchecked box was too faint on the open row and the current row of a `QueryTable` or `ListRow`, and on the current row of a `TreeEditor`.
- The dot for a plain count in a collapsed `SidebarItem` was drawn in red.
- `DonutChart` disappeared when switching from dark to light (an NSH issue, worked around).
- Very short bars in `BarList` had pointed ends; dates under `ColumnChart` and `LineChart` overlapped.
- `MediaViewer` had a see-through backdrop, so text from the page showed through. Rebuilding `items` with the same pictures while it is open no longer resets the zoom or sends a picture that has loaded back to loading.
- In a tree condition of `FilterBar`, once arrow keys scrolled the list, a pointer at rest took over the current row and Enter checked the wrong item.
- In the inverse menu of `LongPressMenu`, group titles and details were too faint in dark mode. They now reach 4.5:1.
- The trigger of `Popover` and `DropdownMenu`, the content of `LongPressMenu` and `leading` of `FilterBar` were built twice, one copy never shown.
- On macOS, a text field focused in `onOpen` of a `Popover` took no typing. The same could happen with `autoFocus`.
- `FloatingLayer` lost the focus when it closed after Tab had moved into it, or after a button in it was clicked, so the next Tab started from the top of the window. When a press outside closes it, the focus stays where the press went.
- Keyboard focus was lost when the control just pressed turned disabled or went away, so the next Tab started at the top of the window. These now keep it: `Button`, `IconButton`, `ToolbarButton` and `InlineAction` that disable themselves; a `PaneStack` going in or back; expanding another row or clearing the selection in a `QueryTable`; Tab in a searchable `SelectMenu`; clearing a `SearchField` or `Cascader`; removing a condition from a `FilterBar`, or clearing one that then folds into More; closing a page in `DocumentTabs`; the `ComposerFrame` button that turns into another; dialogs that open one after another; a `MediaViewer` at its first or last picture.
- `ComposerFrame`: the second half of a double-click on Send landed on Stop, which stopped the reply at once.
- Truncated text did not show in full on hover: group titles of a `DropdownMenu`, the subtitle of a `ListRow`, the name on a `ChatBubble`, the field name of a `KeywordSearch`, the totals of a `QueryTable`, column names in `ColumnSettingsButton`, titles in the `FilterBar` panel, and language names in `LanguagePicker`. The label of a `ChoiceChip` no longer runs past its border in a tight space.
- When a `Segmented` that had turned into a menu got narrower than the menu button, the button covered what was next to it. It now shrinks and truncates its label.
- With several windows open, once a text field in another window had taken the focus, closing the `CommandPalette` in this one gave the focus to that window. Each window now keeps its own record.
- Every thumbnail in a `MediaViewer` was a Tab stop of its own, a long way through a large set. The filmstrip is now one stop, on the current item, and the focus follows when the item changes; Home and End go to the first and last item.
- `CheckMark` in a disabled `ListRow` still darkened on hover and press.
- A `TouchCascader` with nothing chosen was read by its label alone. It now reads “label: placeholder”, as on desktop; a placeholder that repeats the label is read once.
- The settings gear icon was off center with a missing corner.
- Tooltips broke English words and numbers in the middle when wrapping, and could start a line with a period or comma.
- A layer that had started to close still took input. A double click on a button inside ran it twice, as did two quick presses of Enter; two presses of Esc or two clicks on the scrim called `onClose` twice. It affected `Dialog`, `MediaViewer`, `Drawer`, `FloatingLayer`, `GrowMenu` and `Popover`, and on phones the dialog, `TouchSheet` and `TouchPageSheet`. In `CommandPalette` the second click reached the page below, and the second Enter went to the field that had just got the focus back. Layers now stop taking input as soon as they start to close.
- A double click on the button that opens a `Dialog`, `CommandPalette` or `MediaViewer` closed it again at once: the second click landed on the scrim.
- `PaneStack`: a double click on Back went back two levels.
- `GrowMenu`: a press on a text field outside closed the menu, but the trigger took the focus back.
- On phones, `TouchSheet` jumped to another height as it started to close.
- `TitleSelect`, and `titleSelect` of `PaneHeader`: an option wider than the header covered the arrow and the count. The title now truncates.
- The placeholder of a single-line `TextField` on desktop was cut through its last character when it didn’t fit. It now truncates and shows in full on hover, as in `SearchField`.
- `DonutChart`: in a ring that can be pointed at, lines of your own center content were left-aligned, so the shorter one sat to one side.
- `CallPanelHeader` truncated its title first while the hotline name next to it stayed whole. The hotline name now gives way first.
- `CommandPalette`: in a window shorter than 584, the last row and the key hints fell outside the window. The list now shrinks with the window.
- Four English strings had every word capitalized. They now use sentence case: “Refresh query results”, “Clear filters”, “Table settings” and “Table columns”.
- Components written directly in `header`, `children` or `footer` of `Dialog` and `DialogPanel` are built once. The header and body used to be built twice and the footer three times, all of them alive, so requests, polling and timers inside ran that many times. If you wrapped the body in a function to avoid this, you can write it directly again.
- A long `detail` at the end of a `DropdownMenu` row shows its full text on hover as soon as any of it is cut, and not when it just fits. It used to be estimated by character count, which missed rows with symbols such as ⌘ or ⇧ and showed it for English that fit.

## 0.5.20 (2026-12-28)

Avatars no longer reload when a chat message updates. No code changes are needed.

### Fixed

- `ChatMessage` (desktop and phones): what you pass to `avatar` stays in place when the message content or status updates. It used to be rebuilt on every update, so the image loaded again and flickered.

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
