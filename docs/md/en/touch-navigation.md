# Title and tab bars

> Use TouchNavigationBar for the current title and TouchTabBar for top-level destinations on phones. Put a separate round button such as search in its action. The bottom bar accounts for the safe area and supports unread counts.

Status: experimental, Components: TouchNavigationBar, TouchTabBar, TouchTabBarAction

## Import

```tsx
import { TouchNavigationBar, TouchTabBar, TouchTabBarAction } from 'nacre-ui'
```

## Switch destinations

Tap Chats or Me in the bottom bar. The title and the selected tab both follow the same state. The round button on the right is action: with it the capsule moves to the left so neither covers the other.

```tsx
import { View, signal } from 'nsh'
import { TouchNavigationBar, TouchTabBar } from 'nacre-ui'

export function TouchNavigationUsage() {
  const tabs = () => [
    { value: 'chats', label: 'Chats', icon: 'chat' as const, count: 3, testID: 'touch-example-chats' },
    { value: 'me', label: 'Me', icon: 'user' as const, testID: 'touch-example-me' },
  ]
  const page = signal('chats')
  const searching = signal(false)
  const searchLabel = () => 'Search'
  return (
    <View class="mx-4 h-55 rounded-xl overflow-hidden border border-border bg-plane">
      <TouchNavigationBar testID="touch-example-title" title={searching() ? searchLabel() : tabs().find((t) => t.value === page())!.label} />
      <TouchTabBar
        testID="demo-touch-tabs"
        tabs={tabs()}
        value={page()}
        onChange={(v) => { searching.set(false); page.set(v) }}
        action={{ testID: 'touch-example-search', icon: 'search', label: searchLabel(), onPress: () => searching.set(true) }}
      />
    </View>
  )
}
```

## Examples

### Back and Done

On a second-level page, back on the left draws the back arrow and primary marks the main action on the right. Disable it while there is nothing to save: Done becomes available once the nickname changes, and Back discards the change.

```tsx
import { View, signal } from 'nsh'
import { Field, TextField, TouchNavigationBar } from 'nacre-ui'

export function TouchNavigationDetail() {
  const saved = signal('Amy')
  const name = signal('Amy')
  const changed = () => name().trim() !== '' && name() !== saved()
  return (
    <View class="mx-4 rounded-xl overflow-hidden border border-border bg-plane">
      <TouchNavigationBar
        title="Edit profile"
        left={{ back: true, label: 'Back', onPress: () => name.set(saved()), testID: 'touch-profile-back' }}
        right={{ primary: true, label: 'Done', disabled: !changed(), onPress: () => saved.set(name()), testID: 'touch-profile-done' }}
      />
      <Field class="mx-4 mt-2 mb-4 p-4 rounded-xl bg-card" label="Nickname" description={`Customers see: ${saved()}`}>
        <TextField testID="touch-profile-name" class="w-full" value={name()} onChange={(value) => name.set(value)} />
      </Field>
    </View>
  )
}
```

### Long title

The title stays centered, both sides give up as much room as the wider action takes, and it truncates when it doesn’t fit.

```tsx
import { View } from 'nsh'
import { TouchNavigationBar } from 'nacre-ui'

export function TouchNavigationLongTitle() {
  return (
    <View class="mx-4 rounded-xl overflow-hidden border border-border bg-plane">
      <TouchNavigationBar
        testID="touch-long-title"
        title="Extra documents and proof of address from Chen Zhiyuan"
        left={{ back: true, label: 'Back', onPress: () => {} }}
        right={{ label: 'More', onPress: () => {} }}
      />
    </View>
  )
}
```

### Four destinations

Each cell is up to 88 wide and they all narrow when there isn’t room. The unread count sits at the top right of the icon; above 99 it reads 99+.

```tsx
import { View, signal } from 'nsh'
import { TouchTabBar } from 'nacre-ui'

export function TouchNavigationFourTabs() {
  const page = signal('chats')
  const tabs = () => [
    { value: 'chats', label: 'Chats', icon: 'chat' as const, count: 128, testID: 'touch-four-chats' },
    { value: 'tickets', label: 'Tickets', icon: 'clipboard-list' as const, count: 3, testID: 'touch-four-tickets' },
    { value: 'calls', label: 'Calls', icon: 'phone' as const, disabled: true, testID: 'touch-four-calls' },
    { value: 'me', label: 'Me', icon: 'user' as const, testID: 'touch-four-me' },
  ]
  return (
    <View class="mx-4 h-30 rounded-xl overflow-hidden border border-border bg-plane">
      <TouchTabBar
        testID="touch-four"
        tabs={tabs()}
        value={page()}
        onChange={(v) => page.set(v)}
        action={{ testID: 'touch-four-search', icon: 'search', label: 'Search', onPress: () => {} }}
      />
    </View>
  )
}
```

### A round button on its own

With the system tab bar, use TouchTabBarAction for the round button on the right and pass the system bar’s bottom inset as bottom. Next to TouchTabBar, use its action instead.

```tsx
import { View } from 'nsh'
import type { JSX } from 'nsh'
import { TouchTabBarAction } from 'nacre-ui'

export function TouchTabBarActionAlone() {
  const frame = (button: JSX.Element) => <View class="flex-1 h-30 rounded-xl overflow-hidden border border-border bg-plane">{button}</View>
  return (
    <View class="mx-4 flex-row gap-3">
      {frame(<TouchTabBarAction testID="touch-alone-search" icon="search" label="Search" onPress={() => {}} />)}
      {frame(<TouchTabBarAction testID="touch-alone-new" icon="plus" label="New chat" disabled onPress={() => {}} />)}
    </View>
  )
}
```

## Accessibility

- Give each destination a text label. The bottom tab list exposes the current destination as selected.
- With unread items the name reads “Chats, 3 unread”.
- The round button beside the tab bar shows only an icon, so give it a label for screen readers.

## Do / Don’t

**Do**

- Use touchTabBarInset() to leave room below scrollable content.
- Give each destination a short label and a recognizable icon.
- With TouchTabBar at the bottom, put the round button in its action.

**Don’t**

- Use a bottom bar to switch between sections of one view.

## API

### TouchNavigationBar

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `string` | — | Title of the current page. |
| `left` | `TouchNavigationAction` | — | Optional leading action, commonly Back. |
| `right` | `TouchNavigationAction` | — | Optional trailing action for the current page. |
| `class` | `string` | — | Layout classes for the root (outer margin). Does not change the height or background. |
| `testID` | `string` | — | Test identifier for the title bar. |

\* required

### TouchTabBar

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `V` | — | The selected destination. |
| `tabs` * | `readonly TouchTab<V>[]` | — | Destinations in display order, each with a value, label, icon and optional unread count. |
| `onChange` * | `(value: V) => void` | — | Called when the user taps a destination, including the current one, so the app can scroll back to the top. |
| `action` | `TouchTabBarButton` | — | A separate round button on the right (search). With it the capsule sits on the left and each takes its own side. It narrows when the slots do not fit. |
| `class` | `string` | — | Layout classes for the outer container. They do not change colors or corner radius. |
| `testID` | `string` | — | Test identifier for the tab list. The selection highlight is `${testID}-lens`. |

\* required

### TouchTabBarAction

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` * | `IconName` | — | A 24 icon. |
| `label` * | `string` | — | Accessible name: the round button has only an icon. |
| `onPress` * | `() => void` | — | Called on tap. |
| `disabled` | `boolean` | — | Not pressable: it fades and the screen reader says disabled. |
| `testID` | `string` | — | testID of the round button. |
| `bottom` | `number` | — | Distance from the bottom edge of the screen. By default it shares the baseline of TouchTabBar. When it sits beside the system tab bar, pass that bar’s bottom margin (the two have different baselines). |
| `class` | `string` | — | Layout classes for the outer container. They do not change colors or corner radius. |

\* required

## Related

- Tabs (tabs)
