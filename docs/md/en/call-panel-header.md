# CallPanelHeader

> The header of the incoming-call and dialer panels: a title, the hotline or caller ID, and optional actions such as close. It shares the panel surface and is separated from the content by a divider.

Status: experimental, Components: CallPanelHeader

## Import

```tsx
import { CallPanelHeader } from 'nacre-ui/call'
```

## Incoming and dialing headers

Show a title and hotline for incoming calls, or a caller ID and close action on the dialer. The header shares the panel surface.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Icon, IconButton, TEXT_SIZE } from 'nacre-ui'
import { CallPanelHeader } from 'nacre-ui/call'

export function CallPanelHeaderExample() {
  const hotline = 'Hong Kong hotline'
  const dialer = signal(true)
  return (
    <View class="flex-row flex-wrap gap-3">
      <View class="w-64 rounded-lg border border-border bg-popover overflow-hidden">
        <CallPanelHeader testID="demo-incoming-header" title="Incoming call" meta={hotline}
          icon={(glyph) => <Icon name="phone" size={glyph.size} color={glyph.color} />} />
        <Text class={`px-4 py-3 ${TEXT_SIZE.body} text-popover-foreground`}>+852 5555 0123</Text>
      </View>
      <If when={dialer()} else={<Button size="sm" onPress={() => dialer.set(true)}>Open dialer</Button>}>
        <View class="w-64 rounded-lg border border-border bg-popover overflow-hidden">
          <CallPanelHeader testID="demo-dialer-header" title={hotline} subtitle="+852 5555 0100"
            actions={<IconButton icon="close" label="Close" onPress={() => dialer.set(false)} />} />
        </View>
      </If>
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
| `title` * | `string` | — |  |
| `subtitle` | `string` | — |  |
| `meta` | `string` | — |  |
| `icon` | `IconRender` | — |  |
| `actions` | `JSX.Element` | — |  |
| `testID` | `string` | — |  |
| `subtitleTestID` | `string` | — |  |

\* required

## Related

- SidebarStatusEntry (sidebar-status-entry)
- ToolbarButton (toolbar-button)
- Popover (popover)
