# 展开收起 Disclosure

> 分组标题用 Disclosure，内容直接写在里面（children）。组件管开合、缩进和标题下的间距。内容要另接在下面时用 DisclosureContent。整行可点的记录用 DisclosureRow。

状态：stable，组件：Disclosure、DisclosureContent、DisclosureRow

## 引入

```tsx
import { Disclosure, DisclosureContent, DisclosureRow } from 'nacre-ui'
```

## 用法

用 expanded 记住开合状态，按标题时在 onPress 里切换。内容第一次展开才挂载，收起后留着。下面的行跟着让位，中途再按就从当前高度往回走。

```tsx
import { signal } from 'nsh'
import { Disclosure, TEXT_SIZE, SeparatedText } from 'nacre-ui'

export function DisclosureUsage() {
  const open = signal(true)
  return (
    <Disclosure class="w-80 max-w-full" title="质检结果" expanded={open()} onPress={() => open.update((v) => !v)}>
      <SeparatedText parts={['服务态度 5 分', '问题已解决', '无违规用语']} class={`${TEXT_SIZE.small} text-muted-foreground`} />
    </Disclosure>
  )
}
```

## 示例

### 多个分组

每组各自开合；默认展开最常用的一组，条数用 count（不写进标题：窄了标题先截断，条数仍完整，读屏名也带上）；禁用组不可点。

```tsx
import { Text, View, signal } from 'nsh'
import { Disclosure, TEXT_SIZE } from 'nacre-ui'

export function DisclosureGroups() {
  const result = signal(true)
  const hits = signal(false)
  return (
    <View class="w-80 max-w-full gap-1">
      <Disclosure title="整体结果" expanded={result()} onPress={() => result.update((v) => !v)}>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>本次会话满意度 4.8，首次响应 12 秒</Text>
      </Disclosure>
      <Disclosure title="实时命中" count={3} expanded={hits()} onPress={() => hits.update((v) => !v)}>
        <View class="gap-1">
          {['开户', '出金', '投诉'].map((word) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`命中关键词：${word}`}</Text>)}
        </View>
      </Disclosure>
      <Disclosure title="禁用的分组" expanded={false} disabled onPress={() => {}} />
    </View>
  )
}
```

### 次要说明行

variant="subtle" + chevron="end"：前置图标、常规字重的次要色标题、行尾箭头，放在正文旁边（推理、工具、引用）。工具的状态图标放 trailing，在箭头左边。同一处的几块用同一种外观。

```tsx
import { Text, View, signal } from 'nsh'
import { Disclosure, Icon, TEXT_SIZE, SeparatedText } from 'nacre-ui'

export function DisclosureSubtle() {
  const reasoning = signal(false)
  const tool = signal(false)
  const sources = signal(false)
  return (
    <View class="w-80 max-w-full gap-1">
      <Disclosure
        testID="subtle-reasoning"
        variant="subtle"
        chevron="end"
        leading={<Icon name="sparkles" size={14} color="muted-foreground" />}
        title="思考 4 秒"
        expanded={reasoning()}
        onPress={() => reasoning.update((v) => !v)}
      >
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>先查客户的开户进度，再看资料是否齐全。</Text>
      </Disclosure>
      <Disclosure
        testID="subtle-tool"
        variant="subtle"
        chevron="end"
        leading={<Icon name="wrench" size={14} color="muted-foreground" />}
        title="query_account_status"
        trailing={<Icon name="check" size={14} color="muted-foreground" />}
        expanded={tool()}
        onPress={() => tool.update((v) => !v)}
      >
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>开户申请已通过</Text>
      </Disclosure>
      <Disclosure
        testID="subtle-sources"
        variant="subtle"
        chevron="end"
        leading={<Icon name="file" size={14} color="muted-foreground" />}
        title="引用 3 条资料"
        expanded={sources()}
        onPress={() => sources.update((v) => !v)}
      >
        <SeparatedText parts={['开户申请', '审核记录', '客户资料']} class={`${TEXT_SIZE.small} text-muted-foreground`} />
      </Disclosure>
    </View>
  )
}
```

### 内容接在标题下面

分区标题用 variant="section"，chevron="end" 把箭头放行尾。条数用 count，行尾说明放 trailing。DisclosureContent 的 open 和标题的 expanded 用同一个值。variant、chevron 跟标题一致，leading 传图标宽度 iconSize(14)。收起时这块高是 0，仍在布局里。间距写在它的 pt-* 上，外层用 gap-* 会多留一份空白。

```tsx
import { Text, View, signal } from 'nsh'
import { Disclosure, DisclosureContent, Icon, TEXT_SIZE, iconSize, SeparatedText } from 'nacre-ui'

export function DisclosureSection() {
  const open = signal(true)
  return (
    <View class="w-80 max-w-full">
      <Disclosure
        testID="section-remark"
        variant="section"
        chevron="end"
        leading={<Icon name="sparkles" size={14} color="muted-foreground" />}
        title="服务小记"
        count={3}
        trailing={<SeparatedText parts={['林嘉怡', '11-24 14:05']} class={`shrink min-w-0 truncate ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`} />}
        expanded={open()}
        onPress={() => open.update((v) => !v)}
      />
      <DisclosureContent open={open()} variant="section" chevron="end" leading={iconSize(14)} class="pt-1">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>客户已补交地址证明，待审核后回电。</Text>
      </DisclosureContent>
    </View>
  )
}
```

### 分组头与独立操作

variant="group" + size="sm"：列表的分组头（size 给定高与左右内边距，不用自己写高度），条数用 count（写成分隔圆点加 N，读屏名带上）；「清空」这类操作放 actions，渲染在展开按钮之外，点它不切换展开。

```tsx
import { View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Disclosure } from 'nacre-ui'

export function DisclosureActions() {
  const active = signal(true)
  const ended = signal(true)
  const endedCount = signal(12)
  // 「清空」按完自己收走，键盘焦点交给这一组的标题
  let header: ViewRef | undefined
  return (
    <View class="w-80 max-w-full">
      <Disclosure
        testID="group-active"
        variant="group"
        size="sm"
        title="进行中"
        count={5}
        expanded={active()}
        onPress={() => active.update((v) => !v)}
      />
      <Disclosure
        testID="group-ended"
        viewRef={(node) => { header = node }}
        variant="group"
        size="sm"
        title="已结束"
        count={endedCount()}
        actions={
          <If when={endedCount() > 0}>
            <Button testID="group-ended-clear" variant="subtle" size="sm" returnFocus={() => header} onPress={() => endedCount.set(0)}>
              清空
            </Button>
          </If>
        }
        expanded={ended()}
        onPress={() => ended.update((v) => !v)}
      />
    </View>
  )
}
```

### 尺寸档

size 给定桌面标题行的高与左右内边距：高度取同名控件高度 token（默认 xs 24 / sm 28 / md 32 / lg 36），lg 内边距 12，其余 8，随主题密度变；同一列表里的分组头用同一档。手机不受影响。

手机：手机不按 size 定高：标题行高度随文字，点击区由 hitSlop 补到 44。

```tsx
import { View, signal } from 'nsh'
import { Disclosure } from 'nacre-ui'

export function DisclosureSizes() {
  const open = signal<string | null>('md')
  return (
    <View class="w-80 max-w-full">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <Disclosure
          testID={`size-${size}`}
          variant="group"
          size={size}
          title={'分组' + ' ' + size}
          count={size.length}
          expanded={open() === size}
          onPress={() => open.set(open() === size ? null : size)}
        />
      ))}
    </View>
  )
}
```

### 记录行

DisclosureRow 放在卡片里当通话记录的头：时间、标签、状态、摘要由调用方排，行尾放 Chevron，详情用 Collapse 开合，一次只展开一条。行贴着卡片边时圆角写卡片圆角减去边宽（14 的卡写 rounded-[13px]），角上才同心。展开的内容还在取时给 loading。

```tsx
import { Text, View, signal } from 'nsh'
import { Chevron, Collapse, DisclosureRow, Tag, TEXT_SIZE, SeparatedText, joinText } from 'nacre-ui'

const calls = () => [
  { id: 'c1', time: '今天 14:05', direction: '呼入', status: '已接通', summary: ['3 分 12 秒', '林嘉怡', '开户 / 资料补充'] },
  { id: 'c2', time: '昨天 09:40', direction: '呼出', status: '未接通', summary: ['回访', '陈智源', '出金未到账'] },
]

export function DisclosureRows() {
  const open = signal<string | null>(null)
  return (
    <View class="w-80 max-w-full gap-1.5">
      {calls().map((call) => (
        <View class="rounded-xl bg-card border border-border">
          <DisclosureRow
            testID={`call-row-${call.id}`}
            class="rounded-[13px]"
            accessibilityLabel={joinText([call.time, call.direction, call.status])}
            expanded={open() === call.id}
            onPress={() => open.set(open() === call.id ? null : call.id)}
          >
            <View class="flex-row items-center gap-1.5">
              <Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{call.time}</Text>
              <Tag label={call.direction} />
              <View class="flex-1" />
              <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.caption} text-muted-foreground`}>{call.status}</Text>
              <Chevron expanded={open() === call.id} />
            </View>
            <SeparatedText class={`truncate ${TEXT_SIZE.caption} text-muted-foreground`} parts={call.summary} />
          </DisclosureRow>
          <Collapse open={open() === call.id}>
            <View class="px-2.5 pt-1 pb-2">
              <Text class={`${TEXT_SIZE.small} text-text-secondary`}>小记：客户已补交地址证明，待审核后回电。</Text>
            </View>
          </Collapse>
        </View>
      ))}
    </View>
  )
}
```

### 长标题

标题单行截断，悬停看全文；放在窄栏里也不折行、不撑高。

手机：标题单行截断，展开后看全文；窄屏也不折行、不撑高。

```tsx
import { Text, signal } from 'nsh'
import { Disclosure, TEXT_SIZE, joinText } from 'nacre-ui'

export function DisclosureLongTitle() {
  const open = signal(false)
  return (
    <Disclosure class="w-50 max-w-full" title={joinText(['港股开户', '未解决', '近 30 天', '二线支持'])} expanded={open()} onPress={() => open.update((v) => !v)}>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>共 12 条会话</Text>
    </Disclosure>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦标题或记录行；有 actions 时下一个 Tab 停在操作上 |
| Space / Return | 切换展开收起 |

## 无障碍

- role 是 button，展开态读作 expanded / collapsed。收起后读屏和 Tab 都跳过里面的控件。
- Disclosure 的读屏名默认是标题；DisclosureRow 不给 accessibilityLabel 时读行内文字，行里内容多时给一个简短的读屏名。
- 禁用项不进 Tab 序列，40% 透明。
- leading、suffix、trailing 在展开按钮里，读屏只念读屏名（count 会自动带进读屏名，自己写在 suffix / trailing 的条数不会）；里面有要单独读的状态（工具失败），把它写进 accessibilityLabel。
- actions 在按钮之外，各自是独立的 Tab 停靠点与读屏元素；不要把可点的控件放进 leading / suffix / trailing。
- actions 里的「清空」按完自己收走时，焦点交给标题：用 viewRef 拿到标题的节点，传给那颗按钮的 returnFocus。

## 该用 / 不该用

**该用**

- 默认展开最常用的一组
- 优先把内容写进 Disclosure，分开写时把 expanded 同时传给 DisclosureContent 的 open
- 记录行一次只展开一条
- 同一处的几块折叠标题用同一个 variant、size 和箭头位置
- 分组标题上的操作（清空、新建）放 actions

**不该用**

- 把唯一的内容收起来
- 用外层 gap-* 隔开标题和 DisclosureContent，或用 If 提前卸掉正在合上的内容
- 用 Disclosure 做导航（用侧栏或 Tab）
- 在 DisclosureRow 里放按钮（展开后的详情里放）
- 把按钮、分段控件塞进 suffix / trailing（会嵌在展开按钮里）

## API

### Disclosure

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` * | `string` | — | 分组标题，单行截断；截断了才悬停看全文 |
| `expanded` * | `boolean` | — | 现在是不是展开着；由调用方存 |
| `children` | `JSX.Element` | — | 展开后的内容。给了它，开合、缩进和标题下的间距都由组件管：从标题下面撑开，下面的内容跟着让位，收起时原路合上；第一次展开才挂载，收起后留着。 不给时组件只画标题这一行，内容由调用方接在下面，用 `DisclosureContent` 的 `open` 开合、对齐 |
| `onPress` * | `() => void` | — | 按下标题时调用，在这里切换 `expanded` |
| `disabled` | `boolean` | — | 不能展开：淡到 40%，按下没有反应，不进 Tab 顺序；原因写在旁边 |
| `variant` | `DisclosureVariant` | `'default'` | 外观，默认 `default` |
| `size` | `DisclosureSize` | — | 桌面标题行的定高与左右内边距，高度取同名控件高度 token（默认 xs 24 / sm 28 / md 32 / lg 36），lg 内边距 12，其余 8。 不给时行高随内容、内边距由 `class` 定；手机不受影响（点击区另按 hitSlop 补足） |
| `chevron` | `'start' \| 'end'` | — | 箭头在行首（访达的展开三角，默认）还是行尾（附加说明行、面板分区头） |
| `leading` | `JSX.Element` | — | 标题前的图标或任意节点（图标 14，`muted-foreground`） |
| `count` | `number` | — | 标题后的条数（等宽数字、说明色，读屏名带上它）：`group` 前面画一个分隔圆点，与标题同字同色， 其余变体只写数字（12pt）。数变了，新数字从变化的方向滑入，和 Badge 一样，手机上直接换。不给不显示；要藏掉 0 由调用方传 undefined。testID 是 `<testID>-count` |
| `suffix` | `JSX.Element` | — | 紧跟标题的其他小字（徽标、状态）；条数用 `count` |
| `trailing` | `JSX.Element` | — | 行尾右对齐的附加：状态图标、元信息文字；窄时先收缩它，在行尾箭头左边 |
| `actions` | `JSX.Element` | — | 与标题同一行、在展开按钮之外的独立操作（清空、新建）：点它不切换展开 |
| `accessibilityLabel` | `string` | — | 读屏名；不给时读标题 |
| `tooltip` | `string` | — | 悬停展开按钮时的提示（如「收起」/「展开」）；标题文字截断时仍悬停看全文 |
| `viewRef` | `(node: ViewRef) => void` | — | 拿到标题这颗按钮的节点。`actions` 里的「清空」按完自己收走时，键盘焦点交给它：`returnFocus={() => header}` |
| `testID` | `string` | — | 测试用的标识 |
| `class` | `string` | — | 根节点的布局类（外边距、宽度） |

\* 必填

### DisclosureContent

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 开着没有，和标题的 `expanded` 写同一个值：撑开、合上都有动画，收起后内容留着。不给就一直显示，挂不挂由外面定。 收起时这一块高是 0、仍在布局里：和标题的间距写成这里的 `pt-*`，不要靠外层的 `gap-*`，不然收起后会多出一份 |
| `variant` | `DisclosureVariant` | `'default'` | 和上面 Disclosure 的 variant 一致，默认 `default` |
| `size` | `DisclosureSize` | — | 上面 Disclosure 给了 size 时传同一个：定高的行自己有左右内边距，内容要跟着缩 |
| `chevron` | `'start' \| 'end'` | `'start'` | 和上面 Disclosure 的 chevron 一致，默认 `start` |
| `leading` | `number` | — | 上面 Disclosure 有 leading 时传它的宽（图标传图标尺寸，手机按 `iconSize(n)`）；量不到宽的任意节点不要用这里对齐 |
| `returnFocus` | `() => ViewRef \| undefined` | — | 给了 `open` 时用：收起那一刻焦点还在内容里，就交给它，通常是标题那颗按钮（`viewRef` 拿到的）。不给，下一次 Tab 从窗口开头走起 |
| `class` | `string` | — | 布局类（间距、宽度）；左缩进由组件算，不要再写 |
| `testID` | `string` | — | 测试用的标识 |
| `children` | `JSX.Element` | — | 展开后的内容 |

\* 必填

### DisclosureRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `expanded` * | `boolean` | — | 现在是不是展开着；由调用方存 |
| `onPress` * | `() => void` | — | 按下这一行时调用，在这里切换 `expanded` |
| `disabled` | `boolean` | — | 不能展开：淡到 40%，按下没有反应，不进 Tab 顺序 |
| `loading` | `boolean` | — | 展开的内容还在取：向读屏报忙，仍然可以按（再按一下收起） |
| `accessibilityLabel` | `string` | — | 读屏名；不给时读屏念行内文字 |
| `testID` | `string` | — | 测试用的标识 |
| `viewRef` | `(node: ViewRef) => void` | — | 拿到这一行的节点：展开内容收起时，焦点从里面交回给它（`Collapse` 的 `returnFocus`） |
| `class` | `string` | — | 根节点的布局类 |
| `children` | `JSX.Element` | — | 行的内容（时间、标签、状态、摘要），由调用方排；展开后的详情放在行外 |

\* 必填

## 相关

- 列表 List（list）
- 卡片 Card（card）
- 动效（motion）
