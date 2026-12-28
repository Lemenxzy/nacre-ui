# AiMark

> A mark made of seven dots, used only for AI. A neutral hexagon at rest; the dots change formation in color while thinking, searching and writing, then form a check when done or a cross on failure.

Status: stable, Components: AiMark

## Import

```tsx
import { AiMark } from 'nacre-ui'
```

## Six states

rest (default) is still; think moves between a hexagon, a triangle and a cluster, and each time the dots gather the center flashes and passes its light outward; search sweeps the center dot from side to side, and the dots it passes light up and cool slowly, leaving a fading trail; write lays the dots out as three lines of text, the newest one brightest; done forms a check and fail a cross, each playing once and then holding. rest and fail use color (muted-foreground by default). While working, the leading dot and dots that have just lit up use the semantic color ai and the others ai-dot; done is all ai. None of them follow the brand color. size works as on Icon, 16 by default. The mark is this library’s own; there is no upstream component to follow.

```tsx
import { Text, View } from 'nsh'
import { AiMark, TEXT_SIZE } from 'nacre-ui'

export function AiMarkUsage() {
  const states = () => [
    { state: 'rest', label: 'At rest' },
    { state: 'think', label: 'Thinking' },
    { state: 'search', label: 'Searching' },
    { state: 'write', label: 'Writing' },
    { state: 'done', label: 'Done' },
    { state: 'fail', label: 'Failed' },
  ] as const
  return (
    <View class="flex-row flex-wrap gap-6">
      <Each of={states()}>
        {(item) => (
          <View class="items-center gap-2">
            <View class="flex-row items-center gap-3">
              <AiMark testID={`ai-mark-${item().state}`} state={item().state} size={64} />
              <AiMark state={item().state} />
            </View>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{item().label}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}
```

## Examples

### Following progress

Change state on the same AiMark and it moves smoothly from its current formation to the new one. Mounted directly in a state, it starts from the resting hexagon.

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { AiMark, Button, TEXT_SIZE } from 'nacre-ui'
import type { AiMarkProps } from 'nacre-ui'

export function AiMarkSequence() {
  const steps = (): { state: NonNullable<AiMarkProps['state']>; label: string; hold: number }[] => [
    { state: 'rest', label: 'Smart reply', hold: 0 },
    { state: 'think', label: 'Thinking', hold: 3400 },
    { state: 'search', label: 'Searching the knowledge base', hold: 2800 },
    { state: 'write', label: 'Writing the answer', hold: 3000 },
    { state: 'done', label: 'Answer ready', hold: 0 },
  ]
  const at = signal(0)
  let timer: ReturnType<typeof setTimeout> | undefined
  const go = (index: number) => {
    at.set(index)
    const { hold } = steps()[index]
    if (hold) timer = setTimeout(() => go(index + 1), hold)
  }
  cleanup(() => clearTimeout(timer))
  return (
    <View class="flex-row items-center gap-4">
      <Button testID="ai-mark-play" variant="outline" disabled={steps()[at()].hold > 0} onPress={() => go(1)}>
        Play
      </Button>
      <View class="flex-row items-center gap-2">
        <AiMark testID="ai-mark-sequence" state={steps()[at()].state} size={20} />
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{steps()[at()].label}</Text>
      </View>
    </View>
  )
}
```

### Inside buttons

Pass it to icon at rest and to loadingIcon to replace the spinner while working. Hand over the button’s color as well, so the color carries on when the icons swap. Button and IconButton work the same way: the button still ignores presses and reads as busy.

```tsx
import { View, signal } from 'nsh'
import { AiMark, Button, IconButton } from 'nacre-ui'
import type { ColorToken } from 'nacre-ui'

export function AiMarkInButtons() {
  const busy = signal(false)
  const run = () => {
    busy.set(true)
    setTimeout(() => busy.set(false), 4000)
  }
  const mark = (state: { size: number; color: ColorToken }) => <AiMark size={state.size} color={state.color} />
  const working = (state: { size: number; color: ColorToken }) => <AiMark testID="ai-mark-loading" state="write" size={state.size} color={state.color} />
  return (
    <View class="flex-row items-center gap-2">
      <Button testID="ai-mark-button" icon={mark} loadingIcon={working} loading={busy()} onPress={run}>
        Fill with AI
      </Button>
      <IconButton testID="ai-mark-icon-button" icon={mark} loadingIcon={(state) => <AiMark state="write" size={state.size} color={state.color} />} loading={busy()} label="Generate with AI" onPress={run} />
    </View>
  )
}
```

### Opening a chat with AI

Use the ai-chat icon, and ai-chat-filled when selected, for an entry that opens a back-and-forth conversation. One-press generation and marks that say content came from AI keep using ai. Side by side, the shapes tell the two apart.

```tsx
import { Text, View, signal } from 'nsh'
import { Icon, Tabs, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function AiMarkChat() {
  const panel = signal<'answer' | 'chat' | 'member'>('chat')
  const names = () => ({ answer: 'AI answers', chat: 'AI assistant', member: 'Customer info' })
  // 一次给出结果的用 ai，打开对话的用 ai-chat，选中换实心
  return (
    <If
      when={!TOUCH}
      else={
        <View class="flex-row items-center gap-6">
          <View class="flex-row items-center gap-2"><Icon name="ai" size={20} /><Text class={`${TEXT_SIZE.body} text-foreground`}>{names().answer}</Text></View>
          <View class="flex-row items-center gap-2"><Icon name="ai-chat" size={20} /><Text class={`${TEXT_SIZE.body} text-foreground`}>{names().chat}</Text></View>
        </View>
      }
    >
      <Tabs
        variant="rail"
        orientation="horizontal"
        testID="ai-mark-chat"
        accessibilityLabel="Panels"
        items={[
          { value: 'answer', label: names().answer, shortLabel: 'Answers', icon: 'ai' },
          { value: 'chat', label: names().chat, shortLabel: 'Chat', icon: panel() === 'chat' ? 'ai-chat-filled' : 'ai-chat' },
          { value: 'member', label: names().member, shortLabel: 'Info', icon: 'user' },
        ]}
        value={panel()}
        onChange={(value) => { if (value) panel.set(value) }}
      />
    </If>
  )
}
```

## Accessibility

- Not in the accessibility tree by default (decorative); pass accessibilityLabel when the icon carries meaning on its own, and think, search and write are then exposed as busy too.
- Say what is happening, and whether it worked, in text next to it; don’t rely on the icon alone; ShimmerText suits that text.
- With Reduce Motion it shows the still formation of each state, in the same colors. The animation stops while the app is in the background (minimized, fully covered or hidden) and plays again when it is visible.

## Do / Don’t

**Do**

- Use it only for things related to AI
- Use the ai-chat icon for opening a chat, and ai for every other AI entry and source mark
- Keep one moving icon per area
- Use think when you can’t tell thinking from searching

**Don’t**

- Use it as a generic loading icon
- Use the ai or ai-dot color for text, button fills, tags or borders

## API

### AiMark

| Prop | Type | Default | Description |
|---|---|---|---|
| `state` | `'rest' \| 'think' \| 'search' \| 'write' \| 'done' \| 'fail'` | `'rest'` | rest is still. think, search and write play in a loop. done forms a check and fail a cross; each plays once and then holds. |
| `size` | `number` | `16` | Same as the size of `Icon`. |
| `color` | `ColorToken` | `'muted-foreground'` | Color token used at rest and on failure. The other states always use ai and ai-dot. |
| `class` | `string` | — | Layout classes for the root (margin, self). They do not change colors. |
| `testID` | `string` | — | Test identifier. The canvas also carries one that names the state: `<testID>-playing`, `-still`, `-rest`, `-done` or `-fail`. |
| `accessibilityLabel` | `string` | — | Give it when the mark carries meaning on its own; only then is it in the accessibility tree. While working it is announced as busy too. |

\* required

## Related

- Icon (icon)
- Button (button)
- IconButton (icon-button)
- Motion (motion)
