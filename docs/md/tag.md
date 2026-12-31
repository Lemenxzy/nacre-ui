# 标签 Tag

> 状态与标记的小标签，按说的是什么选：status 是状态（浅底、圆点、同色字，整圆），level 是等级与警示（浅底、同色字，圆角 6），category 是分类（灰底，圆角 6）。outline / dashed 是标签行里的小操作；可点、可选、可删。人与分组用圆胶囊 Pill。

状态：stable，组件：Tag、ToneDot

## 引入

```tsx
import { Tag, ToneDot } from 'nacre-ui'
```

## 用法

```tsx
import { View } from 'nsh'
import { Tag } from 'nacre-ui'

export function TagUsage() {
  return (
    <View class="flex-row items-center gap-2">
      <Tag variant="status" tone="success" label="已解决" />
      <Tag variant="level" tone="warning" label="重大" />
      <Tag variant="category" label="入金" />
    </View>
  )
}
```

## 示例

### 外观

status 浅底、圆点和同色字一起用，列表与详情里同一个状态长得一样；level 状态色浅底 + 同色字，不带点；category 灰底正文色字，不分色调；soft 和 level 一个样子，给不是等级、又要整块着色的；text 只有状态色字、无底，写在一句话里的警示。只读的灰底是半透明的，压在悬停、打开着的行和卡片上都看得出；能点的是实色，悬停、按下才能一档比一档深；outline 是「+N / 收起」，也用在灰底、选中底上要一圈框的静态标记；dashed 是「+ 添加标签」，或表示「没有」（知识库文章缺的语种）；surface 放在聊天气泡这类有色面上（soft 的灰底只比气泡深一点，outline 描边太淡），页面底色块 + 正文色字，不分色调。sm 高 20（默认）用在行内，md 高 22 用在表格与详情。

手机：手机上只读标签 sm 20 / md 24、圆角 5；可点、可删的标签默认高 32，跟随控件圆角，点击区补到 44。各种外观的用法同桌面。

```tsx
import { Text, View } from 'nsh'
import { Tag, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, chatTextClass } from 'nacre-ui/chat'

export function TagVariants() {
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="status" tone="warning" label="处理中" />
        <Tag variant="level" tone="destructive" label="重大" />
        <Tag variant="category" label="入金" />
        <Tag variant="soft" tone="destructive" label="已超时" />
        <Tag variant="outline" label="+3" />
        <Tag variant="dashed" icon="plus" label="添加标签" />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="status" tone="warning" size="md" label="处理中" />
        <Tag testID="demo-status-neutral" variant="status" size="md" label="未设置" />
        <Tag testID="demo-status" variant="status" tone="warning" size="md" label="待授权" />
        <Tag testID="demo-level" variant="level" tone="destructive" size="md" label="重大" />
        <Tag testID="demo-category" variant="category" size="md" label="入金" />
        <Tag variant="soft" tone="destructive" size="md" label="已超时" />
      </View>
      <View class="flex-row flex-wrap items-start gap-3">
        <ChatBubble side="incoming" first last variant="attachment" time="10:42">
          <View class="w-50 gap-2">
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>服务很及时</Text>
            <View class="flex-row flex-wrap gap-1.5">
              <Tag testID="demo-surface-a" variant="surface" label="回复快" />
              <Tag variant="surface" label="态度好" />
            </View>
          </View>
        </ChatBubble>
        <ChatBubble side="outgoing" first last variant="attachment" time="10:43">
          <View class="w-50 gap-2">
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>已为您处理</Text>
            <View class="flex-row flex-wrap gap-1.5">
              <Tag variant="surface" label="已解决" />
            </View>
          </View>
        </ChatBubble>
      </View>
    </View>
  )
}
```

### 色调

neutral / success / warning / destructive / info / brand 六种色调，quiet 是「默认值」（常规客诉这类），灰底。icon 放在文字前。

```tsx
import { View } from 'nsh'
import { Tag } from 'nacre-ui'

export function TagTones() {
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="status" tone="neutral" label="未分配" />
        <Tag variant="status" tone="success" label="已完成" />
        <Tag variant="status" tone="warning" label="处理中" />
        <Tag variant="status" tone="destructive" label="已超时" />
        <Tag variant="status" tone="info" label="已转接" />
        <Tag variant="status" tone="brand" label="AI" />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="level" tone="quiet" label="常规" />
        <Tag variant="level" tone="warning" label="重大" />
        <Tag variant="level" tone="destructive" label="严重" />
        <Tag variant="level" tone="info" label="咨询" />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="soft" tone="success" label="配置正常" />
        <Tag variant="soft" tone="warning" icon="warning-filled" label="缺少回调地址" />
        <Tag variant="soft" tone="info" label="系统通知" />
        <Tag variant="soft" tone="brand" label="AI 建议" />
      </View>
    </View>
  )
}
```

### 可点与展开

给 onPress 就可点（质检标签定位到条目）。text 外观自动换成 soft，光有字看不出能点；有颜色的悬停加一圈同色细边、按下加深，灰的底深一档。「+N / 收起」这类控制展开的标签传 expanded。

手机：给 onPress 就可点（质检标签定位到条目），按下加深一档；「+N / 收起」这类控制展开的标签传 expanded。

```tsx
import { Text, View, signal } from 'nsh'
import { Tag, TEXT_SIZE } from 'nacre-ui'

export function TagPressable() {
  const located = signal(0)
  const more = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Tag variant="level" testID="tag-press" tone="destructive" label="AI 差错，未致歉" onPress={() => located.update((n) => n + 1)} />
      <Tag variant="soft" tone="warning" label="实时命中 2" onPress={() => located.update((n) => n + 1)} />
      <Tag testID="tag-more" variant="outline" label={more() ? '收起' : '+3'} expanded={more()} onPress={() => more.update((v) => !v)} />
      <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`已定位 ${located()} 次`}</Text>
    </View>
  )
}
```

### 可选、可删、添加

备注标签：selected 选中换底并在行尾打勾，未选中的给 onRemove 放删除钮，勾与删除钮共用一个槽，切换时宽度不变；末尾用 dashed 标签添加。删掉一个后用 removeRef 把焦点交给相邻标签的删除钮，都删完了用 viewRef 交给「添加标签」，键盘可以连删。会折行的一排，行间距给 8，上下两行不会点错。

```tsx
import { View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Tag, TEXT_SIZE, SeparatedText } from 'nacre-ui'

export function TagSelectable() {
  const words = signal(['需回电', '已转二线', '资料待补', 'VIP', '投诉倾向'])
  const picked = signal(['需回电'])
  const toggle = (word: string) => picked.update((list) => (list.includes(word) ? list.filter((w) => w !== word) : [...list, word]))
  const removeButtons = new Map<string, ViewRef>()
  let addTag: ViewRef | undefined
  /** 删掉后焦点交给后面（没有就前面）最近一个可删标签的删除钮，都没有给「添加标签」，键盘连删不丢焦点 */
  const remove = (word: string) => {
    const index = words().indexOf(word)
    const rest = words().filter((w) => w !== word)
    const removable = (w: string) => !picked().includes(w)
    const next = rest.slice(index).find(removable) ?? rest.slice(0, index).reverse().find(removable)
    removeButtons.delete(word)
    words.set(rest)
    const target = (next !== undefined && removeButtons.get(next)) || addTag
    target?.focus()
  }
  const add = () => {
    const word = '新标签'
    words.update((list) => (list.includes(word) ? list : [...list, word]))
  }
  return (
    <View class="w-90 max-w-full gap-2">
      <View class="flex-row flex-wrap items-center gap-x-1 gap-y-2">
        <Each of={words()} key={(word) => word}>
          {(word) => (
            <Tag
              testID={`tag-pick-${word()}`}
              label={word()}
              selected={picked().includes(word())}
              onPress={() => toggle(word())}
              onRemove={picked().includes(word()) ? undefined : () => remove(word())}
              removeRef={(node) => removeButtons.set(word(), node)}
            />
          )}
        </Each>
        <Tag testID="tag-add" variant="dashed" icon="plus" label="添加标签" onPress={add} viewRef={(node) => { addTag = node }} />
      </View>
      <SeparatedText class={`${TEXT_SIZE.caption} text-muted-foreground`} parts={[`已选：${picked().join('、') || '无'}`, `共 ${words().length} 个`]} />
    </View>
  )
}
```

### 只要圆点

ToneDot 是单独一个 6 的圆点，用在自己排的行里，旁边一定要有文字。选择框的选项带 tone 时会自己画，不用再放。

```tsx
import { Text, View } from 'nsh'
import { TEXT_SIZE, ToneDot } from 'nacre-ui'

export function TagToneDots() {
  const rows = () => [
    { tone: 'success' as const, label: '在线', count: 8 },
    { tone: 'warning' as const, label: '小休', count: 2 },
    { tone: 'neutral' as const, label: '离线', count: 5 },
  ]
  return (
    <View class="flex-row items-center gap-4">
      <Each of={rows()} key={(row) => row.tone}>
        {(row) => (
          <View class="flex-row items-center gap-1.5">
            <ToneDot tone={row().tone} />
            <Text class={`${TEXT_SIZE.small} text-foreground`}>{row().label}</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{String(row().count)}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦到可点的标签；可删的标签，删除钮单独一站 |
| Space / Return | 按下（切换选中、展开）；在删除钮上删掉标签，焦点交给相邻标签的删除钮（removeRef）。要等接口才删的，标签没了那一刻交给 returnFocus；先弹确认框的，写在 confirmDialog 的 returnFocus 上 |

## 无障碍

- status 不传 tone 是中性灰。不是坐席在线标识。
- 只有可点的标签是 button，读屏名是 label；静态标签只是文字。
- 可选 / 可删的标签整枚不是按钮：文字那段是按钮，删除钮是旁边并排的另一个按钮，读屏名默认是「移除」加标签上的字（removeLabel 可改）。
- selected 报选中态，expanded 报展开态；选中时打勾，不只靠颜色区分。

## 该用 / 不该用

**该用**

- 状态用 status，等级与警示用 level，分类用 category
- 可选标签选中时打勾
- 同一列的状态用同一种长相和尺寸

**不该用**

- 用颜色作为唯一区分
- 用 Tag 表示人、技能、分组（用 Pill）
- 用 Tag 做普通按钮

## API

### Tag

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — | 标签上的字：短词、计数。空字符串时整个不画 |
| `tone` | `TagTone` | `'neutral'` | 状态色。`quiet` 是「默认值」（常规客诉这类），弱化的正文，不占底色 |
| `variant` | `TagVariant` | `'text'` | 外观，各自的用处见 `TagVariant` |
| `size` | `'sm' \| 'md'` | `'sm'` | sm 20 高，用在行内；md 22 高，用在表格与详情里的状态。手机上 20 / 24，能点、能删的一律 32 |
| `icon` | `IconName` | — | 文字前的小图标（12），中性色：图标本身就是信息时才用，不和状态色叠 |
| `truncate` | `boolean` | `false` | 放不下时省略，悬停看全文；不给就保持原宽 |
| `tooltip` | `string` | — | 悬停提示；省略了的标签默认提示全文 |
| `onPress` | `() => void` | — | 点了做什么（质检标签定位到条目）。给了才是按钮，才有悬停和按下 |
| `selected` | `boolean` | — | 可选的标签（备注标签）是不是选中：选中换深一档的底、正文色字，行尾 16 宽的槽里放勾，字重不变。 和 `onRemove` 共用这个槽，未选中可删、选中打勾时宽度不变 |
| `expanded` | `boolean` | — | 控制展开的标签（「+N / 收起」）报给读屏的展开态 |
| `onRemove` | `() => void` | — | 删掉这个标签。给了就在行尾放 16 的删除钮 |
| `removeLabel` | `string` | `「移除」加标签上的字` | 删除钮的读屏名与提示 |
| `removeRef` | `(node: ViewRef) => void` | — | 删除钮的节点：删掉一个后把焦点交给相邻标签的删除钮（或输入框），键盘连删不丢焦点 |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | 删除钮收走那一刻键盘焦点还在它上面，就交给这个。要等接口的，标签过一会儿才没，用它；先弹确认框、删完框才关的，写在 `confirmDialog` 的 `returnFocus` 上。鼠标按的不动焦点 |
| `viewRef` | `(node: ViewRef) => void` | — | 标签本体的节点（可按的标签才接得住焦点）：一组删完了，把焦点交给「添加」那一枚；当 `Popover` 的触发器时交给它的 `ref` |
| `testID` | `string` | — | 标签本体的标识；删除钮是 `${testID}-remove` |
| `class` | `string` | — | 只放布局：外边距、伸缩 |
| `medium` | `boolean` | — | 已弃用，字重一律 500，不用再给 |

\* 必填

### ToneDot

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `tone` * | `TagTone` | — | 状态色 |
| `testID` | `string` | — | 圆点的标识 |
| `class` | `string` | — | 只放布局：外边距 |

\* 必填

## 相关

- 在线状态（presence）
- 徽标 Badge（badge）
- 按钮 Button（button）
