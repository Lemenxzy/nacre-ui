# 描述列表 DescriptionList

> 只读的 label / value 行：右栏客户资料、工单详情、通话信息、合并预览。标签列定宽灰字，值 12pt 可折行，可带复制钮；空值显示占位。不是表单字段，可编辑的用 Field。

状态：experimental，组件：DescriptionList、DescriptionItem、CopyButton、RevealableValue、CopyText

## 引入

```tsx
import { DescriptionList, DescriptionItem, CopyButton, RevealableValue, CopyText } from 'nacre-ui'
```

## 用法

纯文字的值给 value（空串显示 emptyText，默认 `EMPTY_VALUE`，即淡色的「--」）；给 copyValue 后点整段值就复制：复制图标一直在，悬停铺淡底、图标加深，复制后换成对勾 1.5 秒。标签宽与行距在 DescriptionList 上定一次。

```tsx
import { View } from 'nsh'
import { DescriptionItem, DescriptionList } from 'nacre-ui'

export function DescriptionListUsage() {
  return (
    <View class="w-80 max-w-full">
      <DescriptionList testID="desc-usage">
        <DescriptionItem label="会话编号" value="C202611050001" copyValue="C202611050001" testID="desc-usage-id" copyTestID="desc-usage-copy" />
        <DescriptionItem label="接入渠道" value="Acme App" />
        <DescriptionItem label="开始时间" value="2026-11-05 09:12:30" detail="排队 45 秒" />
        <DescriptionItem label="结束时间" value={undefined} testID="desc-usage-empty" />
      </DescriptionList>
    </View>
  )
}
```

## 示例

### 查看、收起与复制脱敏字段

传入当前可显示的 value 和 masked，按眼睛时 onChange 收到想要的新状态。请求中给 loading，查看按钮转圈、再按不重复请求；收起时复制入口随明文撤下。切换放在行菜单里时用 variant="indicator"，眼睛只表示状态。权限、请求与客户切换由应用管理。

```tsx
import { signal } from 'nsh'
import { RevealableValue } from 'nacre-ui'

export function RevealableContact() {
  const masked = signal(true)
  return (
    <RevealableValue
      testID="demo-secret" copyTestID="demo-secret-copy" copyable
      value={masked() ? '+852 6****67' : '+852 61234567'}
      masked={masked()}
      toggleLabel={masked() ? '查看号码' : '隐藏号码'}
      onChange={(next) => masked.set(next)}
    />
  )
}
```

### 自定义值、长文与脱敏

标签、链接这类值放 children，横排可折行；长文直接折行，标签停在首行。masked 的值不出复制钮（复制脱敏值没意义），读屏名补「已脱敏」；查看明文、拨号这类动作由应用放在 children 里。

```tsx
import { View } from 'nsh'
import { Button, DescriptionItem, DescriptionList, Tag } from 'nacre-ui'

export function DescriptionListRich() {
  return (
    <View class="w-80 max-w-full">
      <DescriptionList testID="desc-rich">
        <DescriptionItem label="状态" testID="desc-rich-status">
          <Tag variant="status" label="处理中" tone="info" />
          <Tag variant="level" label="重大" tone="destructive" />
        </DescriptionItem>
        <DescriptionItem label="合并的工单">
          <Button variant="link" size="inline" onPress={() => {}}>
            T20261101002
          </Button>
          <Button variant="link" size="inline" onPress={() => {}}>
            T20261101007
          </Button>
        </DescriptionItem>
        <DescriptionItem
          label="客户诉求"
          value="客户反馈港股打新中签后资金未按时到账，要求说明原因并补偿利息损失。"
          testID="desc-rich-long"
        />
        <DescriptionItem label="手机号" value="138****5678" copyValue="138****5678" masked testID="desc-rich-masked" copyTestID="desc-rich-masked-copy" />
      </DescriptionList>
    </View>
  )
}
```

### 紧凑与单行截断

density="compact" 行高 18、行间 2（默认 default 行高 20、行间 6，文字行与带标签的行一样高），放进预览块、卡片里的几行纯文字；有 Tag 的行用默认，有能点着复制的行时行间也是 6，上下两行的点击区才不叠；英文长标签要么放宽 labelWidth，要么 truncateLabel（单行截断、悬停看全文）。编号、号码这类不该折行的值用 truncate。

```tsx
import { View } from 'nsh'
import { Card, DescriptionItem, DescriptionList } from 'nacre-ui'

export function DescriptionListDensity() {
  return (
    <View class="flex-row flex-wrap gap-8">
      <Card variant="muted" size="sm" class="w-75 max-w-full">
        <DescriptionList testID="desc-compact" density="compact" labelWidth={92}>
          <DescriptionItem label="主工单" value="T20261101002" />
          <DescriptionItem label="处理人" value="林嘉怡" />
          <DescriptionItem label="关联记录数" value="12" />
        </DescriptionList>
      </Card>
      <View class="w-65 max-w-full">
        <DescriptionList testID="desc-truncate" labelWidth={96} truncateLabel>
          <DescriptionItem label="呼叫中心通话编号" value="a1b2c3d4-e5f6-7890-abcd-ef1234567890" copyValue="a1b2c3d4-e5f6-7890-abcd-ef1234567890" truncate testID="desc-truncate-value" />
          <DescriptionItem label="客户号码" value="+852 9123 4567" copyValue="+852 9123 4567" truncate />
        </DescriptionList>
      </View>
    </View>
  )
}
```

### 关键事实小块 layout="tiles"

右栏头部这类「几个要扫一眼的事实」：两列浅灰小块，标签在上（12 淡灰）、值在下（13 中等字重），同一行的块等高；长值用 span={2} 占满一行。空值照样占一块，显示 emptyText。值单行截断、悬停看全文，复制与 children 同普通行。项多于六个、或要逐行对照时仍用默认的行。

```tsx
import { View } from 'nsh'
import { DescriptionItem, DescriptionList } from 'nacre-ui'

export function DescriptionListTiles() {
  return (
    <View class="w-80 max-w-full">
      <DescriptionList layout="tiles" testID="desc-tiles">
        <DescriptionItem label="证券账号" value="20000001" copyValue="20000001" testID="desc-tile-account" />
        <DescriptionItem label="真实姓名" value="陈＊远" testID="desc-tile-name" />
        <DescriptionItem label="开户时间" value="2024-03-18" />
        <DescriptionItem label="推荐人" value="" testID="desc-tile-empty" />
        <DescriptionItem label="邮箱" value="c*****@gmail.com" masked span={2} testID="desc-tile-email" />
      </DescriptionList>
    </View>
  )
}
```

### 属性行 layout="spread"

分区里的元信息（会话来源、时间、终端）：图标 + 淡灰标签靠左，值（12 中等字重）靠右端，值长时在右侧折行；标签不用定宽。icon 只在这个布局里画，每行一个，帮着扫读。

```tsx
import { View } from 'nsh'
import { DescriptionItem, DescriptionList } from 'nacre-ui'

export function DescriptionListSpread() {
  return (
    <View class="w-80 max-w-full">
      <DescriptionList layout="spread" testID="desc-spread">
        <DescriptionItem icon="chat" label="咨询入口" value="资产 › 现金 › 帮助" testID="desc-spread-entry" />
        <DescriptionItem icon="globe" label="客户端 IP" value="203.0.113.24" copyValue="203.0.113.24" testID="desc-spread-ip" />
        <DescriptionItem icon="stop" label="结束时间" value={undefined} testID="desc-spread-end" />
      </DescriptionList>
    </View>
  )
}
```

### 点文字复制 CopyText

编号、ID、单元格里的值：整段是按钮，点文字或复制图标都能复制。图标一直在，悬停淡底、按下深一档，复制后换成对勾 1.5 秒，没复制成会提示。accessibilityLabel 写这个值是什么（「客户 ID」）。内容里还有别的按钮（显示明文的眼睛）时放在 CopyText 外面。

```tsx
import { Text, View } from 'nsh'
import { CopyText, TEXT_SIZE } from 'nacre-ui'

export function CopyTextUsage() {
  return (
    <View class="flex-row items-center gap-4">
      <CopyText value="1000000001" accessibilityLabel="客户 ID" testID="copy-text-usage">
        <Text class={`${TEXT_SIZE.body} tabular-nums text-foreground`}>1000000001</Text>
      </CopyText>
      <CopyText value="H10000001" accessibilityLabel="证券账号" testID="copy-text-account">
        <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>H10000001</Text>
      </CopyText>
    </View>
  )
}
```

### 单独的复制钮 CopyButton

编号、表格单元格旁的复制：默认常显，和旁边的按钮用同一档 size；reveal 在桌面悬停或聚焦时显示，手机保持可见。没复制成组件自己会提示，要换一句话时传 onError。

手机：编号、单元格旁的复制钮在手机上常显，点按复制并提示。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, CopyButton, TEXT_SIZE } from 'nacre-ui'

export function CopyButtonUsage() {
  const chatId = signal('C202611050001')
  return (
    <View class="gap-3 items-start">
      <View class="max-w-full flex-row flex-wrap items-center gap-2">
        <Text class={`${TEXT_SIZE.body} tabular-nums text-foreground`}>{chatId()}</Text>
        <CopyButton size="sm" value={chatId()} label="复制会话编号" testID="copy-button-usage" />
        <Button size="sm" variant="secondary" testID="copy-next-chat" onPress={() => chatId.set(chatId().endsWith('1') ? 'C202611050002' : 'C202611050001')}>
          切换会话
        </Button>
      </View>
      <View class="group flex-row items-center gap-1">
        <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>H10000001</Text>
        <CopyButton reveal value="H10000001" label="复制证券账号" testID="copy-button-reveal" />
      </View>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦到复制钮（reveal 的钮聚焦时显示） |
| Space / Return | 复制，读屏名换成「已复制」 |

## 无障碍

- 标签与值都是文字，读屏按顺序读；值为空时读 emptyText，没给就读「暂无数据」，不读横线。
- 能点着复制的行，读屏名默认是「标签 值，复制」（「会话编号 C202611050001，复制」），不用另写。CopyText 单独用时给 accessibilityLabel；一屏有几个 CopyButton 时给 label 写清复制什么（「复制会话编号」）。
- 复制成功后桌面播报「已复制」，手机弹提示；没复制成两端都弹「复制失败，请再试一次」。
- masked 的值读屏名后补「已脱敏」，不靠星号让人猜。

## 该用 / 不该用

**该用**

- 右栏、详情、预览里的只读字段用它排
- 同一组行用一个 DescriptionList 定标签宽
- 英文长标签放宽 labelWidth 或 truncateLabel，并在英文 / 日文下看一眼

**不该用**

- 当表单用（可编辑的用 Field）
- 自己写剪贴板与对勾（用 copyValue 或 CopyButton）
- 给脱敏值放复制钮

## API

### DescriptionList

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `labelWidth` | `number` | — | 标签列宽（pt），默认 72；中文四字标签 64–72，英文长标签放宽到 96 或用 truncateLabel |
| `density` | `'default' \| 'compact' \| 'comfortable'` | `'default'` | default（默认）行高 20（文字行与带 `sm` 标签的行一样高）、行间 6，右栏与详情；compact 行高 18、行间 2，预览块、卡片里的几行纯文字（有 Tag 的行用默认）， 有能点着复制的行时行间也是 6，上下两行的命中区才不叠。手机两档行高 24、20。 `'comfortable'` 是 default 的旧名（已弃用，改用 default），仍可用、效果相同 |
| `truncateLabel` | `boolean` | — | 标签单行截断、悬停看全文；默认放不下时折行（英文长标签不被截掉） |
| `layout` | `'rows' \| 'tiles' \| 'spread'` | `'rows'` | rows（默认）：标签列定宽在左、值在右，一行一项。 tiles：两列浅灰小块，标签（12 淡灰）在上、值（13 中等字重）在下，同一行的块等高；`span={2}` 的项占满一行。 用在右栏头部这类「几个关键事实」：比一长串 label / value 行松，扫一眼就找到（如注册时间、当地时间）。 spread：属性行，图标 + 淡灰标签靠左、值（12 中等字重）靠右端，值长时在右侧折行（如会话的状态、来源）； 用在右栏分区里的元信息，标签不用定宽，窄栏里也不会被值挤成两截 |
| `testID` | `string` | — | 挂在整个列表上 |
| `class` | `string` | — | 根节点的布局类（宽、外边距、flex），不改颜色 |
| `children` | `JSX.Element` | — | 各行 DescriptionItem；有条件的行直接用 If 包 |

\* 必填

### DescriptionItem

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — | 标签：这个值是什么（「会话编号」），淡灰字 |
| `value` | `string` | — | 纯文字的值：12pt、数字等宽，可折行；空串 / undefined 显示 emptyText（写了这个属性就按文字值排，哪怕值是 undefined）。和 children 二选一 |
| `children` | `JSX.Element` | — | 自定义的值（标签、链接、多段），横排可折行；给了 value 时不渲染 |
| `copyValue` | `string` | — | 点着值就复制的内容：值后面跟复制图标，复制后换成对勾 1.5 秒（见 CopyText）。读屏念「客户 ID 1000000001，复制」。空串不能点 |
| `copyLabel` | `string` | — | 旧名：读屏名默认是「标签 值，复制」，不用再写。给了就代替标签（「复制号码 +852 9123 4567」） 已弃用，默认的读屏名已经写全 |
| `emptyText` | `string` | — | 空值占位，默认 `EMPTY_VALUE`（「--」，淡色） |
| `masked` | `boolean` | — | 值已脱敏（含 `*`）：不出复制钮，读屏名补「已脱敏」 |
| `truncate` | `boolean` | — | value 单行截断、悬停看全文（编号、号码这类不该折行的值） |
| `labelWidth` | `number` | — | 只这一行改标签宽（一般在 DescriptionList 上统一给） |
| `icon` | `IconName` | — | 标签前的图标（14，比标签再淡一档）：spread 布局里每行一个，帮着扫读；rows、tiles 不画 |
| `detail` | `string` | — | rows、spread 文字值后的次要说明（排队时长、单位等）。窄栏中优先整段换行，不参与复制。空值不显示说明。 |
| `span` | `1 \| 2` | — | tiles 布局里占几列：1（默认）半行，2 占满一行（长值：邮箱、标签） |
| `testID` | `string` | — | 值的 testID：value 时在文字上，children 时在值容器上 |
| `copyTestID` | `string` | — | 挂在能点着复制的那一段上；不能复制的时候没有 |
| `class` | `string` | — | 整行的布局类（外边距、self），不改颜色 |

\* 必填

### CopyButton

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `string` | — | 写进剪贴板的值；空串时按钮是禁用的 |
| `label` | `string` | — | 读屏名与悬停提示，默认「复制」；一屏有几个时写清复制什么（「复制会话编号」） |
| `copiedLabel` | `string` | — | 复制成功后 1.5 秒内的读屏名，也是桌面播报、手机提示的话；默认「已复制」 |
| `onError` | `(error: unknown) => void` | — | 没复制成时调用，由调用方告诉用户；不给时组件自己提示「复制失败」 |
| `testID` | `string` | — | 测试用的标识，挂在按钮上 |
| `size` | `'2xs' \| 'sm'` | `'2xs'` | 2xs（默认）嵌在一行小字里；sm 与工具栏、页签行里的 IconButton 并排时用，悬停底与它一致。手机同样按这里取，2xs 的点击区由 hitSlop 补足 44 |
| `reveal` | `boolean` | — | 桌面端所在 `group` 悬停或自己聚焦时出现；复制后的对勾保持可见。手机一直显示 |
| `class` | `string` | — | 根节点的布局类（外边距、self），不改颜色 |

\* 必填

### RevealableValue

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `string` | — | 当前允许显示的内容（脱敏的或明文）。请求与权限由调用方管理 |
| `masked` * | `boolean` | — | 现在显示的是脱敏值：不能复制，读屏补「已脱敏」 |
| `onChange` | `(masked: boolean) => void` | — | 按下眼睛时调用，收到想要的新状态：`false` 是要看明文。不给就不画能点的眼睛 |
| `onToggle` | `() => void` | — | 旧名，改用 `onChange`；两个都给时以 `onChange` 为准。旧写法不带参数 |
| `variant` | `'button' \| 'indicator'` | `'button'` | `button`：眼睛是能点的钮，给了 `onChange` 才画；`indicator`：眼睛只表示现在是明文还是脱敏，不能点，切换放在行菜单里时用，没有值时不画 |
| `indicator` | `boolean` | — | 旧名，改用 `variant="indicator"`；给了 `variant` 就不看它 |
| `toggleLabel` | `string` | — | 眼睛钮的读屏名与悬停提示，跟着 `masked` 换（「查看号码」「隐藏号码」）；默认「展开」「收起」 |
| `loading` | `boolean` | — | 正在取明文：眼睛换成转圈，再按不重复请求 |
| `copyable` | `boolean` | — | 明文可以复制；脱敏时一律不能 |
| `copyMode` | `'button' \| 'text'` | — | 复制入口：button（默认）在眼睛后面放复制图标；text 点值本身就复制（同 CopyText），字段表这类整段值可点的场景用。挂载时定，之后不切换 |
| `reveal` | `boolean` | — | 复制钮平时藏着，桌面上悬停这一段或键盘走到它时才出现，手机一直显示；和 CopyButton 的 `reveal` 是同一件事。`copyMode="text"` 时不看 |
| `hoverCopy` | `boolean` | — | 旧名，改用 `reveal`；两个都给时以 `reveal` 为准 |
| `truncate` | `boolean` | — | 默认只截断脱敏值。传 false 允许脱敏值和明文都换行，传 true 让两者都保持单行 |
| `textSize` | `TextSizeName` | `'small'` | 值的字阶，颜色由组件写 |
| `textClass` | `string` | — | 旧名，改用 `textSize`；给了 `textSize` 就不看它。旧写法能带颜色，没带的按正文色 |
| `testID` | `string` | — | 挂在值的那段文字上；眼睛钮是 `${testID}-reveal` |
| `copyTestID` | `string` | — | 复制入口的 testID：复制钮，或 `copyMode="text"` 时能点的整段 |
| `copiedLabel` | `string` | — | 复制成功的文案（手机提示、桌面播报和读屏名），默认「已复制」 |
| `class` | `string` | — | 根节点的布局类（flex、宽、外边距），不改颜色 |

\* 必填

### CopyText

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `string` | — | 写进剪贴板的值；空串时只显示内容、不可点 |
| `children` * | `JSX.Element` | — | 显示的内容（通常是一段 Text）；字号、颜色、截断由调用方给 |
| `accessibilityLabel` | `string` | — | 这个值是什么（「客户 ID」），不用写「复制」：读屏念「客户 ID 1000000001，复制」。显示的字和 `value` 不一样时，把看得见的那串也写上。 已经写了 `value`、写了「复制」的不再念一遍；不给时念「1000000001，复制」 |
| `label` | `string` | — | 旧名，改用 `accessibilityLabel`；两个都给时以 `accessibilityLabel` 为准 |
| `copiedLabel` | `string` | — | 复制成功后 1.5 秒内的读屏名，也是桌面播报、手机提示的话；默认「已复制」 |
| `onError` | `(error: unknown) => void` | — | 没复制成时调用，由调用方告诉用户；不给时组件自己提示「复制失败」 |
| `testID` | `string` | — | 挂在能点的整段上；没有值、不能点的时候不挂 |
| `class` | `string` | — | 根节点的布局类（flex、宽、外边距），不改颜色 |
| `iconSide` | `'start' \| 'end'` | `'end'` | 复制图标在文字前还是后。值靠右对齐时放 `start`，图标不把值从右缘推开 |

\* 必填

## 相关

- 表单字段 Field（field）
- 时间轴 Timeline（timeline）
- 标签 Tag（tag）
- 图标钮 IconButton（icon-button）
