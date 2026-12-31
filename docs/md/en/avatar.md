# Avatar

> Represents a person as a circle by default (a rounded square is available): shows the image when there is one, otherwise the initials of the name (two letters for Latin names, the first character for CJK), and a person glyph when the name has no letter or digit; the top-right and bottom-right corners can display status and badges (on a circle, centered on the edge at 45°).

Status: stable, Components: Avatar, AvatarCropper

## Import

```tsx
import { Avatar, AvatarCropper } from 'nacre-ui'
```

## Usage

```tsx
import { Text, View } from 'nsh'
import { Avatar, TEXT_SIZE } from 'nacre-ui'

export function AvatarUsage() {
  return (
    <View class="flex-row items-center gap-2">
      <Avatar name="Chen Zhiyuan" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>Chen Zhiyuan</Text>
    </View>
  )
}
```

## Examples

### Sizes

The default size is 28 on desktop and 40 on phones. Use 36 in the chat list and 24 inline. Initials use caption up to 24, small up to 32, body up to 40 and title above that. Desktop avatars 64 pt and larger use one third of their width for the initials.

Phone: On phones an avatar without size is 40 (the list avatar size in Ionic and antd-mobile); the example sets 24 / 28 / 36 explicitly.

```tsx
import { View } from 'nsh'
import { Avatar, TOUCH } from 'nacre-ui'

export function AvatarSizes() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="Chen Zhiyuan" size={24} />
      <Avatar name="Chen Zhiyuan" size={28} />
      <Avatar testID="avatar-36" name="Chen Zhiyuan" size={36} />
      <If when={!TOUCH}>
        <Avatar testID="avatar-portrait" fallbackTestID="avatar-portrait-initials" name="Morgan White" size={96} shape="rounded" />
      </If>
    </View>
  )
}
```

### Fallback

With no image, while loading, or when loading fails, the fallback shows the initials: CJK names take the first character (“陈智源” → “陈”, including extension characters such as “𠮷田” → “𠮷”), Latin names the first two letters in capitals (“Tencent” → “TE”), multi-word names the first letters of the first two words (“Chen Zhiyuan” → “CZ”); avatars of size 20 or less have no room for two letters and take only the first, and punctuation and symbols do not count. When the name has no letter or digit (empty or symbols only), a solid head-and-shoulders silhouette cropped by the avatar’s shape (the macOS Contacts placeholder) shows instead of “?”. Pass the name for customers too, not person; person is for a placeholder whose identity is unknown (such as an unrecognized caller) and always shows the silhouette. colors sets the fill and foreground directly; the silhouette uses the foreground. While an image is on its way the avatar stays empty for 300 ms, then shows the initials; it also shows them when the image fails.

```tsx
import { View } from 'nsh'
import { Avatar } from 'nacre-ui'

export function AvatarFallback() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Avatar name="Lin Jiayi" size={36} />
      <Avatar name="Tencent" size={36} fallbackTestID="avatar-latin" />
      <Avatar name="Berkshire Hathaway" size={28} fallbackTestID="avatar-latin-words" />
      <Avatar name="Tencent" size={20} fallbackTestID="avatar-latin-small" />
      <Avatar name="Chen Zhiyuan" size={36} colors={['secondary', 'foreground']} fallbackTestID="avatar-initial" />
      <Avatar name="" size={36} colors={['secondary', 'foreground']} fallbackTestID="avatar-empty" />
      <Avatar name="***" size={36} fallbackTestID="avatar-symbols" />
      <Avatar name="Unknown caller" person size={36} fallbackTestID="avatar-person" />
    </View>
  )
}
```

### Shapes

Use the default circle in lists, messages and profile headers. Use shape="rounded" for an expanded profile picture. Its corner radius scales up to 14 pt, with badges in the corners. Small avatars of 24 and below (your own avatar in the rail) take PresenceDot size="sm": an 8 pt dot with a solid 1.5 pt ring, its anchor pushed 2 pt outward along the 45° line so it stays clear of the initials.

```tsx
import { View } from 'nsh'
import { Avatar, PresenceDot } from 'nacre-ui'

export function AvatarShapes() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar testID="avatar-shape-circle" name="Lin Jiayi" size={36} badge={<PresenceDot testID="avatar-shape-circle-dot" variant="overlay" kind="online" accessibilityLabel="Online" />} />
      <Avatar testID="avatar-shape-rounded" name="Chen Zhiyuan" size={36} shape="rounded" badge={<PresenceDot testID="avatar-shape-rounded-dot" variant="overlay" kind="online" accessibilityLabel="Online" />} />
      <Avatar name="Customer" size={36} shape="rounded" person colors={['secondary', 'foreground']} />
      <Avatar testID="avatar-shape-small" name="Wen Mo" size={24} self badge={<PresenceDot testID="avatar-shape-small-dot" variant="overlay" size="sm" kind="online" accessibilityLabel="Online" />} />
    </View>
  )
}
```

### Color per person

Pass the person’s stable id as colorSeed (a customer’s member_id, an agent’s `agent:<agent_id>`); toneIndex picks one of six letter-bg-N / letter-fg-N pairs, so a person has the same color in the chat list, banners, customer pages and transfers, and authorColor(seed) gives the matching name color in messages. When two people in one conversation clash, the caller works out the shifted number and passes colorIndex to override. Without either the avatar is neutral gray.

```tsx
import { Text, View, token } from 'nsh'
import { Avatar, TEXT_SIZE, authorColor, toneIndex } from 'nacre-ui'

export function AvatarColors() {
  const people = [
    { seed: 'mid-101', name: 'Chen Zhiyuan' },
    { seed: 'mid-102', name: 'Wong Sze Ham' },
    { seed: 'mid-103', name: 'Michael Wong' },
    { seed: 'agent:2001', name: 'Lin Jiayi' },
  ]
  return (
    <View class="gap-3">
      <View class="flex-row items-center gap-3">
        <Each of={people}>
          {(p) => (
            <View class="items-center gap-1">
              <Avatar testID={`avatar-seed-${p().seed}`} name={p().name} colorSeed={p().seed} size={36} />
              <Text class={`${TEXT_SIZE.caption} font-medium`} style={{ color: token(authorColor(p().seed)) as string }}>{p().name}</Text>
            </View>
          )}
        </Each>
      </View>
      <View class="flex-row items-center gap-3">
        <Avatar testID="avatar-index-override" name="Wong Sze Ham" colorSeed="mid-102" colorIndex={toneIndex('mid-102') + 1} size={36} />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>colorIndex shifted by one</Text>
      </View>
    </View>
  )
}
```

### Your own avatar

self uses the primary color fill (“mine”), setting it apart from the neutral gray of other agents.

```tsx
import { View } from 'nsh'
import { Avatar } from 'nacre-ui'

export function AvatarSelf() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="Lin Jiayi" size={36} />
      <Avatar name="Chen Zhiyuan" size={36} self />
    </View>
  )
}
```

### With status

Use badge at the bottom right and topBadge at the top right: on a circle a badge is centered on the edge at 45° (half inside, half outside), not floating at the box corner; on a rounded square it sits in the corner. Both slots can be visible together, for example a PresenceDot with variant="overlay" above and a channel or notification badge below.

```tsx
import { View } from 'nsh'
import { Avatar, Badge, PresenceDot } from 'nacre-ui'

export function AvatarWithPresence() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="Lin Jiayi" size={36} badge={<PresenceDot variant="overlay" kind="online" accessibilityLabel="Online" />} />
      <Avatar name="Wang Simin" size={36} badge={<PresenceDot variant="overlay" kind="offline" accessibilityLabel="Offline" />} />
      <Avatar
        testID="avatar-two-badges"
        name="Customer"
        size={40}
        topBadge={<PresenceDot testID="avatar-top-status" variant="overlay" kind="online" accessibilityLabel="Online" />}
        badge={<Badge testID="avatar-bottom-alert" variant="overlay" accessibilityLabel="New messages" />}
      />
    </View>
  )
}
```

### Crop before upload (AvatarCropper)

A picked image opens in the cropper first: it fills a 280-point square by its short side; drag to reposition and use the slider to zoom (1–4×, around the center), with everything outside the circular mask dimmed. Two previews on the right show it at 64 and 32, and the image can never leave a gap in the mask. Confirm returns a square in the original image’s pixels; pass it to renderCrop(src, crop, 600) to get a PNG to upload. Where the platform cannot draw an offscreen canvas (headless tests) renderCrop rejects and the caller falls back to the original. With focus on the image, arrow keys move it by 1, or by 10 with Shift. Pass loading while uploading: the confirm button spins and the image stops moving, while Cancel and Escape still work and call onCancel, where the caller stops the upload.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, AvatarCropper, Button, TEXT_SIZE, renderCrop, joinText } from 'nacre-ui'

const PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f8cff"/><stop offset="1" stop-color="#8be3d2"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/><circle cx="600" cy="330" r="150" fill="#fff" fill-opacity="0.85"/><path d="M0 800 L420 440 L720 640 L960 500 L1200 800 Z" fill="#000" fill-opacity="0.25"/></svg>',
)}`

export function AvatarCropperExample() {
  const src = signal<string | null>(null)
  const result = signal<string | null>(null)
  const uploading = signal(false)
  const fellBack = signal(false)
  let upload = 0
  // 上传中也能取消：这次的结果不要了
  const cancel = () => {
    upload += 1
    uploading.set(false)
    src.set(null)
  }
  const confirm = async (crop: Parameters<typeof renderCrop>[1]) => {
    const mine = ++upload
    uploading.set(true)
    // 拿正方形出图再上传；平台画不了离屏画布时退回原图
    const cropped = await renderCrop(PHOTO, crop, 600).catch(() => null)
    if (mine !== upload) return
    fellBack.set(!cropped)
    result.set(cropped ? URL.createObjectURL(cropped) : PHOTO)
    uploading.set(false)
    src.set(null)
  }
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="Lin Jiayi" src={result() ?? undefined} size={40} self />
      <Button size="md" testID="avatar-crop-open" onPress={() => src.set(PHOTO)}>
        Change avatar
      </Button>
      <Text testID="avatar-crop-state" class={`shrink min-w-0 ${TEXT_SIZE.small} text-muted-foreground`}>
        {fellBack() ? 'No offscreen canvas, using the original' : result() ? 'Rendered a 600×600 PNG' : 'Crop before uploading'}
      </Text>
      <AvatarCropper
        testID="avatar-crop"
        src={src()}
        title="Crop avatar"
        confirmLabel="Use photo"
        cancelLabel="Cancel"
        zoomLabel="Zoom"
        areaLabel="Drag to reposition"
        hint={joinText(['PNG/JPG', '≤ 2 MB', '600×600 recommended'])}
        loading={uploading()}
        onCancel={cancel}
        onConfirm={confirm}
      />
    </View>
  )
}
```

### Cropper: uploading and broken picture

When the picture cannot be read, the crop area says so. Confirm still works and hands over the whole picture, leaving the server to accept or reject it.

```tsx
import { View, signal } from 'nsh'
import { AvatarCropper, Button } from 'nacre-ui'

const PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f8cff"/><stop offset="1" stop-color="#8be3d2"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/><circle cx="600" cy="330" r="150" fill="#fff" fill-opacity="0.85"/><path d="M0 800 L420 440 L720 640 L960 500 L1200 800 Z" fill="#000" fill-opacity="0.25"/></svg>',
)}`

export function AvatarCropperStates() {
  const shown = signal<'uploading' | 'broken' | null>(null)
  const close = () => shown.set(null)
  return (
    <View class="flex-row gap-2">
      <Button testID="avatar-crop-uploading-open" onPress={() => shown.set('uploading')}>Uploading</Button>
      <Button testID="avatar-crop-broken-open" onPress={() => shown.set('broken')}>Broken picture</Button>
      <AvatarCropper
        testID="avatar-crop-state-demo"
        src={shown() === 'uploading' ? PHOTO : shown() === 'broken' ? 'data:image/png;base64,AAAA' : null}
        title="Crop avatar"
        confirmLabel="Use photo"
        cancelLabel="Cancel"
        zoomLabel="Zoom"
        areaLabel="Drag to reposition"
        loading={shown() === 'uploading'}
        onCancel={close}
        onConfirm={close}
      />
    </View>
  )
}
```

### Pressable avatar

Use onPress to make an avatar a button that opens a profile. Hover and press tint the face (press only on touch). The avatar keeps its size and shows a focus ring on Tab. accessibilityLabel supplies the accessible name and the desktop tooltip. Pass pressed while the popover or panel it opens is showing, so the face keeps the pressed tint; add expanded when that panel can collapse. Pass disabled when it can’t be pressed now.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, TEXT_SIZE } from 'nacre-ui'

export function AvatarPressable() {
  const open = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Avatar
        testID="avatar-pressable"
        name="Chen Zhiyuan"
        size={36}
        colors={['secondary', 'foreground']}
        accessibilityLabel="View customer info"
        pressed={open()}
        expanded={open()}
        onPress={() => open.update((v) => !v)}
      />
      <Text testID="avatar-pressable-state" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {open() ? 'Customer panel open' : 'Click the avatar to open the customer panel'}
      </Text>
    </View>
  )
}
```

### Light up with the name

When the name next to the avatar opens the same place, share one hover state and pass it as hovered: pointing at the name tints the avatar too. Once hovered is set, the avatar no longer follows its own hover.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, InlineAction, TEXT_SIZE } from 'nacre-ui'

export function AvatarSharedHover() {
  const hovered = signal(false)
  const opened = signal(false)
  const name = 'Huang Shihan'
  const open = () => opened.set(true)
  return (
    <View class="gap-3">
      <View testID="avatar-shared-row" class="self-start flex-row items-center gap-2" onMouseEnter={() => hovered.set(true)} onMouseLeave={() => hovered.set(false)}>
        <Avatar
          testID="avatar-shared"
          name={name}
          size={36}
          colorSeed="mid-102"
          hovered={hovered()}
          accessibilityLabel="View customer details: Huang Shihan"
          onPress={open}
        />
        <InlineAction tone="neutral" testID="avatar-shared-name" onPress={open}><Text class={`${TEXT_SIZE.body} font-medium`}>{name}</Text></InlineAction>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{opened() ? 'Customer details opened' : 'The avatar and the name open the same place'}</Text>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Stops on a pressable avatar, and on the picture in the cropper |
| Space / Return | Press a pressable avatar |
| ← → ↑ ↓ | Move the picture while cropping, by 1 each time, or by 10 with Shift |

## Accessibility

- The avatar itself is not a screen reader node: the name must appear as text next to it.
- An overlaid PresenceDot reads its accessibilityLabel (“Online”).
- A pressable avatar (with onPress) is a button: it reads accessibilityLabel (name if not given), is reachable with Tab, and fires on Enter / Space; with expanded it reads expanded / collapsed.

## Do / Don’t

**Do**

- Keep the default circle in the app; leave shape out
- Color a person by passing colorSeed (member_id, agent:<id>) rather than setting colors yourself
- Use self to mark yourself
- Pass the name for customers too: initials show, and an empty or symbol-only name falls back to the person glyph by itself
- Show status by overlaying a PresenceDot via badge
- Use onPress for a clickable avatar instead of wrapping it in your own role="button"

**Don’t**

- Put a logo or icon in it
- Show an avatar without the name
- Scale a pressable avatar on press

## API

### Avatar

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` * | `string` | — | Without an image the initials come from it: the first character for Chinese, Japanese and Korean names, the first two letters for Latin names (for several words, the first letters of the first two, uppercase), and only one when size ≤ 20. |
| `src` | `string` | — | Image URL. When omitted or not loaded, the initials or a person silhouette shows. |
| `placeholder` | `ImageAsset` | — | Default picture shown when there is no `src` or it fails to load, instead of initials or the person glyph. It brings its own background, is clipped to the avatar shape and gets no border. |
| `size` | `number` | — | Side length. Defaults to 28 on desktop and 40 on phones. |
| `shape` | `'circle' \| 'rounded'` | — | circle (the default) for every avatar in the app; rounded draws a rounded square whose radius steps with the size (about a fifth of the side). |
| `self` | `boolean` | — | The current agent’s own avatar: primary fill (a brand spot reserved for “mine”), to set it apart from the neutral gray of other agents. |
| `badge` | `JSX.Element` | — | An element at the bottom right: on a circle its center sits on the edge at 45°, on a rounded square it sits in the corner. |
| `topBadge` | `JSX.Element` | — | An element at the top right: on a circle its center sits on the edge at 45°, on a rounded square it sits in the corner. Use it alongside the bottom-right badge for separate status and channel indicators. |
| `colorSeed` | `string` | — | Seed for per-person color: the person’s stable id (a customer’s member_id, an agent’s `agent:<agent_id>`). It picks letter-bg-N / letter-fg-N through toneIndex, so one person has one color everywhere, the same number as their name color (authorColor). Without it (or with an empty string) the avatar is neutral, or the primary fill with self. |
| `colorIndex` | `number` | — | Pick the color number directly, overriding the one colorSeed gives: for shifting past a clash between two people in one conversation. The caller works out the shift. |
| `colors` | `readonly [ColorToken, ColorToken]` | — | Sets the background and foreground colors directly (takes priority over colorSeed / colorIndex). Usually not needed. |
| `tone` | `readonly [ColorToken, ColorToken]` | — | Deprecated. Use `colors`. |
| `person` | `boolean` | — | Without an image, always show the solid person silhouette (a placeholder for someone not yet known, such as an unidentified call). When omitted, initials show, and it falls back to the silhouette only when the name has no letter or digit at all (empty name, symbols only), never showing “?”. The silhouette is head and shoulders, clipped flush to the bottom in the avatar’s shape (the placeholder avatar of macOS Contacts), drawn in the foreground color. |
| `onPress` | `() => void` | — | When given, the avatar is pressable: the whole avatar is a button, and hover and press lay a layer over the face, mid gray over a photo, hover-tint / selected-tint over initials, and a darker shade of its own primary fill. Touch has only the pressed state, and neither scales. It is keyboard focusable, draws a focus ring and triggers with Enter / Space. |
| `accessibilityLabel` | `string` | — | Accessible name of a pressable avatar, also the hover tooltip on desktop (“View customer details: Sarah Wong”). When omitted, name is read and no tooltip appears. |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `hovered` | `boolean` | — | Controls the hovered look from outside: give it when the avatar and the name beside it open the same place and share one hover state, so the avatar changes when the name is hovered. When given, it no longer follows the avatar’s own hover. |
| `ring` | `boolean` | — | Deprecated. |
| `ringed` | `boolean` | — | Deprecated. Use `hovered`. |
| `expanded` | `boolean` | — | Give it when a pressable avatar opens a collapsible panel: the screen reader says expanded / collapsed. |
| `pressed` | `boolean` | — | Open state of a pressable avatar: while the popover or panel it opens is showing, the layer stays on the face. |
| `disabled` | `boolean` | — | The pressable avatar cannot be pressed now: the whole avatar fades to 40%, does not respond to press, leaves the Tab order and the screen reader says disabled. Write the reason beside it. |
| `class` | `string` | — | Layout classes for the root (margin, self). They do not change color or size. |
| `testID` | `string` | — | Test identifier. |
| `onImageError` | `(src: string) => void` | — | Called when the image fails to load, with the failed URL, so the caller can switch to a fallback image (such as going back to the default avatar when the configured one is gone). |
| `fallbackTestID` | `string` | — | testID of the fallback itself (person or initials). For the person, the silhouette inside also has `<fallbackTestID>-person`, which tests use to tell initials from a person. |

\* required

### AvatarCropper

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` * | `string \| null` | — | Image to crop (`URL.createObjectURL(file)` or a URL). The dialog is closed when null. |
| `title` * | `string` | — | Dialog title. All copy here comes from the caller; the library does not touch i18n. |
| `confirmLabel` * | `string` | — | Text of the confirm button (“Use”). |
| `cancelLabel` * | `string` | — | Text of the cancel button. |
| `zoomLabel` * | `string` | — | Accessible name of the zoom slider (“Zoom”). |
| `areaLabel` * | `string` | — | Accessible name of the crop area (“Drag to reposition”). |
| `hint` | `string` | — | A line of explanation under the title (format, size). |
| `loading` | `boolean` | — | The caller is uploading after confirmation: the confirm button spins and the image no longer moves. Cancel, Esc and clicking outside still work and all go through onCancel, where the caller aborts the upload. |
| `busy` | `boolean` | — | Deprecated. Use `loading`. |
| `onCancel` * | `() => void` | — | It should close (cancel, Esc, click outside). This also arrives during an upload: abort the upload, then set src to null. |
| `onConfirm` * | `(crop: CropRect) => void` | — | Confirm was pressed: receives a square in original image pixels. Pass it to `renderCrop` to produce the image. |
| `testID` | `string` | — | Test identifier, placed on the dialog. Inside are `${testID}-area`, `-zoom`, `-confirm`, `-cancel` and `-broken`. |

\* required

## Related

- Presence (presence)
- List (list)
