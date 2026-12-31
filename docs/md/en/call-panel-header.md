# CallPanelHeader

> The header of the incoming-call and dialer panels: a title, the hotline or caller ID, and optional actions such as close. It shares the panel surface and is separated from the content by a divider.

Status: experimental, Components: CallPanelHeader

## Import

```tsx
import { CallPanelHeader } from 'nacre-ui/call'
```

## Incoming and dialing headers

Show a title and hotline for incoming calls, or a caller ID and close action on the dialer. The header shares the panel surface, and icon takes an icon name.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, IconButton, TEXT_SIZE, TOUCH, TextField } from 'nacre-ui'
import { CallPanelHeader } from 'nacre-ui/call'

const Panel = (props: { children: JSX.Element }) => <View class={`${TOUCH ? 'w-full' : 'w-64'} rounded-xl border border-border bg-popover overflow-hidden`}>{props.children}</View>

const Caller = () => (
  <View class="px-4 py-3 gap-0.5">
    <Text class={`${TEXT_SIZE.body} font-medium text-popover-foreground`}>Casey Lin</Text>
    <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>+852 5555 0123</Text>
  </View>
)

const hotline = () => 'Hong Kong hotline'

const closeLabel = () => 'Close'

export function CallPanelHeaderExample() {
  const ringing = signal(true)
  const dialer = signal(true)
  const number = signal('')
  let ring: ViewRef | undefined
  let dial: ViewRef | undefined
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <If when={ringing()} else={<Button size="sm" testID="demo-incoming-again" viewRef={(node) => (ring = node)} onPress={() => ringing.set(true)}>Ring again</Button>}>
        <Panel>
          <CallPanelHeader testID="demo-incoming-header" title="Incoming call" meta={hotline()} icon="phone-incoming" returnFocus={() => ring}
            actions={<IconButton icon="chevron-down" label="Hide for now" testID="demo-incoming-hide" onPress={() => ringing.set(false)} />} />
          <Caller />
        </Panel>
      </If>
      <If when={dialer()} else={<Button size="sm" testID="demo-dialer-again" viewRef={(node) => (dial = node)} onPress={() => dialer.set(true)}>Open dialer</Button>}>
        <Panel>
          <CallPanelHeader testID="demo-dialer-header" title={hotline()} subtitle="+852 5555 0100" returnFocus={() => dial}
            actions={<IconButton icon="close" label={closeLabel()} testID="demo-dialer-close" onPress={() => dialer.set(false)} />} />
          <View class="px-4 py-3 flex-row items-center gap-2">
            <TextField class="flex-1" accessibilityLabel="Number to dial" placeholder="Enter a number" value={number()} onChange={(value) => number.set(value)} />
            <Button size="sm" variant="primary" icon="phone" disabled={!number()} onPress={() => number.set('')}>Call</Button>
          </View>
        </Panel>
      </If>
    </View>
  )
}
```

## Examples

### Title only, and long text

The header is 40 high without actions and 48 with them. Long hotline names and numbers are truncated on their own, with the full text on hover. The hotline takes at most 60% of the width, so the title always shows.

```tsx
import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { IconButton, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { CallPanelHeader } from 'nacre-ui/call'

const Panel = (props: { children: JSX.Element }) => <View class={`${TOUCH ? 'w-full' : 'w-64'} rounded-xl border border-border bg-popover overflow-hidden`}>{props.children}</View>

const Caller = () => (
  <View class="px-4 py-3 gap-0.5">
    <Text class={`${TEXT_SIZE.body} font-medium text-popover-foreground`}>Casey Lin</Text>
    <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>+852 5555 0123</Text>
  </View>
)

const hotline = () => 'Hong Kong hotline'

const closeLabel = () => 'Close'

export function CallPanelHeaderText() {
  const long = () => 'Hong Kong account opening and deposit hotline'
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <Panel>
        <CallPanelHeader testID="demo-plain-header" title="Calling" />
        <Caller />
      </Panel>
      <Panel>
        <CallPanelHeader testID="demo-long-header" title="Incoming call" meta={long()} icon="phone-incoming" />
        <Caller />
      </Panel>
      <Panel>
        <CallPanelHeader title={long()} subtitle="Caller ID +852 5555 0100 ext. 8021, call back on weekdays only"
          actions={<IconButton icon="close" label={closeLabel()} />} />
        <Caller />
      </Panel>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Move to the actions in the header |

## Accessibility

- The title and hotline are text and are read as is.
- Give the close button and every other action an accessible name.
- After the panel is closed from the keyboard, focus moves to returnFocus: the button that opened it.

## Do / Don’t

**Do**

- Handle call events and timekeeping in the application
- Put actions in actions; the header grows to 48 when it has them

**Don’t**

- Use a full brand fill for the panel header

## API

### CallPanelHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `string` | — | Header title: the incoming call status, or the hotline used for dialing. |
| `subtitle` | `string` | — | A line of small text under the title: the outbound caller number. |
| `meta` | `string` | — | Small text at the end of the row: which hotline the incoming call reached. Takes at most 60% of the header and truncates when longer. |
| `icon` | `IconName \| IconRender` | — | Icon before the title, 14, in the success color. Pass an icon name; for the app’s own SVG pass a function that draws it at the size and color it receives. |
| `actions` | `JSX.Element` | — | Actions at the end of the row (close, collapse). When given, the header grows from 40 to 48. |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | Who gets keyboard focus when an action in the header is pressed from the keyboard and closes the panel: the button that opened it. Without it the next Tab starts at the top of the window. |
| `testID` | `string` | — | Identifier for the header root. |
| `subtitleTestID` | `string` | — | Identifier for the small text line. |
| `class` | `string` | — | Layout only: margin, flex. |

\* required

## Related

- SidebarStatusEntry (sidebar-status-entry)
- ToolbarButton (toolbar-button)
- Popover (popover)
