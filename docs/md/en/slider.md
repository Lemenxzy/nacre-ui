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

### Marks

marks points out places on the track, such as issues found in a recording, as neutral, warning or error: each has its own color, and the more severe, the taller. Pressing a mark moves the thumb there and calls onChange, then onMarkPress, where the jump belongs. onChangeEnd is called only when onMarkPress is not given, never both. Dragging that starts on a mark works like any other drag; moving up or down off the slider before releasing cancels it. No callback runs while a mark is held and not yet dragged, or when the press is cancelled. A press within 12 points of a mark counts as pressing it, and a mark near either end reaches further inwards, so its area is still 24 wide; when marks sit close together it goes to the nearest one, to the more severe one at equal distance, and to the last one in marks when they are equally severe. Point near a mark and it darkens; rest there for half a second and its label shows above it, so it is clear where a press would go. Marks are not in the Tab order; with the slider focused, ⌥← / ⌥→ step through them, the same as pressing one. Also list what each one is and when it happens, and let each entry open its place.

Phone: marks points out places on the track, such as issues found in a recording, as neutral, warning or error: each has its own color, and the more severe, the taller. Tapping a mark moves the thumb there and calls onChange, then onMarkPress, where the jump belongs. onChangeEnd is called only when onMarkPress is not given, never both. Dragging that starts on a mark works like any other drag. A tap within 22 points of a mark counts as tapping it, and a mark near either end reaches further inwards, so its area is still 44 wide; when marks sit close together it goes to the nearest one, to the more severe one at equal distance, and to the last one in marks when they are equally severe. While a finger rests on a mark, the one it would go to darkens and its label shows above the finger. The jump happens on release. Sliding sideways carries on as a normal drag, and sliding up or down off the slider cancels; either way the label goes away and nothing jumps to the mark. No callback runs while a mark is held and not yet dragged, or when the press is cancelled. Leave about 90 points free above the slider: without the room, the label flips below and the finger covers it. Also list what each one is and when it happens, and let each entry open its place.

```tsx
import { Text, View, signal } from 'nsh'
import { ListBox, ListRow, Slider, TEXT_SIZE, joinText } from 'nacre-ui'
import type { SliderMark } from 'nacre-ui'

const DURATION = 185

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export function SliderMarks() {
  const dragging = signal(12)
  const playing = signal(12)
  const seek = (seconds: number) => {
    dragging.set(seconds)
    playing.set(seconds)
  }
  const mark = (key: string, value: number, tone: SliderMark['tone'], name: string): SliderMark => ({ key, value, tone, label: joinText([name, clock(value)]) })
  const marks = [
    mark('identity', 38, 'destructive', 'Identity not verified'),
    mark('speed', 96, 'warning', 'Speaking too fast'),
    mark('fee', 141, 'neutral', 'Fees mentioned'),
  ]
  return (
    <View class="w-75 max-w-full gap-1">
      <Slider
        testID="slider-marks"
        accessibilityLabel="Reviewed recording"
        value={dragging()}
        max={DURATION}
        marks={marks}
        onChange={(value) => dragging.set(value)}
        onChangeEnd={seek}
        onMarkPress={(pressed) => seek(pressed.value)}
      />
      <View class="flex-row justify-between">
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`${clock(dragging())} / ${clock(DURATION)}`}</Text>
        <Text testID="slider-marks-playing" class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`Playback position ${clock(playing())}`}</Text>
      </View>
      <ListBox variant="framed" class="mt-2 w-full">
        {marks.map((item) => (
          <ListRow testID={`slider-marks-row-${item.key}`} title={item.label} onPress={() => seek(item.value)} />
        ))}
      </ListBox>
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
| ⌥← / ⌥→ | With marks, go to the previous / next one; nothing happens past the last |

## Accessibility

- accessibilityLabel is required and is the slider’s accessible name; screen readers read it as an adjustable control and announce the current value.
- Show the current value as text next to it, not just through the thumb position.
- Screen readers read neutral marks first, then warnings, then errors, not in track order, so each mark’s label must say when it happens. The same label shows when the pointer rests near the mark or a finger holds it, and is not read a second time. After ⌥← / ⌥→ jumps to a mark, screen readers announce its label.

## Do / Don’t

**Do**

- Use onChangeEnd for seeking
- Show the current value next to it
- With marks, list them next to the slider yourself: one row per place, saying what it is and when it happens, every row opens its place, and none is left out. It is the way in when marks sit too close together for a full 24-point target (44 on touch)
- Marks without a full target need all four: that list; every mark reachable from the keyboard (⌥← / ⌥→); the place a press would go to named before it happens (when the pointer rests nearby, or on touch while the finger is still down); and, where marks sit exactly on top of each other, a press that goes to the most severe one, or to the last one in marks when they are equally severe. The slider does the last three; the list is up to the page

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
| `marks` | `readonly SliderMark[]` | — | Marks on the track, such as places found in a recording. Pressing one moves the value there: onChange runs first, then onMarkPress, or onChangeEnd when onMarkPress is not given. Dragging that starts on a mark works as usual, however many there are; moving up or down off the slider before releasing cancels, and nothing jumps. onChange is not called while a mark is held and not yet dragged, or when the press is cancelled. Where marks sit exactly on top of each other, a press goes to the most severe one, and among equally severe ones always to the last one in `marks`. With the slider focused, ⌥← / ⌥→ go to the previous / next mark, the same as pressing it. Whether the slider has marks is read once when it is created, so pass an empty array if they arrive later. |
| `onMarkPress` | `(mark: SliderMark) => void` | — | Called when a mark is pressed or reached with ⌥← / ⌥→; do the jump here. When given, neither calls onChangeEnd, so the caller does not jump twice. Dragging and the other keys still call onChangeEnd. |

\* required

## Related

- Switch (switch)
- Segmented (segmented)
- TextField (text-field)
