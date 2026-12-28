# CommandPalette

> A modal search field over grouped commands, opened with ⌘K: it filters by label and keywords, shows each command’s shortcut at the end of its row and says so when nothing matches; CommandTrigger is the entry point that looks like a search field. Where the commands come from and what they do stay in the app.

Status: experimental, Components: CommandPalette, CommandTrigger

## Import

```tsx
import { CommandPalette, CommandTrigger } from 'nacre-ui'
```

## Usage

Put CommandTrigger in the middle of the title bar; pressing it opens the palette, and its expanded takes the palette’s open. CommandPalette is controlled (open + onClose); items carry an id, label, group, keywords and shortcut, and onSelect gets the chosen item back (the app can carry its run function on it). Choosing closes it and returns focus first, then calls back.

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { CommandPalette, CommandTrigger, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'
import type { CommandPaletteItem } from 'nacre-ui'

const COMMANDS = (): CommandPaletteItem[] => [
  { id: 'go.chat', label: 'Chats', group: 'Go to', shortcut: 'mod+1' },
  { id: 'go.dashboard', label: 'Dashboard', group: 'Go to', shortcut: 'mod+2' },
  { id: 'cmd.status', label: 'Change status', group: 'Commands', keywords: ['online', 'status'], shortcut: 'mod+shift+s' },
  { id: 'cmd.refresh', label: 'Refresh chat list', group: 'Commands', keywords: ['reload'] },
  { id: 'cmd.export', label: 'Export history (no permission)', group: 'Commands', disabled: true },
]

export function CommandPaletteUsage() {
  const open = signal(false)
  const last = signal('')
  let trigger: ViewRef | undefined
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <CommandTrigger
        testID="demo-cmdp-trigger"
        label="Search"
        shortcut="mod+k"
        expanded={open()}
        viewRef={(node) => (trigger = node)}
        onPress={() => open.set(true)}
      />
      <Text testID="demo-cmdp-last" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Last run: ${last() || EMPTY_VALUE}`}</Text>
      <CommandPalette
        testID="demo-cmdp"
        open={open()}
        onClose={() => open.set(false)}
        returnFocus={() => trigger}
        placeholder="Search chats and commands…"
        accessibilityLabel="Command palette"
        items={COMMANDS()}
        onSelect={(item) => last.set(item.id)}
      />
    </View>
  )
}
```

## Examples

### Enough commands to scroll

The list is at most 420pt tall and scrolls inside the palette. Its bottom edge stops halfway through a row, so half a line shows there is more below; rows leave 10pt at the end for the overlay scrollbar, so the shortcuts stay clear of it.

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { CommandPalette, CommandTrigger, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'
import type { CommandPaletteItem } from 'nacre-ui'

export function CommandPaletteLong() {
  const open = signal(false)
  const last = signal('')
  let trigger: ViewRef | undefined
  const items: CommandPaletteItem[] = Array.from({ length: 18 }, (_, i) => ({
    id: `cmd.${i + 1}`,
    label: `Command ${i + 1}`,
    group: i < 9 ? 'Frequent' : 'More',
    shortcut: i < 9 ? `mod+shift+${i + 1}` : `mod+alt+${i - 8}`,
  }))
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <CommandTrigger testID="demo-cmdp-long-trigger" label="All commands" expanded={open()} viewRef={(node) => (trigger = node)} onPress={() => open.set(true)} width={200} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Last run: ${last() || EMPTY_VALUE}`}</Text>
      <CommandPalette
        testID="demo-cmdp-long"
        open={open()}
        onClose={() => open.set(false)}
        returnFocus={() => trigger}
        items={items}
        placeholder="Search commands…"
        accessibilityLabel="All commands"
        onSelect={(item) => last.set(item.id)}
      />
    </View>
  )
}
```

### External search and highlighted preview

Type C001 to find Lin Jiayi by ID and preview the highlighted result. As in cmdk, shouldFilter={false} leaves matching and ordering to the source. Instead of cmdk’s composable list, NSH handles keyboard navigation; renderItem customizes rows and renderPreview shows the highlighted item and supplies a select callback for opening it. Use loading while fetching; resolveSelection can return a final item or null to stay open. A query change discards pending selections. Reference: https://github.com/dip/cmdk#parts-and-styling

```tsx
import { Text, View, computed, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { CommandPalette, CommandTrigger, TEXT_SIZE, SeparatedText, EMPTY_VALUE } from 'nacre-ui'
import type { CommandPaletteItem } from 'nacre-ui'

const COMMANDS = (): CommandPaletteItem[] => [
  { id: 'go.chat', label: 'Chats', group: 'Go to', shortcut: 'mod+1' },
  { id: 'go.dashboard', label: 'Dashboard', group: 'Go to', shortcut: 'mod+2' },
  { id: 'cmd.status', label: 'Change status', group: 'Commands', keywords: ['online', 'status'], shortcut: 'mod+shift+s' },
  { id: 'cmd.refresh', label: 'Refresh chat list', group: 'Commands', keywords: ['reload'] },
  { id: 'cmd.export', label: 'Export history (no permission)', group: 'Commands', disabled: true },
]

export function CommandPaletteQuery() {
  const open = signal(false)
  const query = signal('')
  const last = signal('')
  let trigger: ViewRef | undefined
  const chats = [
    { id: 'C001', name: 'Lin Jiayi' },
    { id: 'C002', name: 'Chen Zhiyuan' },
  ]
  const items = computed<CommandPaletteItem[]>(() => {
    const q = query().trim().toLowerCase()
    const hits = q ? chats.filter((chat) => `${chat.name} ${chat.id}`.toLowerCase().includes(q)).map((chat) => ({ id: chat.id, label: chat.name, group: 'Chats' })) : []
    return [...hits, ...COMMANDS().filter((item) => [item.label, ...(item.keywords ?? [])].some((text) => text.toLowerCase().includes(q)))]
  })
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <CommandTrigger testID="demo-cmdp-query-trigger" label="Search chats" expanded={open()} viewRef={(node) => (trigger = node)} onPress={() => open.set(true)} width={200} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Last run: ${last() || EMPTY_VALUE}`}</Text>
      <CommandPalette
        testID="demo-cmdp-query"
        open={open()}
        onClose={() => {
          open.set(false)
          query.set('')
        }}
        returnFocus={() => trigger}
        query={query()}
        onQueryChange={(q) => query.set(q)}
        items={items()}
        shouldFilter={false}
        renderPreview={(item) => chats.some((chat) => chat.id === item.id) ? <SeparatedText class={`p-3 ${TEXT_SIZE.body} text-popover-foreground`} parts={[item.label, item.id]} /> : null}
        placeholder="Type a name or ID"
        accessibilityLabel="Search chats"
        emptyText="No chats with this customer"
        onSelect={(item) => last.set(item.id)}
      />
    </View>
  )
}
```

### Results from a server

While loading, the search field ends with a spinner and the previous results stay. With no results yet, “Loading…” stands where the list goes, so the palette never claims there are no matches.

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { CommandPalette, CommandTrigger, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'
import type { CommandPaletteItem } from 'nacre-ui'

export function CommandPaletteLoading() {
  const open = signal(false)
  const loading = signal(false)
  const query = signal('')
  const last = signal('')
  const found = signal<CommandPaletteItem[]>([])
  let trigger: ViewRef | undefined
  const customers = () => [
    { id: 'C001', label: 'Casey Lin' },
    { id: 'C002', label: 'Alex Chen' },
    { id: 'C003', label: 'Jamie Zhou' },
  ]
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const search = (text: string) => {
    query.set(text)
    clearTimeout(timer)
    const q = text.trim().toLowerCase()
    if (!q) {
      loading.set(false)
      found.set([])
      return
    }
    loading.set(true)
    timer = setTimeout(() => {
      found.set(customers().filter((one) => `${one.id} ${one.label}`.toLowerCase().includes(q)))
      loading.set(false)
    }, 1200)
  }
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <CommandTrigger testID="demo-cmdp-loading-trigger" label="Search customers" expanded={open()} viewRef={(node) => (trigger = node)} onPress={() => open.set(true)} width={200} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Last opened: ${last() || EMPTY_VALUE}`}</Text>
      <CommandPalette
        testID="demo-cmdp-loading"
        open={open()}
        onClose={() => {
          open.set(false)
          search('')
        }}
        returnFocus={() => trigger}
        query={query()}
        onQueryChange={search}
        items={found()}
        shouldFilter={false}
        loading={loading()}
        placeholder="Type a customer ID, such as C00"
        accessibilityLabel="Search customers"
        emptyText={query().trim() ? 'No such customer' : 'Type an ID or name to search'}
        onSelect={(item) => last.set(item.label)}
      />
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| ↑ ↓ | Move the current row between commands, skipping disabled ones and wrapping at the ends |
| Return | Run the current row: closes first, then calls onSelect |
| Esc | Clears the query first; with an empty query closes and moves focus to returnFocus |
| Tab | Stays inside the palette (modal) |

## Accessibility

- The palette is a modal dialog: while open, screen readers and Tab stay inside it. On close, focus moves to returnFocus, usually the button that opened it. Without it, focus comes back only when people were typing in one of the library’s inputs; if they were on a button, the next Tab starts at the top of the window.
- The list reads as a listbox, announcing the current row as the arrow keys move it; accessibilityLabel names both the palette and its search field.
- CommandTrigger is a button; the search field appears once it’s pressed. Its screen reader name defaults to label; an accessibilityLabel of your own should contain the visible text, such as “Search, open command palette”. expanded tells screen readers whether it’s open.

## Do / Don’t

**Do**

- Write each command’s shortcut in items (shown only; the app binds it)
- Add synonyms and English names as keywords
- Use CommandTrigger as the entry point, with the shortcut on its keycap
- Pass returnFocus so that focus goes back to the entry point on close

**Don’t**

- Put forms or multi-step flows in the palette (use Dialog)
- Use it to pick a form value from fixed options (use Combobox)
- Put the command logic in the component (onSelect gets the chosen item to run)

## API

### CommandPalette

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — | Whether it is open (controlled): the palette stays mounted with the component and is normally hidden; opening and closing only toggle visibility. |
| `query` | `string` | — | Search query (controlled). Without it the palette manages its own, empty on every open. |
| `onQueryChange` | `(query: string) => void` | — | Called on input, or when Esc clears the query. When controlled, change `query` here. |
| `items` * | `readonly T[]` | — | All selectable items, in display order. The palette filters by label and keywords (case-insensitive), and a group with no match is hidden entirely. |
| `shouldFilter` | `boolean` | — | false: show all results in the caller’s order, without filtering by the query. |
| `loading` | `boolean` | — | Waiting for results: a spinner at the end of the search field, with the previous results kept. When there are no results yet, the list area reads “Loading…”. |
| `renderItem` | `(item: T) => JSX.Element \| null` | — | Custom row content. Return null to keep the default label and shortcut. |
| `renderPreview` | `(item: T, select: () => void) => JSX.Element \| null` | — | Preview of the highlighted item. Calling select does the same as selecting the row. Return null to take up no preview surface. |
| `resolveSelection` | `(item: T) => T \| null \| Promise<T \| null>` | — | Decide the final option before running it. Return null to stay open. Changing the query, picking another item or closing discards the earlier wait. |
| `onSelect` * | `(item: T) => void` | — | An item was selected (Return or press): passes back the item from `items` itself (the app can attach a run function to it). The palette takes the item out in the same tick, then closes (`onClose`), restores focus and finally calls this: focus moved by the command is not taken back, and the app need not look up the entry after the palette unmounts. |
| `onClose` * | `() => void` | — | Wants to close: Esc (with an empty query; with a query, Esc clears it first), pressing outside the palette, or after a selection. |
| `returnFocus` | `() => ViewRef \| undefined` | — | Who gets keyboard focus after closing. Without it, focus returns to the view that had it before opening (the platform’s modal layer returns it). |
| `placeholder` | `string` | — | Placeholder of the search field. |
| `accessibilityLabel` | `string` | — | Accessible name of the palette (and of the search field). |
| `emptyText` | `string` | — | Message when nothing matches. Defaults to “No matching results”. |
| `width` | `number` | — | Width (pt). Defaults to 620. |
| `testID` | `string` | — | testID of the palette (typing with `app.type` goes to the search field in the palette). |

\* required

### CommandTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — | Text in the box (“Search everything”). Truncates when it doesn’t fit, and shows in full on hover. |
| `shortcut` | `string` | — | Shortcut shown in the key cap on the right, written in keymap form (`"mod+k"`). |
| `onPress` * | `() => void` | — | Called on press (click, Space, Enter): open the command palette. |
| `expanded` | `boolean` | `false` | Whether the command palette is open: while open the fill is as dark as when pressed and screen readers hear it is expanded. Pass the `open` of CommandPalette. |
| `disabled` | `boolean` | `false` | Search is unavailable for now (not signed in, no permission). |
| `width` | `number` | `264` | Width (pt). Shrinks on its own in narrow windows, down to 128. |
| `accessibilityLabel` | `string` | `label` | Accessible name. It must include the visible text, for example “Search everything, open command palette”. |
| `testID` | `string` | — | Test identifier for the button. |
| `viewRef` | `(node: ViewRef) => void` | — | When focus should return here after the command palette closes, pass the ref to returnFocus of CommandPalette. |
| `class` | `string` | — | Layout only: margin, flex. |

\* required

## Related

- Dialog (dialog)
- Combobox (combobox)
- SearchField (search-field)
- Kbd (kbd)
