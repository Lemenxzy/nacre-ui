# EmptyState

> EmptyState gives an empty area a title, a short explanation and an optional action. Use RetryRow when part of a list or detail panel fails to load.

> Phone: Explains why it’s empty and what to do next: one secondary-colored icon, a title, a line of guidance and an optional action, with no icon tile. md fills the area, sitting slightly above center; sm goes in sections, sheets and lists.

Status: stable, Components: EmptyState, PanelLoading, RetryRow, LoadMore

## Import

```tsx
import { EmptyState, PanelLoading, RetryRow, LoadMore } from 'nacre-ui'
```

## Usage

Full-page empty state (md, the default): fills its parent, which needs a height. Give art for whole pages and main areas: on desktop a grayscale illustration sits above a 16pt semibold title. Put the action in action.

```tsx
import { View, signal } from 'nsh'
import { Button, EmptyState, TOUCH } from 'nacre-ui'

export function EmptyStateUsage() {
  const refreshed = signal(false)
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <EmptyState
        icon="chat"
        art="no-data"
        title="No chats"
        description={refreshed() ? 'Up to date. No new chats.' : 'New chats will appear here'}
        action={<Button size="sm" onPress={() => refreshed.set(true)}>Refresh</Button>}
      />
    </View>
  )
}
```

## Examples

### Small

size="sm": in right-panel sections and popovers; it does not fill the area, has tighter vertical padding, and shows an icon rather than art. Usually no action. When other content sits next to it and one line is enough, use variant="inline" (the old size="inline" still works).

Phone: size="sm": for sections, sheets and lists; it does not fill the area and its icon is 28; usually no action. When other content sits next to it, variant="inline" is one line of small text.

```tsx
import { View } from 'nsh'
import { EmptyState, TOUCH } from 'nacre-ui'

export function EmptyStateSmall() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-65 max-w-full rounded-lg border border-border'}`}>
      <EmptyState
        size="sm"
        icon="clipboard-list"
        title="No cases"
        description="Cases submitted by customers will appear here"
      />
    </View>
  )
}
```

### No filter results

Empty because of filters: the title says “No … match the filters”, and the action is “Clear filters”.

```tsx
import { View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, EmptyState, TOUCH } from 'nacre-ui'

export function EmptyStateFiltered() {
  const conditions = ['Channel: Web', 'Status: Unresolved']
  const filters = signal(conditions)
  let filter: ViewRef | undefined
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <View class="flex-row px-3 pt-3">
        <Button size="xs" variant="outline" icon="filter" testID="empty-filter" viewRef={(node) => (filter = node)} onPress={() => filters.set(conditions)}>
          Filter
        </Button>
      </View>
      <EmptyState
        icon="filter"
        art="no-results"
        title={
          filters().length > 0
            ? 'No chat records match the filters'
            : 'No chat records'
        }
        description={
          filters().length > 0
            ? `Current filters: ${filters().join(', ')}`
            : 'Ended chats will appear here'
        }
        action={
          filters().length > 0 ? (
            <Button size="sm" variant="outline" testID="empty-filter-clear" onPress={() => filters.set([])}>
              Clear filters
            </Button>
          ) : undefined
        }
        returnFocus={() => filter}
      />
    </View>
  )
}
```

### Failed to load

Empty because of an error: say what went wrong and offer “Retry”; don’t write “No data”.

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, EmptyState, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function EmptyStateError() {
  const loaded = signal(false)
  let again: ViewRef | undefined
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <If when={!loaded()} else={
        <View class="p-3 flex-row items-center gap-2">
          <Text class={`${TEXT_SIZE.body} text-foreground`}>Customer profile loaded</Text>
          <Button size="xs" variant="outline" testID="empty-error-reset" viewRef={(node) => (again = node)} onPress={() => loaded.set(false)}>
            Show again
          </Button>
        </View>
      }>
        <EmptyState
          icon="warning"
          art="error"
          title="Failed to load"
          description="Network error: the customer profile didn’t load"
          action={
            <Button size="sm" variant="outline" icon="refresh" testID="empty-error-retry" onPress={() => loaded.set(true)}>
              Retry
            </Button>
          }
          returnFocus={() => again}
        />
      </If>
    </View>
  )
}
```

### Loading a section

PanelLoading is the first-load skeleton for right-panel sections and detail panels: no spinner and no “Loading…” text, though screen readers still hear “Loading”. It stays transparent for the first 300ms so fast responses never flash; the pulse stops when the system asks for reduced motion. When data is already there, refresh silently instead of showing it.

Phone: PanelLoading is the first-load hint for sections and sheets: a loader and a “Loading…” line, centered. It draws nothing for the first 300ms, then fades in. When data is already there, refresh silently instead of showing it.

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Button, PanelLoading, TEXT_SIZE } from 'nacre-ui'

export function PanelLoadingExample() {
  const loading = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const load = () => {
    loading.set(true)
    timer = setTimeout(() => loading.set(false), 1500)
  }
  const tickets = [
    { title: 'Withdrawal not received', note: 'T1224, in progress' },
    { title: 'Change phone number', note: 'T1219, closed' },
    { title: 'Enable US options', note: 'T1207, closed' },
  ]
  return (
    <View class="w-65 max-w-full gap-2">
      <Button testID="demo-panel-reload" size="sm" class="self-start" onPress={load}>First load</Button>
      <View class="rounded-lg border border-border">
        <If
          when={loading()}
          else={
            <View testID="demo-panel-loaded" class="p-4 gap-2">
              <Each of={tickets} key={(ticket) => ticket.note}>
                {(ticket) => (
                  <View>
                    <Text class={`${TEXT_SIZE.body} text-foreground`}>{ticket().title}</Text>
                    <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{ticket().note}</Text>
                  </View>
                )}
              </Each>
            </View>
          }
        >
          <PanelLoading testID="demo-panel-loading" shape="list" />
        </If>
      </View>
    </View>
  )
}
```

### Skeleton shapes

Pick the shape closest to the real content: detail (default) is label and value rows for forms and details; list is two-line list items for notes, tickets and records; cards is equal-height blocks. count sets the number of rows.

Phone: Touch draws no skeleton; shape and count have no effect.

```tsx
import { View } from 'nsh'
import { PanelLoading } from 'nacre-ui'

export function PanelLoadingShapes() {
  return (
    <View class="w-full flex-row flex-wrap gap-3">
      <View class="w-56 rounded-lg border border-border">
        <PanelLoading testID="demo-panel-detail" />
      </View>
      <View class="w-56 rounded-lg border border-border">
        <PanelLoading testID="demo-panel-list" shape="list" />
      </View>
      <View class="w-56 rounded-lg border border-border">
        <PanelLoading testID="demo-panel-cards" shape="cards" count={2} />
      </View>
    </View>
  )
}
```

### Retry a section

Use RetryRow when part of a list or panel fails to load. It has no icon: one line says what failed, and screen readers announce it when it appears. Retry calls onRetry. Put secondary actions in actions, to the left of Retry; leave onRetry out when retrying can’t help, and only those remain. Set loading while the request runs to keep the row in place and prevent repeat presses (the old name busy still works).

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { IconButton, RetryRow, TEXT_SIZE } from 'nacre-ui'

export function RetryRowExample() {
  const status = signal<'failed' | 'loading' | 'ready'>('failed')
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const copied = signal(false)
  const retry = () => {
    status.set('loading')
    timer = setTimeout(() => status.set('ready'), 1000)
  }
  return (
    <View class="w-65 max-w-full">
      <If when={status() !== 'ready'} else={<Text class={`${TEXT_SIZE.small} text-foreground`}>List updated</Text>}>
        <RetryRow
          testID="demo-retry-row"
          loading={status() === 'loading'}
          onRetry={retry}
          actions={<IconButton testID="demo-retry-copy" size="xs" icon={copied() ? 'check' : 'copy'} label="Copy error details" onPress={() => copied.set(true)} />}
        />
      </If>
    </View>
  )
}
```

### Load more

Put LoadMore at the end of a list: a filled “Load more” button that spins while loading and turns into a RetryRow in place when failed; retry calls onLoad again. When one replaces the other, keyboard focus moves to the new button. Pass label to show the remaining count. Lists that load on scroll need no button, only a RetryRow on failure.

Phone: On touch it is a full-width secondary button that’s easy to tap; a failure turns it into a retry row in place.

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { LoadMore, TEXT_SIZE } from 'nacre-ui'

export function LoadMoreExample() {
  const count = signal(3)
  const loading = signal(false)
  const failed = signal(false)
  // 第一次加载失败，重试后成功：演示三种状态
  let attempts = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const load = () => {
    loading.set(true)
    timer = setTimeout(() => {
      loading.set(false)
      attempts += 1
      if (attempts === 1) return failed.set(true)
      failed.set(false)
      count.set(count() + 3)
    }, 600)
  }
  return (
    <View class="w-65 max-w-full gap-2">
      <Each of={Array.from({ length: count() }, (_, i) => i)} key="index">
        {(i) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{`Record ${i() + 1}`}</Text>}
      </Each>
      <If when={count() < 9}>
        <LoadMore testID="demo-load-more" loading={loading()} failed={failed()} onLoad={load} />
      </If>
    </View>
  )
}
```

### Illustrations

art picks a built-in illustration: pick-chat, no-chats, no-data, no-results, error, no-access or not-found. When several apply, choose in this order: no access, not found, failed, no results, no data. Use the default md when it is the only thing in the area: a 192-wide drawing in the theme colour. Use size="sm" next to other content: a 128-wide gray one. Single-line areas get none.

```tsx
import { View } from 'nsh'
import { EmptyState, TOUCH } from 'nacre-ui'
import type { EmptyArt } from 'nacre-ui'

export function EmptyStateArt() {
  const page = (art: EmptyArt, title: string) => (
    <View class={`${TOUCH ? 'w-full' : 'w-72 max-w-full rounded-lg border border-border'} min-h-50`}>
      <EmptyState testID={`demo-art-${art}`} art={art} title={title} />
    </View>
  )
  return (
    <View class="w-full flex-row flex-wrap gap-3">
      {page('pick-chat', 'Pick a chat to start')}
      {page('no-chats', 'No chats')}
      {page('no-data', 'No records')}
      {page('no-results', 'No matching customers')}
      {page('error', 'Failed to load')}
      {page('no-access', 'No access')}
      {page('not-found', 'This page doesn’t exist')}
      <View class={TOUCH ? 'w-full' : 'w-72 max-w-full rounded-lg border border-border self-start'}>
        <EmptyState testID="demo-art-off" size="sm" icon="chat" title="No chats" />
      </View>
    </View>
  )
}
```

### Illustration

illustration replaces the icon above the title (the welcome sketch shown when no chat is selected). The illustration is decorative, drawn in the app with semantic tokens only; the library handles only its position and spacing (24 below at md, 16 at sm). With an illustration, icon is not drawn.

```tsx
import { View } from 'nsh'
import { EmptyState, TOUCH } from 'nacre-ui'

function Sketch() {
  return (
    <View class="flex-row items-end gap-2">
      <View class="gap-1.5 px-3 py-2 rounded-xl rounded-bl-sm bg-card border border-border">
        <View class="h-1.5 w-11.5 rounded-full bg-muted-foreground/30" />
        <View class="h-1.5 w-7.5 rounded-full bg-muted-foreground/30" />
      </View>
      <View class="flex-row items-center gap-1 px-3 py-3 rounded-xl rounded-br-sm bg-bubble-self">
        <View class="w-1.5 h-1.5 rounded-full bg-primary" />
        <View class="w-1.5 h-1.5 rounded-full bg-primary" />
        <View class="w-1.5 h-1.5 rounded-full bg-primary" />
      </View>
    </View>
  )
}

export function EmptyStateIllustration() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-55`}>
      <EmptyState
        testID="empty-illustration"
        illustration={<Sketch />}
        icon="chat"
        title="Pick a chat to start"
        description="3 chats in progress on the left"
      />
    </View>
  )
}
```

## Accessibility

- The title and description are plain text, read in order; the action is a regular button, reachable with Tab.
- The icon is decorative; put its meaning in the title.
- When “Load more” turns into a retry row, or back again, keyboard focus follows; if it has already moved elsewhere it is left alone. When everything is loaded and the button goes away, focus moves to what you name in returnFocus: the first new row.
- When a keyboard press on Retry or Clear filters replaces the empty state, focus moves to returnFocus: name the content that takes its place, or the filter button.

## Do / Don’t

**Do**

- Use illustration for the app’s own artwork on a full-area welcome screen
- Offer “Clear filters” when filters are applied
- Say what is empty in the title (“No chats”)
- Use the description for the next step or when content will appear

**Don’t**

- Put text inside the illustration (screen readers can’t read it and it doesn’t change with the language)
- Write only “No data”
- Use the same empty state for errors and for truly having no data
- Put more than one primary button in an empty state

## API

### EmptyState

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'block' \| 'inline'` | `'block'` | `block`: a full block with icon or illustration, title, description and action. `inline`: only a one-line small-text title, for sections that have other content alongside. |
| `icon` | `IconName \| ImageAsset` | — | A library icon name, or the app’s own icon asset (a single-color SVG, tinted with the secondary color). |
| `iconSize` | `number` | — | Icon size, 20 by default. On touch it follows size: sm 28, md 40. |
| `illustration` | `JSX.Element` | — | Illustration: placed above the title in place of the icon (such as the large diagram on a conversation welcome page). Illustrations are decorative and drawn in the app; the library only handles position and spacing. When given, icon is not drawn. |
| `illustrationAsArt` | `boolean` | `false` | Turn on when `illustration` is a full-page drawing the size of the library md art (192 × 112): the title size and spacing then match `art`. |
| `art` | `EmptyArt` | — | The library’s grayscale illustration for desktop, placed above the title in place of the icon. Not drawn when omitted or false. md draws the large full-page size, sm the small size. Not drawn on touch (the icon remains). Not drawn when illustration is given. |
| `title` * | `string` | — | What is empty (“No conversations”). `inline` shows only this. |
| `description` | `string` | — | One sentence under the title: what to do next, or when content will appear. |
| `action` | `JSX.Element` | — | Action below the description, a single button (“Clear filters”, “Try again”). |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | Who gets keyboard focus when the action is pressed from the keyboard and goes away with the empty state: the content that replaces it, or the filter button. Without it the next Tab starts at the top of the window. |
| `testID` | `string` | — | Test identifier for the root. The icon and illustrations are `${testID}-icon`, `${testID}-art` and `${testID}-illustration`. |
| `size` | `'sm' \| 'md' \| 'inline'` | `'md'` | `md` fills the parent with equal space above and below, centered, for whole pages and main content areas. `sm` does not fill and uses one step less padding, for right column sections, popovers and lists. `inline` is the old form; use `variant="inline"` instead. |
| `class` | `string` | — | Layout classes for the root (outer margin, flex). |

\* required

### PanelLoading

| Prop | Type | Default | Description |
|---|---|---|---|
| `shape` | `PanelLoadingShape` | `'detail'` | Shape of the desktop skeleton. Pick the one closest to the real content; defaults to detail. Touch ignores it. |
| `count` | `number` | — | Number of rows or blocks. Defaults to 4 for detail and 3 for list and cards. |
| `label` | `string` | — | Accessible name, defaulting to “Loading…” in the current language. Desktop does not show it as text; on touch it is the small text beside the loader. |
| `testID` | `string` | — | Test identifier for the root. The skeleton is `<testID>-skeleton`, and each row is `<testID>-skeleton-row-` followed by its index. |
| `class` | `string` | — | Additional layout classes. |

\* required

### RetryRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `message` | `string` | — | What failed to load. Defaults to the localized load failure message. |
| `loading` | `boolean` | `false` | The retry is in flight: the button shows a spinner and ignores further presses, and the row stays in place. |
| `busy` | `boolean` | — | Deprecated. Use loading. When both are given, loading wins. |
| `onRetry` | `() => void` | — | Called when the user activates the retry button. Leave it out to hide Retry; actions still work. |
| `actions` | `JSX.Element` | — | Secondary actions to the left of the retry button, such as an icon button that copies the error details. |
| `focusRef` | `(focus: () => void) => void` | — | Provides a function that moves keyboard focus to the retry button, for when this row replaces another control that had focus. |
| `testID` | `string` | — | Identifier for the row. The retry button adds the -retry suffix. |

\* required

### LoadMore

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | — | Button text. Defaults to “Load more” in the current language. To include the remaining count, pass the complete text. |
| `loading` | `boolean` | — | The next page is loading: the button spins and pressing again does not trigger again. The same goes for the retry button of the failed row. |
| `failed` | `boolean` | — | The last load failed: a RetryRow takes its place, and Retry still calls onLoad. |
| `message` | `string` | — | Reason for the failure. Defaults to “Failed to load”. |
| `onLoad` * | `() => void` | — | Called when the user presses “Load more” or “Retry”. |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | Who gets keyboard focus if the button still has it when everything is loaded and the button goes away: the first new row. Without it the next Tab starts at the top of the window. A mouse press does not move focus. |
| `testID` | `string` | — | testID of the button. The failed row uses the same name plus -failed, and its retry button adds -retry. |

\* required

## Related

- Skeleton (skeleton)
- QueryTable (table)
- List (list)
