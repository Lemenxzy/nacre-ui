# ScrollArea

> Content scrolls when it overflows. Each mouse-wheel notch glides over 100–200 ms on native desktops. Trackpads follow the gesture. The web gallery uses browser scrolling, and phones use system scrolling.

Status: stable, Components: ScrollArea

## Import

```tsx
import { ScrollArea } from 'nacre-ui'
```

## Scrolling and edge hints

Scroll halfway and toggle “Fade scrollable edges” to compare the same content. The fade prop masks 24 pt at each edge with more content beyond it. At the top only the bottom fades. Both edges are clear when the content fits. The overlay scrollbar appears in 120 ms and fades out over 300 ms after 1200 ms of inactivity.

```tsx
import { Text, View, signal } from 'nsh'
import { CheckRow, ScrollArea, TEXT_SIZE, TOUCH } from 'nacre-ui'

const topics = () => [
  'Account opening status',
  'Withdrawal not received',
  'Change linked phone number',
  'HK IPO subscription rules',
  'US pre-market trading',
  'Account freeze appeal',
  'Commission plan inquiry',
  'Fund transfer failed',
  'Unusual login device',
  'Document reminder',
  'Options trading permission',
  'Statement download',
  'Currency conversion',
  'Dividend payment date',
  'Tax form',
  'Close account',
]

export function ScrollAreaUsage() {
  const fade = signal(true)
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-65 max-w-full'} gap-2`}>
      <CheckRow testID="demo-scroll-fade" checked={fade()} onChange={(checked) => fade.set(checked)}
        label="Fade scrollable edges" />
      {/* 高度停在一行中间，最后一行露一半，看得出下面还有 */}
      <View class={TOUCH ? 'h-45' : 'h-47.5 rounded-xl border border-border'}>
        <ScrollArea testID="demo-scrollarea-v" fade={fade()} focusable accessibilityLabel="Inquiry topics" class={TOUCH ? 'flex-1' : 'flex-1 rounded-[13px]'}>
          <View class="p-3 gap-2">
            {topics().map((topic) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{topic}</Text>)}
          </View>
        </ScrollArea>
      </View>
    </View>
  )
}
```

## Examples

### Continuous reading

Omit fade on full transcripts and scrolling pages to keep text clear right up to the viewport edges. The desktop wheel and overlay scrollbar work as in the first example.

```tsx
import { Text, View } from 'nsh'
import { ScrollArea, TEXT_SIZE, TOUCH } from 'nacre-ui'

const transcript = () => [
  'Customer: Hi, the withdrawal I requested last Friday still hasn’t arrived.',
  'Agent: Hello, let me check. Your withdrawal was approved on Monday, and banks usually take 1–3 business days to process it.',
  'Customer: The receiving bank is HSBC. Will it take longer?',
  'Agent: HSBC usually credits within 2 business days; if it hasn’t arrived by Thursday, send me a screenshot of your bank statement and I’ll file an urgent ticket for you.',
  'Customer: OK, thanks.',
  'Agent: You’re welcome. One more thing: the name on the receiving account must match your account name, or the bank will return the funds.',
  'Customer: The names match.',
  'Agent: Great. Watch for the credit notification.',
]

export function ScrollAreaPlain() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-xl border border-border'} h-44`}>
      <ScrollArea testID="demo-transcript" focusable accessibilityLabel="Call transcript" class={TOUCH ? 'flex-1' : 'flex-1 rounded-[13px]'}>
        <View class="p-3 gap-2">
          {transcript().map((line) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{line}</Text>)}
        </View>
      </ScrollArea>
    </View>
  )
}
```

### Horizontal

horizontal + contentClass lays out the content (flex-row by default when horizontal); for content that doesn’t fit on one line, like quick replies and attachment strips.

```tsx
import { View } from 'nsh'
import { ScrollArea, Tag, TOUCH } from 'nacre-ui'

const replies = () => [
  'Hello, how can I help you?',
  'One moment, let me look that up',
  'I’ve filed a ticket for you',
  'Please provide the phone number on your account',
  'Thank you for your patience',
  'Anything else I can help with?',
]

export function ScrollAreaHorizontal() {
  return (
    <View class={TOUCH ? 'w-full' : 'w-80 max-w-full rounded-xl border border-border'}>
      <ScrollArea horizontal fade focusable accessibilityLabel="Quick replies" class={TOUCH ? undefined : 'rounded-[13px]'} contentClass="flex-row gap-2 p-3">
        {replies().map((text) => <Tag variant="soft" label={text} />)}
      </ScrollArea>
    </View>
  )
}
```

### Resting halfway, and content that fits

The left area opens where reading stopped, with more content above and below, so 24 pt fades at both ends. The content on the right fits: nothing fades and there is no scrollbar.

```tsx
import { Text, View } from 'nsh'
import type { ScrollRef } from 'nsh'
import { ScrollArea, TEXT_SIZE, TOUCH } from 'nacre-ui'

const topics = () => [
  'Account opening status',
  'Withdrawal not received',
  'Change linked phone number',
  'HK IPO subscription rules',
  'US pre-market trading',
  'Account freeze appeal',
  'Commission plan inquiry',
  'Fund transfer failed',
  'Unusual login device',
  'Document reminder',
  'Options trading permission',
  'Statement download',
  'Currency conversion',
  'Dividend payment date',
  'Tax form',
  'Close account',
]

export function ScrollAreaEdges() {
  let list: ScrollRef | undefined
  let placed = false
  // 第一次排好就停到上次读到的地方，不带动画；之后不再动它
  const place = () => {
    if (placed) return
    placed = true
    list?.scrollTo({ y: 68, animated: false })
  }
  return (
    <View class={TOUCH ? 'gap-4' : 'flex-row flex-wrap gap-4'}>
      <View class={TOUCH ? 'h-42.5' : 'w-50 h-42.5 rounded-xl border border-border'}>
        <ScrollArea testID="demo-scroll-middle" fade focusable accessibilityLabel="Topics, where you left off" scrollRef={(node) => { list = node }} onLayout={place} class={TOUCH ? 'flex-1' : 'flex-1 rounded-[13px]'}>
          <View class="p-3 gap-2">
            {topics().map((topic) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{topic}</Text>)}
          </View>
        </ScrollArea>
      </View>
      <View class={TOUCH ? 'h-42.5' : 'w-50 h-42.5 rounded-xl border border-border'}>
        <ScrollArea testID="demo-scroll-fits" fade focusable accessibilityLabel="Common topics" class={TOUCH ? 'flex-1' : 'flex-1 rounded-[13px]'}>
          <View class="p-3 gap-2">
            {topics().slice(0, 4).map((topic) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{topic}</Text>)}
          </View>
        </ScrollArea>
      </View>
    </View>
  )
}
```

### Scroll events and returning to the top

Scroll down to read the current offset. Back to top requests an animated scroll through scrollRef and jumps immediately when Reduce Motion is on; it is disabled while already at the top. Pass animated: false to restore a saved reading position immediately.

```tsx
import { Text, View, reduceMotion, signal } from 'nsh'
import type { ScrollRef } from 'nsh'
import { Button, ScrollArea, TEXT_SIZE } from 'nacre-ui'

export function ScrollAreaOnScroll() {
  let scroll: ScrollRef | undefined
  const offset = signal(0)
  return (
    <View class="w-65 max-w-full gap-2">
      <View class="h-41.5 rounded-xl border border-border">
        <ScrollArea testID="demo-offset-list" focusable accessibilityLabel="Chat history" scrollRef={(node) => { scroll = node }}
          scrollEventThrottle={50} fade class="flex-1 rounded-[13px]" onScroll={(e) => offset.set(Math.round(e.offset.y))}>
          <View class="p-3 gap-2">
            {Array.from({ length: 20 }, (_, i) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{'Chat history' + ' ' + (i + 1)}</Text>)}
          </View>
        </ScrollArea>
      </View>
      <View class="flex-row">
        <Button testID="demo-scroll-top" size="sm" disabled={offset() <= 0} onPress={() => scroll?.scrollTo({ y: 0, animated: !reduceMotion() })}>
          Back to top
        </Button>
      </View>
      <Text testID="demo-scroll-offset" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{offset() > 0 ? 'Scrolled down' + ` ${offset()}pt` : 'At the top'}</Text>
    </View>
  )
}
```

## Accessibility

- Give a text-only scroll area focusable and an accessibilityLabel so Tab can reach the reading area. Lists with buttons or inputs usually use the focusable controls already inside.
- Screen readers can read the complete content through an edge fade. With Reduce Motion on, native desktops use system wheel steps and skip the scrollbar’s fade transitions.

## Do / Don’t

**Do**

- Use fade for scrollable lists and popover bodies with a limited height
- Give the viewport a definite or maximum height that ends mid-row, so the last row shows only half
- With focusable inside a bordered frame, set class to the frame’s radius minus 1 so the focus ring stays concentric
- Keep scrolling native for each input device. Pass smoothWheel and scrollbar={scrollbarTheme()} to a virtual List.

**Don’t**

- Fade a whole-page scroll
- Nest a ScrollArea in another ScrollArea scrolling the same way
- Pass scrollbarTheme() to a virtual List inside a table cell, or inside a dialog or popover opened from one: the buttons in that cell stop responding. Use the default scrollbar there. ScrollArea switches by itself

## API

### ScrollArea

| Prop | Type | Default | Description |
|---|---|---|---|
| `fade` | `boolean` | — | Mask 24 pt at each edge where more content is available. Defaults to false. |
| `horizontal` | `boolean` | — | Scroll horizontally. Defaults to vertical. |
| `scrollbar` | `boolean` | — | Set to false to hide the overlay scrollbar. Content still scrolls. |
| `scrollRef` | `(node: ScrollRef) => void` | — | Provides the native scroll handle for navigation or restoring a saved position. |
| `scrollEventThrottle` | `number` | — | Minimum interval between scroll events in milliseconds. |
| `keyboardShouldPersistTaps` | `ScrollProps['keyboardShouldPersistTaps']` | — | On touch devices, handled lets a control respond to the first tap while the software keyboard is visible. Use always to keep the keyboard open for every tap. |
| `class` | `string` | — | Layout classes for the scroll area itself. By default it follows its content; in a fixed-height list pass `flex-1`. |
| `classList` | `ScrollProps['classList']` | — | Classes added conditionally. |
| `style` | `StyleProp<ViewStyle>` | — | Size and position computed from data. |
| `contentClass` | `string` | — | Classes for the content container. Horizontal content defaults to flex-row. |
| `focusable` | `boolean` | — | Put a text-only viewport in the Tab order so the keyboard can scroll it. Supply an accessibilityLabel. The focus ring is drawn on a layer around the viewport, which also takes class and style; its corners default to 8, so inside a bordered frame pass the frame’s radius minus 1 through class. |
| `accessibilityLabel` | `string` | — | Accessible name of the scroll area, such as “Customer notes”. |
| `testID` | `string` | — | Test identifier. |
| `onLayout` | `ScrollProps['onLayout']` | — | Receives the position and size of the scroll viewport after layout. |
| `onScroll` | `(e: ScrollEvent) => void` | — | Receives the viewport size, content size and scroll offset. |
| `scrollValue` | `ScrollProps['scrollValue']` | — | An animated value that follows the scroll offset natively, in the same frame. For a reorderable list, connect scrollValue from createRowReorder. |
| `children` | `JSX.Element` | — | Content to scroll. |

\* required

## Related

- List (list)
- Dialog (dialog)
