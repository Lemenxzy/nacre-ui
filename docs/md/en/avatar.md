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

With no image, while loading, or when loading fails, the fallback shows the initials: CJK names take the first character (“陈智源” → “陈”, including extension characters such as “𠮷田” → “𠮷”), Latin names the first two letters in capitals (“Tencent” → “TE”), multi-word names the first letters of the first two words (“Chen Zhiyuan” → “CZ”); avatars of size 20 or less have no room for two letters and take only the first, and punctuation and symbols do not count. When the name has no letter or digit (empty or symbols only), a solid head-and-shoulders silhouette cropped by the avatar’s shape (the macOS Contacts placeholder) shows instead of “?”. Pass the name for customers too, not person; person is for a placeholder whose identity is unknown (such as an unrecognized caller) and always shows the silhouette. tone sets the fill and foreground colors by role; the silhouette uses the foreground.

```tsx
import { View } from 'nsh'
import { Avatar } from 'nacre-ui'

export function AvatarFallback() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="Lin Jiayi" size={36} />
      <Avatar name="Tencent" size={36} fallbackTestID="avatar-latin" />
      <Avatar name="Berkshire Hathaway" size={28} fallbackTestID="avatar-latin-words" />
      <Avatar name="Tencent" size={20} fallbackTestID="avatar-latin-small" />
      <Avatar name="Chen Zhiyuan" size={36} tone={['secondary', 'foreground']} fallbackTestID="avatar-initial" />
      <Avatar name="" size={36} tone={['secondary', 'foreground']} fallbackTestID="avatar-empty" />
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
      <Avatar testID="avatar-shape-circle" name="Lin Jiayi" size={36} badge={<PresenceDot testID="avatar-shape-circle-dot" ring kind="online" label="Online" />} />
      <Avatar testID="avatar-shape-rounded" name="Chen Zhiyuan" size={36} shape="rounded" badge={<PresenceDot testID="avatar-shape-rounded-dot" ring kind="online" label="Online" />} />
      <Avatar name="Customer" size={36} shape="rounded" person tone={['secondary', 'foreground']} />
      <Avatar testID="avatar-shape-small" name="Wen Mo" size={24} self badge={<PresenceDot testID="avatar-shape-small-dot" ring size="sm" kind="online" label="Online" />} />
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

Use badge at the bottom right and topBadge at the top right: on a circle a badge is centered on the edge at 45° (half inside, half outside), not floating at the box corner; on a rounded square it sits in the corner. Both slots can be visible together, for example a ringed PresenceDot above and a channel or notification badge below.

```tsx
import { View } from 'nsh'
import { Avatar, Badge, PresenceDot } from 'nacre-ui'

export function AvatarWithPresence() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="Lin Jiayi" size={36} badge={<PresenceDot ring kind="online" label="Online" />} />
      <Avatar name="Wang Simin" size={36} badge={<PresenceDot ring kind="offline" label="Offline" />} />
      <Avatar
        testID="avatar-two-badges"
        name="Customer"
        size={40}
        topBadge={<PresenceDot testID="avatar-top-status" ring kind="online" label="Online" />}
        badge={<Badge testID="avatar-bottom-alert" dot ring label="New messages" />}
      />
    </View>
  )
}
```

### Crop before upload (AvatarCropper)

A picked image opens in the cropper first: it fills a 280-point square by its short side; drag to reposition and use the slider to zoom (1–4×, around the center), with everything outside the circular mask dimmed. Two previews on the right show it at 64 and 32, and the image can never leave a gap in the mask. Confirm returns a square in the original image’s pixels; pass it to renderCrop(src, crop, 600) to get a PNG to upload. Where the platform cannot draw an offscreen canvas (headless tests) renderCrop rejects and the caller falls back to the original. Pass busy while uploading: the button spins and the dialog cannot be closed.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, AvatarCropper, Button, TEXT_SIZE, renderCrop, joinText } from 'nacre-ui'

const PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f8cff"/><stop offset="1" stop-color="#8be3d2"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/><circle cx="600" cy="330" r="150" fill="#fff" fill-opacity="0.85"/><path d="M0 800 L420 440 L720 640 L960 500 L1200 800 Z" fill="#000" fill-opacity="0.25"/></svg>',
)}`

export function AvatarCropperExample() {
  const src = signal<string | null>(null)
  const result = signal<string | null>(null)
  const busy = signal(false)
  const fellBack = signal(false)
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="Lin Jiayi" src={result() ?? undefined} size={40} self />
      <Button size="md" testID="avatar-crop-open" onPress={() => src.set(PHOTO)}>
        Change avatar
      </Button>
      <Text testID="avatar-crop-state" class={`${TEXT_SIZE.small} text-muted-foreground`}>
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
        busy={busy()}
        onCancel={() => src.set(null)}
        onConfirm={async (crop) => {
          busy.set(true)
          try {
            // 调用方拿正方形出图再上传；平台画不了离屏画布时退回原图
            const blob = await renderCrop(PHOTO, crop, 600)
            fellBack.set(false)
            result.set(URL.createObjectURL(blob))
          } catch {
            fellBack.set(true)
            result.set(PHOTO)
          } finally {
            busy.set(false)
            src.set(null)
          }
        }}
      />
    </View>
  )
}
```

### Pressable avatar

Use onPress to make an avatar a button that opens a profile. Desktop hover and press apply a tint. Touch press lowers opacity to 80%. The avatar keeps its size and shows a focus ring on Tab. label supplies the accessible name and desktop tooltip. Pass expanded when it opens a collapsible panel.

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
        tone={['secondary', 'foreground']}
        label="View customer info"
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

### Hover ring

Give a pressable avatar ring: on desktop hover draws a brand-colored ring around it (4 pt outside, fading in and out), and the hover tooltip moves out by 4 pt so it keeps the usual 4 pt gap to the ring. It is not drawn on touch. When a name next to the avatar opens the same target, share one hover state and give ringed instead: once ringed is set the ring no longer follows the avatar’s own hover, so hovering the name lights the ring too.

```tsx
import { View } from 'nsh'
import { Avatar } from 'nacre-ui'

export function AvatarRing() {
  return (
    <View class="flex-row items-center gap-6 p-2">
      <Avatar
        testID="avatar-ring"
        name="Chen Zhiyuan"
        size={36}
        colorSeed="mid-101"
        label="View customer details: Chen Zhiyuan"
        ring
        onPress={() => {}}
      />
      <Avatar
        testID="avatar-no-ring"
        name="Huang Shihan"
        size={36}
        colorSeed="mid-102"
        label="View customer details: Huang Shihan"
        onPress={() => {}}
      />
    </View>
  )
}
```

## Accessibility

- The avatar itself is not a screen reader node: the name must appear as text next to it.
- An overlaid PresenceDot reads its label (“Online”).
- A pressable avatar (with onPress) is a button: it reads label (name if not given), is reachable with Tab, and fires on Enter / Space; with expanded it reads expanded / collapsed.

## Do / Don’t

**Do**

- Keep the default circle in the app; leave shape out
- Color a person by passing colorSeed (member_id, agent:<id>) rather than building tone yourself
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
| `name` * | `string` | — | 没有图片时的首字取自它：中日韩名取第一个字，拉丁字母名取前两个字母（多词取前两个词的首字母，大写），size ≤ 20 只取一个 |
| `src` | `string` | — |  |
| `size` | `number` | — |  |
| `shape` | `'circle' \| 'rounded'` | — | circle (the default) for every avatar in the app; rounded draws a rounded square whose radius steps with the size (about a fifth of the side). |
| `self` | `boolean` | — | 当前坐席自己的头像：主色底（「我的」，ADR 0016 允许的品牌位置），和其他坐席的中性灰区分开 |
| `badge` | `JSX.Element` | — | An element at the bottom right: on a circle its center sits on the edge at 45°, on a rounded square it sits in the corner. |
| `topBadge` | `JSX.Element` | — | An element at the top right: on a circle its center sits on the edge at 45°, on a rounded square it sits in the corner. Use it alongside the bottom-right badge for separate status and channel indicators. |
| `colorSeed` | `string` | — | Seed for per-person color: the person’s stable id (a customer’s member_id, an agent’s `agent:<agent_id>`). It picks letter-bg-N / letter-fg-N through toneIndex, so one person has one color everywhere, the same number as their name color (authorColor). Without it (or with an empty string) the avatar is neutral, or the primary fill with self. |
| `colorIndex` | `number` | — | Pick the color number directly, overriding the one colorSeed gives: for shifting past a clash between two people in one conversation. The caller works out the shift. |
| `tone` | `readonly [ColorToken, ColorToken]` | — | Give the fill and foreground colors directly; wins over colorSeed and colorIndex. Rarely needed. |
| `person` | `boolean` | — | 没有图片时总是露出实心人像剪影（还不知道是谁的占位，如未识别的来电）。不给时露首字，名字里一个字母数字都没有（空名、纯符号） 才自动退成剪影，不露「?」。剪影是头 + 肩、贴底裁在头像的形状里（macOS 通讯录的占位头像），用前景色画 |
| `onPress` | `() => void` | — | 给了就是可点头像：整个头像是按钮，桌面悬停、按下叠 hover-tint / selected-tint，触屏按下降到 80% 透明度，不缩放（ADR 0020）， 键盘可聚焦、画焦点环，Enter / 空格触发 |
| `label` | `string` | — | 可点头像的读屏名和桌面提示。不给时读 name，不出提示。 |
| `ring` | `boolean` | — | 可点头像：桌面悬停时在头像外画一圈品牌色环（外扩 4 点），提示随之外移，和环之间仍留普通提示的间距。头像和名字并排共用悬停态时改给 `ringed` |
| `ringed` | `boolean` | — | 由外部完全控制环的显隐（如名字被悬停时头像一起亮），给了就不再跟头像自身的悬停；单给它也会画环，不必再给 `ring` |
| `expanded` | `boolean` | — | 可点头像打开的是可收起的面板时给：读屏读展开 / 收起 |
| `testID` | `string` | — |  |
| `onImageError` | `(src: string) => void` | — | 图片加载失败时调用，参数是失败的地址：调用方可据此换一张备用图（如配置的头像失效时换回默认头像） |
| `fallbackTestID` | `string` | — | 兜底图（人形或首字）自己的 testID；人形时里面的剪影另有 `<fallbackTestID>-person`，测试据此区分首字与人形 |

\* required

### AvatarCropper

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` * | `string \| null` | — | 要裁的图（`URL.createObjectURL(file)` 或网址）；null 时对话框关着 |
| `title` * | `string` | — | 文案由调用方给（库不碰 i18n） |
| `confirmLabel` * | `string` | — |  |
| `cancelLabel` * | `string` | — |  |
| `zoomLabel` * | `string` | — |  |
| `areaLabel` * | `string` | — | 裁剪区的读屏名（「拖动调整位置」） |
| `hint` | `string` | — | 标题下的一行说明（格式、大小） |
| `busy` | `boolean` | — | 确认后调用方在上传：按钮转圈、不可再关 |
| `onCancel` * | `() => void` | — |  |
| `onConfirm` * | `(crop: CropRect) => void` | — |  |
| `testID` | `string` | — |  |

\* required

## Related

- Presence (presence)
- List (list)
