# Title and tab bars

> Use TouchNavigationBar for the current title and TouchTabBar for top-level destinations on phones. TouchTabBarAction is a separate round button beside the tab bar, such as search. The bottom bar accounts for the safe area and supports unread counts.

Status: experimental, Components: TouchNavigationBar, TouchTabBar, TouchTabBarAction

## Import

```tsx
import { TouchNavigationBar, TouchTabBar, TouchTabBarAction } from 'nacre-ui'
```

## Switch destinations

Tap Chats or Me in the bottom bar. The title and the selected tab both follow the same state. The round button on the right is a separate action beside the tab bar.

```tsx
import { View, signal } from 'nsh'
import { TouchNavigationBar, TouchTabBar, TouchTabBarAction } from 'nacre-ui'

export function TouchNavigationUsage() {
  const tabs = () => [
    { value: 'chats', label: 'Chats', icon: 'chat' as const, testID: 'touch-example-chats' },
    { value: 'me', label: 'Me', icon: 'user' as const, testID: 'touch-example-me' },
  ]
  const page = signal('chats')
  const searching = signal(false)
  const searchLabel = () => 'Search'
  return <View class="mx-4 h-55 rounded-xl overflow-hidden bg-plane">
    <TouchNavigationBar testID="touch-example-title" title={searching() ? searchLabel() : tabs().find((t) => t.value === page())!.label} />
    <TouchTabBar testID="demo-touch-tabs" tabs={tabs()} value={page()} onChange={(v) => { searching.set(false); page.set(v) }} />
    <TouchTabBarAction testID="touch-example-search" icon="search" label={searchLabel()} onPress={() => searching.set(true)} />
  </View>
}
```

## Accessibility

- Give each destination a text label. The bottom tab list exposes the current destination as selected.
- The round button beside the tab bar shows only an icon, so give it a label for screen readers.

## Do / Don’t

**Do**

- Use touchTabBarInset() to leave room below scrollable content.
- Give each destination a short label and a recognizable icon.

**Don’t**

- Use a bottom bar to switch between sections of one view.

## API

### TouchNavigationBar

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `string` | — | Title of the current page. |
| `left` | `TouchNavigationAction` | — | Optional leading action, commonly Back. |
| `right` | `TouchNavigationAction` | — | Optional trailing action for the current page. |
| `testID` | `string` | — | Test identifier for the title bar. |

\* required

### TouchTabBar

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `V` | — | The selected destination. |
| `tabs` * | `readonly TouchTab<V>[]` | — | Destinations in display order, each with a value, label, icon and optional unread count. |
| `onChange` * | `(value: V) => void` | — | Called when the user taps a destination. |
| `testID` | `string` | — | Test identifier for the tab list. |

\* required

### TouchTabBarAction

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` * | `IconName` | — |  |
| `label` * | `string` | — |  |
| `onPress` * | `() => void` | — |  |
| `testID` | `string` | — |  |
| `bottom` | `number` | — | 离屏幕底边的距离；默认与 TouchTabBar 同一底线。旁边是系统 tab 栏时传它的底边距（两者底线不同） |

\* required

## Related

- Tabs (tabs)
