# MediaButton

> The pressable surface for images and videos: images in messages, album thumbnails, video covers and the viewer’s filmstrip. Hovering lays a mid-gray wash and a thin inner edge over it and pressing deepens it (phones have press only); neither scales it; the focus ring is drawn inside the image (two-tone, visible on any picture), and the selected item is outlined and read as selected. Selection and focus only crop the image’s edge; the picture never scales.

Status: experimental, Components: MediaButton

## Import

```tsx
import { MediaButton } from 'nacre-ui'
```

## Usage

The media (Image / Video) fills the surface as children; the layout gives the size with width / height. A video cover takes play for a play mark in the middle; other centered notes (expired) go in overlay, while loading and failed cover those two states. The whole card is the button. accessibilityLabel is the file name, or the type when there is none.

```tsx
import { Text, View, signal } from 'nsh'
import { MediaButton, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function MediaButtonUsage() {
  const opened = signal('')
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-start gap-3">
        <MediaButton
          testID="media-usage-image"
          accessibilityLabel="product-shot.png"
          width={TOUCH ? 152 : 240}
          height={TOUCH ? 86 : 135}
          onPress={() => opened.set('Image')}
        >
          <View class="w-full h-full bg-chart-1" />
        </MediaButton>
        <MediaButton
          testID="media-usage-video"
          accessibilityLabel="walkthrough.mp4"
          width={TOUCH ? 152 : 240}
          height={TOUCH ? 86 : 135}
          onPress={() => opened.set('Video')}
          play
        >
          <View class="w-full h-full bg-chart-4" />
        </MediaButton>
      </View>
      <Text testID="media-usage-opened" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {opened() ? `Opened: ${opened()}` : 'Press one to open the preview'}
      </Text>
    </View>
  )
}
```

## Examples

### Retry failed upload

failed gives the reason: the picture darkens and the middle shows the reason and Retry, which the accessible name includes. The whole image is pressable and calls onPress, where the caller retries. Switch to loading while it does.

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { MediaButton, TEXT_SIZE } from 'nacre-ui'

export function MediaButtonRetry() {
  const state = signal<'failed' | 'uploading' | 'done'>('failed')
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const retry = () => {
    if (state() !== 'failed') return
    state.set('uploading')
    timer = setTimeout(() => state.set('done'), 1000)
  }
  return (
    <View class="gap-2">
      <MediaButton
        testID="media-retry"
        accessibilityLabel="receipt.png"
        width={96}
        height={96}
        failed={state() === 'failed' ? 'Upload failed' : undefined}
        loading={state() === 'uploading'}
        onPress={retry}
      >
        <View class="w-full h-full bg-chart-1" />
      </MediaButton>
      <Text testID="media-retried" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {state() === 'done' ? 'Uploaded again' : state() === 'uploading' ? 'Uploading' : 'Press to retry'}
      </Text>
    </View>
  )
}
```

### Filmstrip (selection)

Pass selected (a boolean) when switching the current item in a set: the current one gets a 1.5pt foreground outline and is read as selected; the others look like any other picture.

```tsx
import { View, signal } from 'nsh'
import { MediaButton } from 'nacre-ui'

const SWATCHES = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5']

export function MediaButtonStrip() {
  const index = signal(1)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Each of={SWATCHES} key={(s) => s}>
        {(swatch, i) => (
          <MediaButton
            testID={`media-strip-${i()}`}
            accessibilityLabel={`Image ${i() + 1}`}
            radius="md"
            width={48}
            height={48}
            selected={i() === index()}
            onPress={() => index.set(i())}
          >
            <View class={`w-full h-full ${swatch()}`} />
          </MediaButton>
        )}
      </Each>
    </View>
  )
}
```

### Framed, loading and disabled

variant="framed" adds a 1pt border around light images without shrinking them; loading lays a light wash with a spinner over the picture, reports busy and ignores presses; disabled ignores presses and leaves the Tab order, and only the picture drops to 40%, so the reason in overlay stays readable. Text in overlay needs its own bg-foreground/65 backing.

```tsx
import { Text, View } from 'nsh'
import { MediaButton, TEXT_SIZE } from 'nacre-ui'

export function MediaButtonStates() {
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <MediaButton testID="media-framed" accessibilityLabel="Screenshot on white" variant="framed" width={96} height={96} onPress={() => {}}>
        <View class="w-full h-full bg-background" />
      </MediaButton>
      <MediaButton testID="media-loading" accessibilityLabel="contract.png" loading width={96} height={96} onPress={() => {}}>
        <View class="w-full h-full bg-chart-2" />
      </MediaButton>
      <MediaButton
        testID="media-disabled"
        accessibilityLabel="Expired image"
        disabled
        width={96}
        height={96}
        overlay={
          <View class="absolute inset-0 items-center justify-center bg-foreground/65">
            <Text class={`${TEXT_SIZE.caption} text-background`}>Expired</Text>
          </View>
        }
      >
        <View class="w-full h-full bg-chart-1" />
      </MediaButton>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Each item is one stop; the focus ring appears inside the image |
| Space / Return | Press: open the preview (onPress) |

## Accessibility

- Read as a button named by accessibilityLabel; the media, the play mark and the overlay are decorative and not read separately.
- The focus ring is drawn inside the image: 1.5pt in the ring color with a 1pt line of the background color inside it. A ring outside would be clipped by bubbles and scroll areas; a one-color ring vanishes on an image of the same color, and the line in between keeps contrast with any picture.
- Selection doesn’t rely on opacity alone: the current item has a 1.5pt foreground outline and is read as selected; outside a set (no selected) no selection state is reported.
- When arrow keys move through a set, only the current item is a Tab stop: pass focusable={false} to the others, and use viewRef to move the focus when the item changes.

## Do / Don’t

**Do**

- Use the file name as accessibilityLabel, or “Image” / “Video” when there is none
- Pass selected (a boolean) to every item of a filmstrip
- Pass variant="framed" for light images on light backgrounds

**Don’t**

- Use it as an icon or text button (use IconButton / Button)
- Put pressable controls in overlay (the whole card is the button; nested buttons are unreachable by keyboard and screen readers)
- Add a press scale to media

## API

### MediaButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `accessibilityLabel` | `string` | — | Accessible name: the file name, or the type if there is none (“Image”, “Video”). |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `onPress` | `() => void` | — | Called on press: open the full image or play. When `failed`, the caller retries. |
| `selected` | `boolean` | — | Pass a boolean when it is in a set of choices (the thumbnail strip at the bottom of a viewer): the current item gets a 1.5 pt inner border in the foreground color with a 1 pt gap in the background color inside, and the screen reader says selected. The other items look like ordinary images and are not dimmed (dimming is reserved for disabled). Omit it when not in a selection group (images in messages). |
| `disabled` | `boolean` | — | Not pressable: does not respond to press, leaves the Tab order and the screen reader says disabled. The image fades to 40%, while the explanation in `overlay` does not fade with it. |
| `focusable` | `boolean` | — | Pass false to leave it out of the Tab order: the items of a set that are reached with the arrow keys. |
| `radius` | `MediaButtonRadius` | `r-control-md` | When omitted it follows r-control-md, 10 by default on desktop. Passing lg / md explicitly fixes it at 10 / 8; use none for images against the clipping edge of a bubble. |
| `variant` | `MediaButtonVariant` | `'plain'` | Whether it has an edge: plain has none; framed puts a 1 pt border around the image. |
| `framed` | `boolean` | — | Deprecated. Use `variant="framed"`. |
| `width` | `number` | — | Width and height: the surface does not measure the media, so the layout gives the size (class can also stretch it). |
| `height` | `number` | — | Height; see `width`. |
| `class` | `string` | — | Layout classes (margin, absolute positioning, flex). |
| `play` | `boolean` | — | Video cover: a circular play mark centered on the media (opaque floating surface plus play icon). It is decoration only; the whole card is the button. Use either this or overlay. |
| `overlay` | `JSX.Element` | — | Other content centered over the media (expiry notice). It is decoration only; the whole card is the button. Use play for the play mark and failed for failure. When writing text, put your own `bg-foreground/65` layer under it, or whether it is legible depends on the image it lands on. |
| `loading` | `boolean` | — | The image has not arrived or is uploading: covers it with a light fill and a spinner in the middle, and the screen reader says busy. Pressing does nothing then, and there is no hover. With no image to cover, it is a gray placeholder. |
| `failed` | `string` | — | The reason when the upload failed or it cannot be opened (“Upload failed”): the picture is darkened, with this text and “Retry” in the middle, both included in the accessible name. Pressing goes through onPress, where the caller retries. When given, play, overlay and loading are not drawn. Below 56 wide only a retry icon is shown. |
| `children` | `JSX.Element` | — | The media itself: Image / Video, filling the area (`class="w-full h-full"` or `absolute inset-0`). |
| `testID` | `string` | — | Test identifier. |
| `viewRef` | `(node: ViewRef) => void` | — | Receives the node of this button, used to return focus to it. |

\* required

## Related

- IconButton (icon-button)
- Motion (motion)
