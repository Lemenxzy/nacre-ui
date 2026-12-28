# Motion

> Motion is organized in five kinds (ADR 0019): presence (Presence, Enter, PopLayer), morph (no component uses it now), swap (ContentSwap), move (SPRING, springTo) and feedback (TRANSITION, PRESS). Components take parameters from semantic recipes (motionRecipe, MOTION), never their own durations or curves; with Reduce Motion they drop movement and scaling and keep an 80ms fade.

Status: experimental, Components: ContentSwap, Enter, Presence, PopLayer, Swap, Reveal, Chevron, Shimmer, ShimmerText

## Import

```tsx
import { ContentSwap, Enter, Presence, PopLayer, Swap, Reveal, Chevron, Shimmer, ShimmerText } from 'nacre-ui'
```

## Enter

Plays a spec once on mount (MOTION.popIn here); remount with a new key to replay it.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Enter, MOTION, TEXT_SIZE } from 'nacre-ui'

export function MotionEnter() {
  const round = signal(1)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button testID="demo-enter-replay" class="w-24" onPress={() => round.update((n) => n + 1)}>
        Replay
      </Button>
      {/* 换 key 重新挂载，Enter 就再播一次 */}
      <Each of={[round()]} key={(n) => n}>
        {(n) => (
          <Enter spec={MOTION.popIn} testID="demo-enter" class="px-4 py-2 rounded-lg bg-muted">
            <Text class={`${TEXT_SIZE.small} text-foreground`}>{`Entrance ${n()}`}</Text>
          </Enter>
        )}
      </Each>
    </View>
  )
}
```

## Examples

### Presence

Like If, but when `when` turns empty the child plays its exit before unmounting. The child hands the leave it gets to presenceMotion, which runs the entrance, the exit and the unmount; reopened halfway out, it continues from where it was, without a flash.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, MOTION, Presence, TEXT_SIZE, presenceMotion } from 'nacre-ui'
import type { Leave } from 'nacre-ui'

function NoticeCard(props: { leave: Leave }) {
  const motion = presenceMotion(props.leave, { enter: MOTION.popIn, exit: () => MOTION.popOut })
  return (
    <View class="px-4 py-2 rounded-lg bg-muted" style={motion.style}>
      <Text class={`${TEXT_SIZE.small} text-foreground`}>In and out</Text>
    </View>
  )
}

export function MotionPresence() {
  const shown = signal(true)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button testID="demo-presence-toggle" class="w-24" onPress={() => shown.update((v) => !v)}>
        {shown() ? 'Hide' : 'Show'}
      </Button>
      <View class="w-30 h-10 justify-center">
        <Presence when={shown()}>{(_, leave) => <NoticeCard leave={leave} />}</Presence>
      </View>
    </View>
  )
}
```

### PopLayer

A small layer inside Presence (back-to-bottom pill, new-message hint): fades in over 150ms and out over 100ms.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, PopLayer, Presence, TEXT_SIZE } from 'nacre-ui'

export function MotionPopLayer() {
  const open = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {/* 按钮两态等宽、浮层放进固定占位：开合时同一行不被挤动 */}
      <Button testID="demo-poplayer-toggle" class="w-24" pressed={open()} onPress={() => open.update((v) => !v)}>
        {open() ? 'Close' : 'Open'}
      </Button>
      <View class="w-30 h-10 justify-center">
        <Presence when={open()}>
          {(_, leave) => (
            <PopLayer leave={leave} testID="demo-poplayer" class="self-start px-4 py-2 rounded-lg bg-popover border border-border">
              <Text class={`${TEXT_SIZE.small} text-popover-foreground`}>3 new messages</Text>
            </PopLayer>
          )}
        </Presence>
      </View>
    </View>
  )
}
```

### ContentSwap

Changes what sits in one place (tabs, segment content, a masked value): the old fades out in 80ms, the new fades in over 150ms, without scaling or moving; no animation on first mount or for data updates of the same key. Use Swap to go into a level or back.

```tsx
import { Text, View, signal } from 'nsh'
import { ContentSwap, Segmented, Swap, TEXT_SIZE } from 'nacre-ui'

const LEVELS = ['inbox', 'mine', 'done'] as const

type Level = (typeof LEVELS)[number]

export function MotionContentSwap() {
  const level = signal<Level>('inbox')
  const label = (l: Level) => (l === 'inbox' ? 'Waiting' : l === 'mine' ? 'My chats' : 'Ended')
  return (
    <View class="gap-3">
      <Segmented testID="demo-swap-level" value={level()} onChange={(v) => level.set(v)} accessibilityLabel="Group" options={LEVELS.map((l) => ({ value: l, label: label(l) }))} />
      <ContentSwap value={level()} testID="demo-swap" class="w-65 max-w-full h-22 p-3 rounded-lg border border-border">
        {(shown) => (
          <View class="gap-1.5">
            <Text testID="demo-swap-title" class={`${TEXT_SIZE.body} font-medium text-foreground`}>{label(shown())}</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Swap: the old fades out in 80ms, the new fades in over 150ms, nothing moves</Text>
          </View>
        )}
      </ContentSwap>
    </View>
  )
}
```

### Swap with blur

effect="blur" asks for a 4pt content blur (only for small content on solid surfaces; where the platform cannot draw it, on glass and with Reduce Motion it falls back to a plain fade — NSH on macOS does not draw content blur yet, FINDINGS 74, so this is a fade here). Rapid presses play only to the latest page, without queuing.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, ContentSwap, TEXT_SIZE } from 'nacre-ui'

export function MotionContentSwapBlur() {
  const page = signal(0)
  const pages = () => ['Profile', 'History', 'Tickets']
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button testID="demo-swap-blur-next" onPress={() => page.update((p) => (p + 1) % 3)}>
        Next
      </Button>
      {/* 快速连点：A→B→C 只演到最新的一页，不排队 */}
      <Button testID="demo-swap-blur-burst" variant="outline" onPress={() => page.update((p) => (p + 2) % 3)}>
        Skip two
      </Button>
      <ContentSwap value={page()} effect="blur" testID="demo-swap-blur" class="w-50 max-w-full h-12 px-3 justify-center rounded-lg bg-muted">
        {(shown) => <Text testID="demo-swap-blur-title" class={`${TEXT_SIZE.body} text-foreground`}>{pages()[shown()]}</Text>}
      </ContentSwap>
    </View>
  )
}
```

### On glass, fade only

surface="glass" says the content sits on glass. The glass already blurs what is behind it, and blurring the content too would smear the text, so it only fades even with effect="blur".

```tsx
import { Text, View, signal } from 'nsh'
import { Button, ContentSwap, FLOAT_RING_CLASS, glassBarStyle, TEXT_SIZE } from 'nacre-ui'

export function MotionContentSwapGlass() {
  const page = signal(0)
  const pages = () => ['On call 02:18', 'Muted', 'On hold']
  return (
    <View class="gap-3">
      <Button testID="demo-swap-glass-next" class="self-start" onPress={() => page.update((p) => (p + 1) % 3)}>
        Change the status
      </Button>
      <View class="w-75 max-w-full h-30 justify-end rounded-xl overflow-hidden">
        <View class="absolute inset-0 flex-row">
          <View class="flex-1 bg-chart-1" />
          <View class="flex-1 bg-chart-2" />
          <View class="flex-1 bg-chart-3" />
        </View>
        <View class={`m-3 h-12 px-4 justify-center rounded-xl ${FLOAT_RING_CLASS}`} style={glassBarStyle()}>
          <ContentSwap value={page()} effect="blur" surface="glass" testID="demo-swap-glass">
            {(shown) => <Text testID="demo-swap-glass-title" class={`${TEXT_SIZE.body} font-medium text-foreground tabular-nums`}>{pages()[shown()]}</Text>}
          </ContentSwap>
        </View>
      </View>
    </View>
  )
}
```

### Swap between levels

Going into the next level of a panel or back: motion="forward" slides in 16pt from the right with a fade, "back" from the left; steps inside a popup use next / prev (8pt) and toggle icons use toggle. The old content is not kept. The default, up (rises 4pt with a fade), stays only for compatibility; tabs and other content use ContentSwap.

```tsx
import { Text, View, signal } from 'nsh'
import { Icon, IconButton, ListRow, Swap, TEXT_SIZE } from 'nacre-ui'

export function MotionSwap() {
  const topic = signal<string | null>(null)
  const topics = () => ['Reception', 'Quick replies']
  let from: string | null = null
  const go = (next: string | null) => {
    from = next ?? topic()
    topic.set(next)
  }
  return (
    <View class="w-75 max-w-full h-27 overflow-hidden rounded-xl border border-border bg-card">
      <Swap value={topic()} motion={() => (topic() ? 'forward' : 'back')} testID="demo-swap-nav">
        <If
          when={topic()}
          else={
            <View class="p-2">
              <Each of={topics()} key={(title) => title}>
                {(title) => (
                  <ListRow
                    title={title()}
                    trailing={<Icon name="chevron-right" size={12} color="muted-foreground" />}
                    viewRef={(node) => { if (title() === from) node.focus() }}
                    onPress={() => go(title())}
                  />
                )}
              </Each>
            </View>
          }
        >
          {(title) => (
            <View class="p-2 gap-2">
              <View class="flex-row items-center gap-1">
                <IconButton icon="arrow-left" label="Back" testID="demo-swap-nav-back" viewRef={(node) => node.focus()} onPress={() => go(null)} />
                <Text testID="demo-swap-nav-title" class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{title()}</Text>
              </View>
              <Text class={`px-2 ${TEXT_SIZE.small} text-muted-foreground`}>What this level holds</Text>
            </View>
          )}
        </If>
      </Swap>
    </View>
  )
}
```

### Reveal

Blocks of a page appear one after another as it opens: each rises 8 and fades in over 360ms, 60ms apart by index. It plays once on mount, not again when data changes. Use it only for a page’s few large blocks (dashboard cards).

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Reveal, TEXT_SIZE } from 'nacre-ui'

export function MotionReveal() {
  const round = signal(0)
  const cards = () => ['Chats', 'Avg wait', 'Satisfaction']
  return (
    <View class="gap-3">
      <Button testID="reveal-replay" size="xs" class="self-start" onPress={() => round.set(round() + 1)}>
        Play again
      </Button>
      {/* 换 key 重新挂载才重播：Reveal 只在挂载时播一次 */}
      <Each of={[round()]} key={(r) => String(r)}>
        {() => (
          <View class="flex-row gap-3">
            <Each of={cards()} key={(c) => c}>
              {(title, index) => (
                <Reveal testID={`reveal-card-${index()}`} index={index()} class="w-36">
                  <View class="h-20 p-3 rounded-xl border border-border bg-card">
                    <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{title()}</Text>
                  </View>
                </Reveal>
              )}
            </Each>
          </View>
        )}
      </Each>
    </View>
  )
}
```

### Shimmer

The waiting state while AI writes: a brand-tinted band sweeps across the content on a loop, without blocking clicks or changing layout; index staggers several blocks into a diagonal wave. Around a whole Card, pass radius="xl" so the light follows its corners. It stops as soon as loading turns false and is not drawn with Reduce Motion.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Shimmer, TEXT_SIZE } from 'nacre-ui'

export function MotionShimmer() {
  const active = signal(true)
  return (
    <View class="gap-3 w-80">
      <Button testID="demo-shimmer-toggle" class="self-start" onPress={() => active.update((on) => !on)}>
        {active() ? 'Stop' : 'Start'}
      </Button>
      <Each of={[0, 1]} key={(i) => i}>
        {(i) => (
          <Shimmer loading={active()} index={i()} testID={`demo-shimmer-${i()}`}>
            <View class="h-8 px-3 justify-center rounded-md border border-border bg-background">
              <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>AI is writing</Text>
            </View>
          </Shimmer>
        )}
      </Each>
    </View>
  )
}
```

### Bottom edge

placement="edge" is for fields waiting for AI: a 2pt light sweeps along the bottom edge only, from ai-dot to ai, clipped to the rounded corners. Wrap just the input, not its label or help text.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Shimmer, TEXT_SIZE } from 'nacre-ui'

export function MotionShimmerEdge() {
  const active = signal(true)
  const fields = () => ['Category', 'Resolution']
  return (
    <View class="gap-3 w-80">
      <Button testID="demo-shimmer-edge-toggle" class="self-start" onPress={() => active.update((on) => !on)}>
        {active() ? 'Stop' : 'Start'}
      </Button>
      <Each of={fields()} key={(label) => label}>
        {(label, i) => (
          <View class="gap-1.5">
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{label()}</Text>
            <Shimmer placement="edge" loading={active()} index={i()} testID={`demo-shimmer-edge-${i()}`}>
              <View class="h-8 px-3 justify-center rounded-md bg-muted">
                <Text class={`${TEXT_SIZE.body} text-foreground`}>{active() ? '' : 'Withdrawal progress'}</Text>
              </View>
            </Shimmer>
          </View>
        )}
      </Each>
    </View>
  )
}
```

### ShimmerText

For text that says work is under way, such as “Thinking”: muted-foreground normally, and while loading a band of foreground sweeps from left to right every 2 seconds. Put it next to AiMark to say what the mark is doing. class works as on a plain Text, and wrapping and truncation match; the band does not jump back when the text changes. It stops while the app is in the background, shows plain muted text with Reduce Motion, and screen readers read it once.

```tsx
import { View, signal } from 'nsh'
import { AiMark, Button, ShimmerText, TEXT_SIZE } from 'nacre-ui'

export function MotionShimmerText() {
  const active = signal(true)
  const searching = signal(false)
  const label = () => (searching() ? 'Searching the knowledge base' : 'Thinking')
  return (
    <View class="gap-3 items-start">
      <View class="flex-row gap-2">
        <Button testID="demo-shimmer-text-toggle" onPress={() => active.update((on) => !on)}>
          {active() ? 'Stop' : 'Start'}
        </Button>
        <Button testID="demo-shimmer-text-change" variant="outline" onPress={() => searching.update((on) => !on)}>
          Change text
        </Button>
      </View>
      <View class="flex-row items-center gap-2">
        <AiMark state={active() ? (searching() ? 'search' : 'think') : 'rest'} />
        <ShimmerText testID="demo-shimmer-text" text={label()} loading={active()} class={TEXT_SIZE.body} />
      </View>
    </View>
  )
}
```

### Chevron

A disclosure’s arrow: right when collapsed, springing 90° clockwise to point down when expanded.

```tsx
import { Text, View, signal } from 'nsh'
import { Chevron, FOCUS_OUTLINE, TEXT_SIZE, TOUCH, TRANSITION } from 'nacre-ui'

export function MotionChevron() {
  const expanded = signal(false)
  return (
    <View class="w-65 max-w-full">
      {/* 只要一行标题加内容时直接用 Disclosure；这里是自己拼的行 */}
      <View
        testID="demo-chevron-toggle"
        role="button"
        focusable
        accessibilityState={{ expanded: expanded() }}
        onPress={() => expanded.update((v) => !v)}
        class={`${TOUCH ? 'min-h-11' : 'min-h-7'} flex-row items-center gap-1.5 px-2 rounded-md hover:bg-hover-tint active:bg-selected-tint ${TRANSITION.color} ${FOCUS_OUTLINE}`}
      >
        <Chevron expanded={expanded()} />
        <Text class={`${TEXT_SIZE.body} text-foreground`}>Quality check</Text>
      </View>
      <If when={expanded()}>
        <Text testID="demo-chevron-content" class={`pl-6.5 pt-1 ${TEXT_SIZE.small} text-muted-foreground`}>No issues found</Text>
      </If>
    </View>
  )
}
```

## Accessibility

- With Reduce Motion: MOTION, popupMotion and presenceMotion switch to an 80ms fade, ContentSwap drops the old content at once and fades the new in, animateLayout does nothing and springs land directly.
- While ContentSwap’s old content leaves it takes no pointer, and reads as busy.
- Motion does not change the accessibility tree: the trigger around a Chevron sets accessibilityState.expanded itself.

## Do / Don’t

**Do**

- Pick the kind first (presence, morph, swap, move, feedback), then the recipe
- Color transitions use TRANSITION.color; press scaling (TRANSITION.press with PRESS) is only for standalone command buttons
- Exits are faster than entrances
- Keyboard highlight and focus are instant

**Don’t**

- Write duration-* / transitionDuration / new springs in a component (CI’s ui-motion check stops it)
- Blur content or stagger items on glass popups
- Move or scale content whose place does not change
- Stretch high-frequency actions (opening a dropdown) with springs
- Scale fields, rows, cards, tags or popup triggers on press (change their fill only)

## API

### ContentSwap

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `T` | — | Current content. |
| `keyOf` | `(value: T) => unknown` | — | Identity of the content. When omitted, value itself is used. |
| `effect` | `'fade' \| 'blur'` | `'fade'` | Whether to add a 4 pt blur during the swap. Where the platform does not support it, the content only fades. |
| `surface` | `MotionSurface` | — | Pass `glass` when placed on a glass surface: no blur is applied. |
| `class` | `string` | — | Layout classes. |
| `testID` | `string` | — | Test identifier. |
| `children` * | `(shown: Accessor<T>) => JSX.Element` | — | Draws the content. Receives the one being shown (still the old one while it leaves). |

\* required

### Enter

| Prop | Type | Default | Description |
|---|---|---|---|
| `spec` * | `MotionSpec` | — | Animation played on mount. Take a recipe from `MOTION`. |
| `class` | `string` | — | Layout classes. |
| `testID` | `string` | — | Test identifier. |
| `children` | `JSX.Element` | — | Content that enters with this animation. |

\* required

### Presence

| Prop | Type | Default | Description |
|---|---|---|---|
| `when` * | `T \| null \| undefined \| false` | — | Mounts when there is a value. When it becomes empty, plays the exit and then unmounts. |
| `children` * | `(value: Accessor<NonNullable<T>>, leave: Leave) => JSX.Element` | — | Draws the content. Receives the current value and the leave signal. |

\* required

### PopLayer

| Prop | Type | Default | Description |
|---|---|---|---|
| `leave` * | `Leave` | — | Leave signal given by the outer `Presence`. |
| `class` | `string` | — | Layout and surface classes. |
| `testID` | `string` | — | Test identifier. |
| `children` | `JSX.Element` | — | Content of the popover. |

\* required

### Swap

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `unknown` | — | Identity of the content: when it changes, an entrance plays once. |
| `motion` | `SwapMotion \| (() => SwapMotion)` | `'up'` | Which side the content enters from. A function is read at the moment `value` changes. |
| `class` | `string` | — | Layout classes. |
| `testID` | `string` | — | Test identifier. |
| `children` | `JSX.Element` | — | Content that changes with `value`. |

\* required

### Reveal

| Prop | Type | Default | Description |
|---|---|---|---|
| `index` | `number` | `0` | Which block this is (0-based). It decides how much later the block appears. |
| `class` | `string` | — | Layout classes, the same as on the wrapped block (flex-1, width). |
| `classList` | `Record<string, boolean>` | — | Layout classes added by condition. |
| `style` | `Record<string, unknown>` | — | Inline style needed by the wrapped block (computed width and height). |
| `children` * | `JSX.Element` | — | One block of content (a card on a dashboard). |
| `testID` | `string` | — | Test identifier. |

\* required

### Chevron

| Prop | Type | Default | Description |
|---|---|---|---|
| `expanded` | `boolean` | — | Expanded: the arrow points down. Collapsed: it points right. |
| `open` | `boolean` | `false` | Deprecated. Use `expanded`. |
| `size` | `number` | `12` | Icon size. Pick it from the icon sizes. |
| `color` | `ColorToken` | `'muted-foreground'` | Name of the color token. |

\* required

### Shimmer

| Prop | Type | Default | Description |
|---|---|---|---|
| `loading` | `boolean` | — | While true, the band of light sweeps in a loop. When it turns false the band is removed at once. |
| `active` | `boolean` | — | Deprecated. Use `loading`. |
| `placement` | `'fill' \| 'edge'` | `'fill'` | fill sweeps a brand-colored band across the whole content. edge sweeps only a 2 pt light along the bottom edge in the AI colors, for fields waiting for AI to fill them in. |
| `index` | `number` | — | Which block this is within a group: the start times are staggered in order, so several blocks form one wave moving diagonally. |
| `radius` | `'md' \| 'lg' \| 'xl'` | `'md'` | Corner radius the band of light is clipped to, the same as the content inside: md is 8 (text fields, small blocks), lg is 10, xl matches Card (14 on desktop, 18 on phones). If it is too small, light shows past the corners. |
| `class` | `string` | — | Additional layout classes (fill, margin). |
| `testID` | `string` | — | Test identifier. While sweeping, the band of light is `<testID>-sweep`. |
| `children` | `JSX.Element` | — | The content being generated. |

\* required

### ShimmerText

| Prop | Type | Default | Description |
|---|---|---|---|
| `text` * | `string` | — | The sentence that says what is under way. Screen readers read it once. |
| `loading` | `boolean` | — | While true, a bright band sweeps across the text from left to right in a loop. When it turns false the text is plain muted text again at once. |
| `active` | `boolean` | — | Deprecated. Use `loading`. |
| `class` | `string` | — | Size, weight, truncation and layout, as on a plain Text. The color is always muted-foreground. |
| `testID` | `string` | — | Test identifier. The sweeping layer is `<testID>-sweep`. |

\* required

## Related

- Disclosure (disclosure)
- Dialog (dialog)
- Toast (toast)
