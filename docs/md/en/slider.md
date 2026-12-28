# Slider

> Drags out a continuous value within a range: volume, recording playback position. Use onChange while dragging; actions like seek that should happen only on release go in onChangeEnd.

Status: stable, Components: Slider

## Import

```tsx
import { Slider } from 'nacre-ui'
```

## Usage

```tsx
import { Text, View, signal } from 'nsh'
import { Slider, TEXT_SIZE } from 'nacre-ui'

export function SliderUsage() {
  const progress = signal(40)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <View class="w-65 max-w-full">
        <Slider accessibilityLabel="Progress" value={progress()} max={100} onChange={(value) => progress.set(value)} />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{String(progress())}</Text>
    </View>
  )
}
```

## Examples

### Apply on release

Dragging only updates the displayed time; the playback position jumps on release (onChangeEnd), avoiding repeated seeks mid-drag.

```tsx
import { Text, View, signal } from 'nsh'
import { Slider, TEXT_SIZE } from 'nacre-ui'

const DURATION = 185

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export function SliderSeek() {
  const dragging = signal(12)
  const playing = signal(12)
  return (
    <View class="w-75 max-w-full gap-1">
      <Slider
        accessibilityLabel="Call recording"
        value={dragging()}
        max={DURATION}
        onChange={(value) => dragging.set(value)}
        onChangeEnd={(value) => playing.set(value)}
      />
      <View class="flex-row justify-between">
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`${clock(dragging())} / ${clock(DURATION)}`}</Text>
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`Playback position ${clock(playing())}`}</Text>
      </View>
    </View>
  )
}
```

### Step

min / max / step set the range and step; each key press moves one step.

Phone: min / max / step set the range and step; dragging snaps to each step.

```tsx
import { Text, View, signal } from 'nsh'
import { Slider, TEXT_SIZE } from 'nacre-ui'

export function SliderStep() {
  const volume = signal(60)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <View class="w-50 max-w-full">
        <Slider accessibilityLabel="Alert volume" value={volume()} min={0} max={100} step={10} onChange={(value) => volume.set(value)} />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`${volume()}%`}</Text>
    </View>
  )
}
```

### Disabled

Ignores dragging and the keyboard, and drops to 40% opacity; say why next to it.

Phone: It ignores dragging and drops to 40% opacity; say why next to it.

```tsx
import { Text, View } from 'nsh'
import { Slider, TEXT_SIZE } from 'nacre-ui'

export function SliderDisabled() {
  return (
    <View class="w-65 max-w-full gap-1">
      <Slider accessibilityLabel="Call recording, unavailable" value={0} max={100} disabled />
      <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>The recording is still being processed</Text>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus the slider |
| ← → / ↑ ↓ | Decrease / increase by one step |
| Home / End | Jump to the minimum / maximum |

## Accessibility

- accessibilityLabel is required and is the slider’s accessible name; screen readers read it as an adjustable control and announce the current value.
- Show the current value as text next to it, not just through the thumb position.

## Do / Don’t

**Do**

- Use onChangeEnd for seeking
- Show the current value next to it

**Don’t**

- Values that need precise input (use a text field)
- Only a few discrete steps (use a segmented control)

## API

### Slider

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `number` | — | Current value, kept by the caller. Values out of range are shown at the bound. |
| `min` | `number` | `0` | Minimum value. |
| `max` * | `number` | — | Maximum value. You can always drag to this end, even when the last stretch is shorter than a step. |
| `step` | `number` | `1` | Size of each step, counted from min. Pass 0 for no snapping. |
| `accessibilityLabel` | `string` | — | Accessible name that says what it adjusts (“Alert volume”). Also show a visible label and the current value next to it. |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `disabled` | `boolean` | — | Cannot be dragged: the whole slider fades to 40%, leaves the Tab order and does not react to hover or press. |
| `testID` | `string` | — | Test identifier, set on the slider. To drag, find the thumb by its accessible name. |
| `class` | `string` | `w-full` | Layout classes (width, flex). Fills the available width by default. |
| `onChange` | `(value: number) => void` | — | Called on every new value during a drag and on every arrow key press. |
| `onChangeEnd` | `(value: number) => void` | — | Called once when a drag is released or a key press ends (for work done only at the end, such as seek). |

\* required

## Related

- Switch (switch)
- Segmented (segmented)
- TextField (text-field)
