# EmptyState

> EmptyState gives an empty area a title, a short explanation and an optional action. Use RetryRow when part of a list or detail panel fails to load.

> Phone: Explains why it’s empty and what to do next: one secondary-colored icon, a title, a line of guidance and an optional action, with no icon tile. md fills the area, sitting slightly above center; sm goes in sections, sheets and lists.

Status: stable, Components: EmptyState, PanelLoading, RetryRow, LoadMore

## Import

```tsx
import { EmptyState, PanelLoading, RetryRow, LoadMore } from 'nacre-ui'
```

## Usage

Full-page empty state (md, the default): fills its parent, which needs a height; on desktop, when art is given, a grayscale illustration sits above a 16pt semibold title; put the action in action.

```tsx
import { View, signal } from 'nsh'
import { Button, EmptyState, TOUCH } from 'nacre-ui'

export function EmptyStateUsage() {
  const refreshed = signal(false)
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <EmptyState
        icon="chat"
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

Use inline for a single line within a list section. size="sm": in right-panel sections and popovers; it does not fill the area and the icon tile is one step smaller. Usually no action.

Phone: size="sm": for sections, sheets and lists; it does not fill the area and its icon is 28; usually no action. inline marks an empty list inside a section with one line of text.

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
import { Button, EmptyState, TOUCH } from 'nacre-ui'

export function EmptyStateFiltered() {
  const filters = signal(['Channel: Web', 'Status: Unresolved'])
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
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
            ? `$Current filters: ${filters().join(', ')}`
            : 'Ended chats will appear here'
        }
        action={
          filters().length > 0 ? (
            <Button size="sm" variant="outline" onPress={() => filters.set([])}>
              Clear filters
            </Button>
          ) : undefined
        }
      />
    </View>
  )
}
```

### Failed to load

Empty because of an error: say what went wrong and offer “Retry”; don’t write “No data”.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, EmptyState, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function EmptyStateError() {
  const loaded = signal(false)
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
      <If when={!loaded()} else={<Text class={`${TEXT_SIZE.body} text-foreground`}>Customer profile loaded</Text>}>
        <EmptyState
          icon="warning"
          art="error"
          title="Failed to load"
          description="Network error: the customer profile didn’t load"
          action={
            <Button size="sm" variant="outline" icon="refresh" onPress={() => loaded.set(true)}>
              Retry
            </Button>
          }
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
import { View, cleanup, signal } from 'nsh'
import { Button, EmptyState, PanelLoading } from 'nacre-ui'

export function PanelLoadingExample() {
  const loading = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const reload = () => {
    loading.set(true)
    timer = setTimeout(() => loading.set(false), 1500)
  }
  return (
    <View class="w-65 max-w-full gap-2">
      <Button testID="demo-panel-reload" size="sm" onPress={reload}>Reload</Button>
      <View class="rounded-lg border border-border">
        <If when={loading()} else={<EmptyState size="sm" testID="demo-panel-loaded" title="No tickets" />}>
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

Use RetryRow when part of a list or panel fails to load. Retry calls onRetry. Put secondary actions in actions, to the left of Retry. Set busy while the request runs to keep the row in place and prevent repeat presses.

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
      <If when={status() !== 'ready'} else={<Text class={TEXT_SIZE.small}>List updated</Text>}>
        <RetryRow
          testID="demo-retry-row"
          busy={status() === 'loading'}
          onRetry={retry}
          actions={<IconButton testID="demo-retry-copy" size="xs" icon={copied() ? 'check' : 'copy'} label="Copy error details" onPress={() => copied.set(true)} />}
        />
      </If>
    </View>
  )
}
```

### Load more

Put LoadMore at the end of a list: a “Load more” button that spins while loading and turns into a RetryRow in place when failed; retry calls onLoad again. Pass label to show the remaining count. Lists that load on scroll need no button, only a RetryRow on failure.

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
        {(i) => <Text class={TEXT_SIZE.small}>{`$Record ${i() + 1}`}</Text>}
      </Each>
      <If when={count() < 9}>
        <LoadMore testID="demo-load-more" loading={loading()} failed={failed()} onLoad={load} />
      </If>
    </View>
  )
}
```

### Grayscale illustrations

art picks a built-in illustration: no-data, no-results (search or filters), error (failed to load) and no-access. It is drawn only when you pass art: md draws the 192-wide page version, sm a 128-wide one; without art it is still the icon. Use it for whole-page and main-area empty states, not for side-panel sections, popovers or narrow panels. The illustration is tinted text-tertiary, so it works in light and dark.

Phone: Touch draws no illustration and ignores art; it is still one secondary-colored icon.

```tsx
import { View } from 'nsh'
import { EmptyState, TOUCH } from 'nacre-ui'

export function EmptyStateArt() {
  return (
    <View class="w-full flex-row flex-wrap gap-3">
      <View class="w-56 rounded-lg border border-border">
        <EmptyState testID="demo-art-no-data" size="sm" art="no-data" title="No records" />
      </View>
      <View class="w-56 rounded-lg border border-border">
        <EmptyState testID="demo-art-no-results" size="sm" art="no-results" title="No matching customers" />
      </View>
      <View class="w-56 rounded-lg border border-border">
        <EmptyState testID="demo-art-error" size="sm" art="error" title="Failed to load" />
      </View>
      <View class="w-56 rounded-lg border border-border">
        <EmptyState testID="demo-art-no-access" size="sm" art="no-access" title="No access" />
      </View>
      <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-lg border border-border'} min-h-50`}>
        <EmptyState testID="demo-art-off" icon="chat" title="No chats" />
      </View>
    </View>
  )
}
```

### Illustration

illustration replaces the icon tile above the title (the welcome sketch shown when no chat is selected). The illustration is decorative, drawn in the app with semantic tokens only; the library handles only its position and spacing (24 below at md, 16 at sm). With an illustration, icon is not drawn.

```tsx
import { View } from 'nsh'
import { EmptyState, TOUCH } from 'nacre-ui'

function Sketch() {
  return (
    <View class="flex-row items-end gap-2">
      <View class="gap-1.5 px-3 py-2 rounded-xl rounded-bl-sm bg-card border border-border">
        <View class="h-1.5 w-11.5 rounded-full bg-border" />
        <View class="h-1.5 w-7.5 rounded-full bg-border" />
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
| `icon` | `IconName \| ImageAsset` | — | 库图标名，或应用自己的图标资源（单色 SVG，按次要色着色） |
| `iconSize` | `number` | — | 图标边长，缺省随 size 档（sm 20、md 28；触屏 28、40） |
| `illustration` | `JSX.Element` | — | 插画：代替图标徽记放在标题上方（会话区欢迎页那种整块示意图）。插画是装饰，留在应用里画，库只管位置与间距； 给了就不画 icon |
| `art` | `EmptyArt` | — | 桌面的库内灰阶插画，代替图标放在标题上方；不传或 false 不画。md 画整页大号，sm 画小号； 触控端不画（仍是图标）。给了 illustration 时不画 |
| `title` * | `string` | — |  |
| `description` | `string` | — |  |
| `action` | `JSX.Element` | — |  |
| `testID` | `string` | — |  |
| `size` | `'inline' \| 'sm' \| 'md'` | — | md 整页（默认，撑满、上下等距居中）；sm 放在右栏分区、浮层、列表里——不撑满、边距小一档，图标块小一档。inline 只显示一行标题，放在还有其它内容的列表分区 |
| `class` | `string` | — |  |

\* required

### PanelLoading

| Prop | Type | Default | Description |
|---|---|---|---|
| `shape` | `PanelLoadingShape` | `'detail'` | 桌面骨架的形态，选最接近真实内容的一种，缺省 detail；触控端不看它 |
| `count` | `number` | — | 几行或几块，缺省 detail 4、list 与 cards 3 |
| `label` | `string` | — | 读屏名，缺省为当前语言的「加载中…」；桌面不显示成文字，触控端是 loader 旁的小字 |
| `testID` | `string` | — | 根节点的测试标识；骨架是 `<testID>-skeleton`，每行 `<testID>-skeleton-row-<序号>` |
| `class` | `string` | — | 补充布局类。 |

\* required

### RetryRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `message` | `string` | — | What failed to load. Defaults to the localized load failure message. |
| `busy` | `boolean` | — | Shows progress and disables the retry button while a request is in flight. |
| `onRetry` | `() => void` | — | Called when the user activates the retry button. Leave it out to hide Retry; actions still work. |
| `actions` | `JSX.Element` | — | Secondary actions to the left of the retry button, such as an icon button that copies the error details. |
| `testID` | `string` | — | Identifier for the row. The retry button adds the -retry suffix. |

\* required

### LoadMore

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | — | 按钮文字。缺省时显示当前语言的「加载更多」；要带剩余条数时传完整文字。 |
| `loading` | `boolean` | — | 下一页正在加载：按钮转圈并禁用；失败行的重试按钮同样转圈。 |
| `failed` | `boolean` | — | 上一次加载失败：原位换成 RetryRow，重试仍调 onLoad。 |
| `message` | `string` | — | 失败原因。缺省时显示「加载失败」。 |
| `onLoad` * | `() => void` | — | 用户点「加载更多」或「重试」时调用。 |
| `testID` | `string` | — | 按钮的 testID；失败行用同一名称加 -failed，其重试按钮再加 -retry。 |

\* required

## Related

- Skeleton (skeleton)
- QueryTable (table)
- List (list)
