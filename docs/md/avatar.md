# 头像 Avatar

> 代表一个人：默认正圆（可选圆角方形），有图显示图，没图显示名字首字（拉丁字母名两个字母），名字里没有字母数字时露人形；右上、右下角可叠状态与角标（圆头像上中心落在圆周 45° 处）。

状态：stable，组件：Avatar、AvatarCropper

## 引入

```tsx
import { Avatar, AvatarCropper } from 'nacre-ui'
```

## 用法

```tsx
import { Text, View } from 'nsh'
import { Avatar, TEXT_SIZE } from 'nacre-ui'

export function AvatarUsage() {
  return (
    <View class="flex-row items-center gap-2">
      <Avatar name="陈智源" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>陈智源</Text>
    </View>
  )
}
```

## 示例

### 尺寸

size 是边长，桌面默认 28，手机默认 40。会话列表用 36，行内用 24。首字在 24 及以下用 caption，32 及以下用 small，40 及以下用 body，更大用 title。桌面从 64 点起按边长的三分之一显示首字。

手机：手机上不传 size 时是 40（Ionic、antd-mobile 列表头像）；示例显式写了 24 / 28 / 36 三档。

```tsx
import { View } from 'nsh'
import { Avatar, TOUCH } from 'nacre-ui'

export function AvatarSizes() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="陈智源" size={24} />
      <Avatar name="陈智源" size={28} />
      <Avatar testID="avatar-36" name="陈智源" size={36} />
      <If when={!TOUCH}>
        <Avatar testID="avatar-portrait" fallbackTestID="avatar-portrait-initials" name="Morgan White" size={96} shape="rounded" />
      </If>
    </View>
  )
}
```

### 兜底

没图、加载中或加载失败时露出兜底：显示首字：中日韩名取第一个字（「陈智源」→「陈」，扩展区汉字「𠮷田」→「𠮷」），拉丁字母名取前两个字母大写（「Tencent」→「TE」），多词名取前两个词的首字母（「Chen Zhiyuan」→「CZ」），size ≤ 20 的小头像放不下两个字母，只取第一个，标点、符号不算；名字里一个字母数字都没有（空名、纯符号）时自动露实心人像剪影，不显示「?」（头 + 肩贴底裁在头像的形状里，macOS 通讯录的占位头像）。客户也传名字，不传 person；person 只给还不知道是谁的占位（如未识别的来电），总是露剪影。colors 直接给底色与前景色，剪影用前景色。有地址但还没载到时先空 300 毫秒，再露首字；载不到也露首字。

```tsx
import { View } from 'nsh'
import { Avatar } from 'nacre-ui'

export function AvatarFallback() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Avatar name="林嘉怡" size={36} />
      <Avatar name="Tencent" size={36} fallbackTestID="avatar-latin" />
      <Avatar name="Berkshire Hathaway" size={28} fallbackTestID="avatar-latin-words" />
      <Avatar name="Tencent" size={20} fallbackTestID="avatar-latin-small" />
      <Avatar name="陈智源" size={36} colors={['secondary', 'foreground']} fallbackTestID="avatar-initial" />
      <Avatar name="" size={36} colors={['secondary', 'foreground']} fallbackTestID="avatar-empty" />
      <Avatar name="***" size={36} fallbackTestID="avatar-symbols" />
      <Avatar name="未知来电" person size={36} fallbackTestID="avatar-person" />
    </View>
  )
}
```

### 形状

列表、消息和身份栏用默认的 circle 正圆。展开查看大图可用 shape="rounded" 圆角方形，圆角随边长分档，最大 14 点，角标贴外框角。24 及以下的小头像（图标栏自己的头像）配 PresenceDot size="sm"：8 的点、1.5 的实色描边，锚点沿 45° 线往外推 2pt，不压首字。

```tsx
import { View } from 'nsh'
import { Avatar, PresenceDot } from 'nacre-ui'

export function AvatarShapes() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar testID="avatar-shape-circle" name="林嘉怡" size={36} badge={<PresenceDot testID="avatar-shape-circle-dot" variant="overlay" kind="online" accessibilityLabel="在线" />} />
      <Avatar testID="avatar-shape-rounded" name="陈智源" size={36} shape="rounded" badge={<PresenceDot testID="avatar-shape-rounded-dot" variant="overlay" kind="online" accessibilityLabel="在线" />} />
      <Avatar name="客户" size={36} shape="rounded" person colors={['secondary', 'foreground']} />
      <Avatar testID="avatar-shape-small" name="Wen Mo" size={24} self badge={<PresenceDot testID="avatar-shape-small-dot" variant="overlay" size="sm" kind="online" accessibilityLabel="在线" />} />
    </View>
  )
}
```

### 按人取色

colorSeed 传人的稳定 id（客户 member_id，坐席 `agent:<agent_id>`），经 toneIndex 取六号色板 letter-bg-N / letter-fg-N 中的一号：同一个人在会话列表、横幅、客户页、转接里同色，消息里的人名色 authorColor(seed) 是同一号。会话内两人撞色时，调用方算好顺延后的号传 colorIndex 覆盖。不传是中性灰。

```tsx
import { Text, View, token } from 'nsh'
import { Avatar, TEXT_SIZE, authorColor, toneIndex } from 'nacre-ui'

export function AvatarColors() {
  const people = [
    { seed: 'mid-101', name: '陈智源' },
    { seed: 'mid-102', name: '黄诗涵' },
    { seed: 'mid-103', name: 'Michael Wong' },
    { seed: 'agent:2001', name: '林嘉怡' },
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
        <Avatar testID="avatar-index-override" name="黄诗涵" colorSeed="mid-102" colorIndex={toneIndex('mid-102') + 1} size={36} />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>colorIndex 顺延一号</Text>
      </View>
    </View>
  )
}
```

### 自己的头像

self 用主色底（「我的」），和其他坐席的中性灰区分开。

```tsx
import { View } from 'nsh'
import { Avatar } from 'nacre-ui'

export function AvatarSelf() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="林嘉怡" size={36} />
      <Avatar name="陈智源" size={36} self />
    </View>
  )
}
```

### 叠状态

badge 放在右下角，topBadge 放在右上角：圆头像上角标的中心落在圆周 45° 处（一半压在圆里、一半在外，贴着圆边，不悬在外框角上），圆角方形上贴外框角。两个插槽可以同时显示，例如上方放 variant="overlay" 的 PresenceDot，下方放渠道或提醒。

```tsx
import { View } from 'nsh'
import { Avatar, Badge, PresenceDot } from 'nacre-ui'

export function AvatarWithPresence() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="林嘉怡" size={36} badge={<PresenceDot variant="overlay" kind="online" accessibilityLabel="在线" />} />
      <Avatar name="王思敏" size={36} badge={<PresenceDot variant="overlay" kind="offline" accessibilityLabel="离线" />} />
      <Avatar
        testID="avatar-two-badges"
        name="客户"
        size={40}
        topBadge={<PresenceDot testID="avatar-top-status" variant="overlay" kind="online" accessibilityLabel="在线" />}
        badge={<Badge testID="avatar-bottom-alert" variant="overlay" accessibilityLabel="有新消息" />}
      />
    </View>
  )
}
```

### 上传前裁剪 AvatarCropper

选好图先进裁剪框：280 见方的区域里图按短边铺满，拖动调位置、滑条放大（1–4 倍，绕中心缩放），圆形遮罩外压暗；右边 64 / 32 两个预览实际显示大小，图拖不出遮罩。确认回调给原图像素里的正方形，交给 renderCrop(src, crop, 600) 出 PNG 再上传；平台画不了离屏画布（无头测试）时 renderCrop reject，调用方退回原图。焦点在图上时方向键每次挪 1，按住 Shift 挪 10。上传中给 loading：确认按钮转圈、图不再跟着动，取消和 Esc 照常能用，都走 onCancel，由调用方停下上传。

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
      <Avatar name="林嘉怡" src={result() ?? undefined} size={40} self />
      <Button size="md" testID="avatar-crop-open" onPress={() => src.set(PHOTO)}>
        更换头像
      </Button>
      <Text testID="avatar-crop-state" class={`shrink min-w-0 ${TEXT_SIZE.small} text-muted-foreground`}>
        {fellBack() ? '画不了离屏画布，用原图' : result() ? '已出图 600×600 PNG' : '选好图先裁再上传'}
      </Text>
      <AvatarCropper
        testID="avatar-crop"
        src={src()}
        title="裁剪头像"
        confirmLabel="使用"
        cancelLabel="取消"
        zoomLabel="缩放"
        areaLabel="拖动调整位置"
        hint={joinText(['PNG/JPG', '≤ 2MB', '推荐 600×600'])}
        loading={uploading()}
        onCancel={cancel}
        onConfirm={confirm}
      />
    </View>
  )
}
```

### 裁剪框：上传中、图片打不开

读不出图时裁剪区写一句「换一张试试」；这时确认仍可按，把整张图交出去，由服务端判断收不收。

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
      <Button testID="avatar-crop-uploading-open" onPress={() => shown.set('uploading')}>上传中</Button>
      <Button testID="avatar-crop-broken-open" onPress={() => shown.set('broken')}>图片打不开</Button>
      <AvatarCropper
        testID="avatar-crop-state-demo"
        src={shown() === 'uploading' ? PHOTO : shown() === 'broken' ? 'data:image/png;base64,AAAA' : null}
        title="裁剪头像"
        confirmLabel="使用"
        cancelLabel="取消"
        zoomLabel="缩放"
        areaLabel="拖动调整位置"
        loading={shown() === 'uploading'}
        onCancel={close}
        onConfirm={close}
      />
    </View>
  )
}
```

### 可点头像

给 onPress 后可以用头像打开客户详情。悬停、按下在脸上盖一层，触屏只有按下，都不缩放，Tab 可聚焦、画焦点环；accessibilityLabel 是读屏名，也是桌面的悬停提示。它打开的浮层或面板开着时给 pressed，脸上一直盖着一层；面板能收起时再给 expanded。现在点不了给 disabled。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, TEXT_SIZE } from 'nacre-ui'

export function AvatarPressable() {
  const open = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Avatar
        testID="avatar-pressable"
        name="陈智源"
        size={36}
        colors={['secondary', 'foreground']}
        accessibilityLabel="查看客户信息"
        pressed={open()}
        expanded={open()}
        onPress={() => open.update((v) => !v)}
      />
      <Text testID="avatar-pressable-state" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {open() ? '客户栏已打开' : '点头像打开客户栏'}
      </Text>
    </View>
  )
}
```

### 和名字一起亮

头像旁的名字也能打开同一处时，两边共用一个悬停态，用 hovered 传给头像：指针停在名字上，头像也盖上一层。给了 hovered 就不再跟头像自身的悬停。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, InlineAction, TEXT_SIZE } from 'nacre-ui'

export function AvatarSharedHover() {
  const hovered = signal(false)
  const opened = signal(false)
  const name = '黄诗涵'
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
          accessibilityLabel="查看客户详情：黄诗涵"
          onPress={open}
        />
        <InlineAction tone="neutral" testID="avatar-shared-name" onPress={open}><Text class={`${TEXT_SIZE.body} font-medium`}>{name}</Text></InlineAction>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{opened() ? '已打开客户详情' : '头像和名字打开同一处'}</Text>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 停在可点的头像上；裁剪框里停在图上 |
| Space / Return | 按下可点的头像 |
| ← → ↑ ↓ | 裁剪时挪动图片，每次 1；按住 Shift 每次 10 |

## 无障碍

- 头像本身不是读屏节点：名字要在旁边以文字出现。
- 叠的 PresenceDot 读它的 accessibilityLabel（「在线」）。
- 可点头像（给了 onPress）是按钮：读 accessibilityLabel（不给读 name），Tab 可达，Enter / 空格触发；给了 expanded 读展开 / 收起。

## 该用 / 不该用

**该用**

- 业务头像用默认的圆，不传 shape
- 按人取色传 colorSeed（客户 member_id、坐席 agent:<id>），不自己给 colors
- 自己用 self 区分
- 客户和坐席一样传名字露首字，空名、纯符号名自己会露人形
- 状态用 badge 叠 PresenceDot
- 可点头像用 onPress，不在外面自己包 role="button"

**不该用**

- 放 logo 或图标
- 只放头像不写名字
- 可点头像按下时缩放

## API

### Avatar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `name` * | `string` | — | 没有图片时的首字取自它：中日韩名取第一个字，拉丁字母名取前两个字母（多词取前两个词的首字母，大写），size ≤ 20 只取一个 |
| `src` | `string` | — | 图片地址。不给、没加载出来时露首字或人像剪影 |
| `placeholder` | `ImageAsset` | — | 默认头像图：没给 `src`、没加载出来时露它，代替首字和人形。图自己带底色，按头像形状裁，不描边 |
| `size` | `number` | — | 边长；桌面默认 28，手机 40 |
| `shape` | `'circle' \| 'rounded'` | — | 默认 circle 正圆，用于列表和身份栏。展开查看大图可用 rounded 圆角方形，圆角随边长分档，最大 14 点。 两种形状的角标都对位：圆上落在圆周 45° 处，圆角方形贴外框角 |
| `self` | `boolean` | — | 当前坐席自己的头像：主色底（「我的」，ADR 0016 允许的品牌位置），和其他坐席的中性灰区分开 |
| `badge` | `JSX.Element` | — | 右下角的角标（在线点、渠道）：圆头像上中心落在圆周右下 45° 处，圆角方形贴右下角 |
| `topBadge` | `JSX.Element` | — | 右上角的角标，可与右下角 badge 同时显示（在线状态和来源渠道）：圆头像上中心落在圆周右上 45° 处，圆角方形贴右上角 |
| `colorSeed` | `string` | — | 按人取色的种子：人的稳定 id（客户 member_id，坐席 `agent:<agent_id>`），经 toneIndex 取 letter-bg-N / letter-fg-N， 同一个人各处同色，和消息里的人名色（authorColor）同一个号。不给或空串时是中性 avatar 色（self 是主色底） |
| `colorIndex` | `number` | — | 直接指定第几号色（覆盖 colorSeed 取到的号）：会话内两人撞色时顺延用，顺延由调用方算 |
| `colors` | `readonly [ColorToken, ColorToken]` | — | 直接给底色与前景色（优先于 colorSeed / colorIndex），一般不用 |
| `tone` | `readonly [ColorToken, ColorToken]` | — | 旧名，改用 `colors`：别的组件里 tone 都是语义色。 |
| `person` | `boolean` | — | 没有图片时总是露出实心人像剪影（还不知道是谁的占位，如未识别的来电）。不给时露首字，名字里一个字母数字都没有（空名、纯符号） 才自动退成剪影，不露「?」。剪影是头 + 肩、贴底裁在头像的形状里（macOS 通讯录的占位头像），用前景色画 |
| `onPress` | `() => void` | — | 给了就是可点头像：整个头像是按钮，悬停、按下在脸上盖一层，照片盖中间灰，首字盖 hover-tint / selected-tint， 自己的主色底换深一档；触屏只有按下，都不缩放（ADR 0020）。键盘可聚焦、画焦点环，Enter / 空格触发 |
| `accessibilityLabel` | `string` | — | 可点头像的读屏名，也是桌面端的悬停提示（「查看客户详情：黄诗涵」）。不给时读 name，不出提示。 |
| `label` | `string` | — | 旧名，改用 `accessibilityLabel`；两个都给时以 accessibilityLabel 为准。 |
| `hovered` | `boolean` | — | 由外部控制悬停的样子：头像和旁边的名字打开同一处、共用一个悬停态时给，名字被悬停时头像一起变。给了就不再跟头像自身的悬停 |
| `ring` | `boolean` | — | 旧写法，现在没有效果：悬停只在脸上盖一层，不再在头像外画环（和键盘焦点环分不开）。 已弃用，去掉即可 |
| `ringed` | `boolean` | — | 旧名，改用 `hovered`。 |
| `expanded` | `boolean` | — | 可点头像打开的是可收起的面板时给：读屏读展开 / 收起 |
| `pressed` | `boolean` | — | 可点头像的打开态：它打开的浮层、面板开着时，脸上一直盖着一层 |
| `disabled` | `boolean` | — | 可点头像现在点不了：整个头像压到 40%，不响应按下、不进 Tab 顺序，读屏读 disabled。原因写在旁边 |
| `class` | `string` | — | 根节点的布局类（外边距、self），不改颜色和尺寸 |
| `testID` | `string` | — | 测试用的标识 |
| `onImageError` | `(src: string) => void` | — | 图片加载失败时调用，参数是失败的地址：调用方可据此换一张备用图（如配置的头像失效时换回默认头像） |
| `fallbackTestID` | `string` | — | 兜底图（人形或首字）自己的 testID；人形时里面的剪影另有 `<fallbackTestID>-person`，测试据此区分首字与人形 |

\* 必填

### AvatarCropper

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `src` * | `string \| null` | — | 要裁的图（`URL.createObjectURL(file)` 或网址）；null 时对话框关着 |
| `title` * | `string` | — | 对话框标题。这里的文案都由调用方给，库不碰 i18n |
| `confirmLabel` * | `string` | — | 确认按钮的字（「使用」） |
| `cancelLabel` * | `string` | — | 取消按钮的字 |
| `zoomLabel` * | `string` | — | 缩放滑条的读屏名（「缩放」） |
| `areaLabel` * | `string` | — | 裁剪区的读屏名（「拖动调整位置」） |
| `hint` | `string` | — | 标题下的一行说明（格式、大小） |
| `loading` | `boolean` | — | 确认后调用方在上传：确认钮转圈，图不再跟着动。取消、Esc、点外面照常能用，都走 onCancel，由调用方中断上传 |
| `busy` | `boolean` | — | 已弃用，用 loading |
| `onCancel` * | `() => void` | — | 要关掉（取消、Esc、点外面）。上传中也会来：中断上传，再把 src 设成 null |
| `onConfirm` * | `(crop: CropRect) => void` | — | 按了确认：给原图像素里的正方形，交给 `renderCrop` 出图 |
| `testID` | `string` | — | 测试用的标识，挂在对话框上；里面是 `${testID}-area`、`-zoom`、`-confirm`、`-cancel`、`-broken` |

\* 必填

## 相关

- 在线状态（presence）
- 列表 List（list）
