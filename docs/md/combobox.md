# 组合框 Combobox

> 可搜索的选择：选项多于 10 个出搜索行，可分组、可禁用单项。表单里的单选用 SelectMenu（nsh/base 的 Select，只按标题搜索；要按别名搜用 ComboboxPopover）；Combobox 的 multiple 多选（点「应用」才交出）由筛选芯片的多选编辑器使用，见筛选栏页。

状态：experimental，组件：Combobox、SelectMenu、ComboboxPopover、TouchComboboxSheet、TouchValueRow

## 引入

```tsx
import { Combobox, SelectMenu, ComboboxPopover, TouchComboboxSheet, TouchValueRow } from 'nacre-ui'
```

## 用法

```tsx
import { signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre-ui'

const agents = () => {
  const tier1 = '一线'
  const tier2 = '二线'
  const tier3 = '三线'
  return [
    { value: 'a', label: '林嘉怡', group: tier1 },
    { value: 'b', label: '陈智源', group: tier1 },
    { value: 'c', label: '周可欣', group: tier2 },
    { value: 'd', label: 'Michael Wong', group: tier2 },
    { value: 'e', label: '离职坐席', group: tier2, disabled: true },
    { value: 'f', label: '王雨桐', group: tier3 },
    { value: 'g', label: '黄子轩', group: tier3 },
    { value: 'h', label: 'Christina Lau', group: tier3 },
    { value: 'i', label: '欧阳晓晴（香港机构客户服务部，高净值专属通道）', group: tier3 },
    { value: 'j', label: '刘思远', group: tier3 },
    { value: 'k', label: '郑嘉豪', group: tier3 },
  ]
}

export function ComboboxUsage() {
  const AGENTS = agents()
  const agent = signal('a')
  return (
    <SelectMenu
      testID="demo-combo"
      accessibilityLabel="坐席"
      options={AGENTS}
      value={agent()}
      onChange={(value) => agent.set(value)}
      searchable
      trigger={<SelectTrigger class="w-48" value={AGENTS.find((a) => a.value === agent())?.label} accessibilityLabel="坐席" />}
    />
  )
}

type Client = { id: string; name: string }
```

## 示例

### 手机分组多选

值行放在分组里，面板带搜索，行首色点交代标签色调；只读行置灰不可点。勾选后点「确认选择」回写，关闭面板丢弃未确认的改动。

```tsx
import { View, signal } from 'nsh'
import { TouchValueRow, TouchComboboxSheet, TouchGroup } from 'nacre-ui'

const chatLabels = () => [
  { value: 'new', tone: 'info', label: '新客户' },
  { value: 'follow', tone: 'warning', label: '待回访' },
  { value: 'done', tone: 'success', label: '已完成' },
] as const

function ChatLabelIcon(props: { value: string }) {
  const tag = () => chatLabels().find((item) => item.value === props.value)
  return <If when={tag()}>{(t) => <View class="w-2 h-2 rounded-full" classList={{ 'bg-info': t().tone === 'info', 'bg-warning': t().tone === 'warning', 'bg-success': t().tone === 'success' }} />}</If>
}

export function ComboboxTouchLabels() {
  const open = signal(false)
  const selected = signal<string[]>([])
  const title = () => '会话标签'
  return <View>
    <TouchGroup>
      <TouchValueRow testID="demo-touch-tags" label={title()} value={chatLabels().filter((item) => selected().includes(item.value)).map((item) => item.label).join('、')}
        placeholder="请选择" onPress={() => open.set(true)} />
      <TouchValueRow disabled label="归档标签" value="只读" />
    </TouchGroup>
    <TouchComboboxSheet testID="demo-touch-options" open={open()} title={title()} options={chatLabels()} leading={(value) => <ChatLabelIcon value={value} />} searchable multiple
      value={selected()} onChange={(value) => selected.set(value)} onDone={() => open.set(false)} />
  </View>
}
```

### 手机表单多选

点值行打开面板。确认后回写选择，直接关闭保留原值。

```tsx
import { View, signal } from 'nsh'
import { TouchValueRow, TouchComboboxSheet } from 'nacre-ui'

const channels = () => [
  { value: 'app', label: 'Acme App', keywords: ['acme', 'app'] },
  { value: 'web', label: '网页在线客服', keywords: ['web', 'h5'] },
  { value: 'wechat', label: '微信公众号', keywords: ['wechat', 'weixin'] },
  { value: 'whatsapp', label: 'WhatsApp', keywords: ['wa'] },
  { value: 'email', label: '邮件', keywords: ['email', 'mail'] },
  { value: 'phone', label: '电话回拨', keywords: ['phone', 'call'] },
  { value: 'line', label: 'LINE', keywords: ['line'] },
  { value: 'telegram', label: 'Telegram', keywords: ['tg'] },
  { value: 'pc', label: '桌面端', keywords: ['pc', 'desktop'] },
  { value: 'pro', label: '专业版', keywords: ['pro'] },
  { value: 'api', label: '开放平台', keywords: ['openapi', 'api'] },
]

export function ComboboxTouchForm() {
  const open = signal(false)
  const value = signal<string[]>([])
  const title = () => '渠道'
  return <View>
    <TouchValueRow label={title()} value={channels().filter((c) => value().includes(c.value)).map((c) => c.label).join(', ')} onPress={() => open.set(true)} />
    <TouchComboboxSheet testID="demo-touch-channels" title={title()} open={open()} options={channels()} multiple value={value()}
      onChange={(v) => value.set(v)} onDone={() => open.set(false)} />
  </View>
}
```

### 跨端选择入口

同一入口在桌面打开锚定浮层，在手机打开底部面板。选中后回写值与可读名称。

```tsx
import { signal } from 'nsh'
import { SelectTrigger, ComboboxPopover } from 'nacre-ui'

const channels = () => [
  { value: 'app', label: 'Acme App', keywords: ['acme', 'app'] },
  { value: 'web', label: '网页在线客服', keywords: ['web', 'h5'] },
  { value: 'wechat', label: '微信公众号', keywords: ['wechat', 'weixin'] },
  { value: 'whatsapp', label: 'WhatsApp', keywords: ['wa'] },
  { value: 'email', label: '邮件', keywords: ['email', 'mail'] },
  { value: 'phone', label: '电话回拨', keywords: ['phone', 'call'] },
  { value: 'line', label: 'LINE', keywords: ['line'] },
  { value: 'telegram', label: 'Telegram', keywords: ['tg'] },
  { value: 'pc', label: '桌面端', keywords: ['pc', 'desktop'] },
  { value: 'pro', label: '专业版', keywords: ['pro'] },
  { value: 'api', label: '开放平台', keywords: ['openapi', 'api'] },
]

export function ComboboxTouchTrigger() {
  const value = signal<string[]>([])
  const title = () => '渠道'
  return <ComboboxPopover testID="demo-responsive-channel" title={title()} options={channels()} value={value()} onChange={(v) => value.set(v)}
    trigger={<SelectTrigger accessibilityLabel={title()} placeholder={title()} value={channels().find((c) => c.value === value()[0])?.label} />} />
}
```

### 按别名搜索

keywords 给选项补可搜的文本（英文名、拼音、旧称），搜索时和 label 一起匹配。

```tsx
import { signal } from 'nsh'
import { Combobox, SelectMenu, SelectTrigger, ComboboxPopover } from 'nacre-ui'

const channels = () => [
  { value: 'app', label: 'Acme App', keywords: ['acme', 'app'] },
  { value: 'web', label: '网页在线客服', keywords: ['web', 'h5'] },
  { value: 'wechat', label: '微信公众号', keywords: ['wechat', 'weixin'] },
  { value: 'whatsapp', label: 'WhatsApp', keywords: ['wa'] },
  { value: 'email', label: '邮件', keywords: ['email', 'mail'] },
  { value: 'phone', label: '电话回拨', keywords: ['phone', 'call'] },
  { value: 'line', label: 'LINE', keywords: ['line'] },
  { value: 'telegram', label: 'Telegram', keywords: ['tg'] },
  { value: 'pc', label: '桌面端', keywords: ['pc', 'desktop'] },
  { value: 'pro', label: '专业版', keywords: ['pro'] },
  { value: 'api', label: '开放平台', keywords: ['openapi', 'api'] },
]

export function ComboboxKeywords() {
  const CHANNELS = channels()
  const channel = signal('app')
  const title = () => '渠道'
  // 按别名搜（输入 weixin 找到微信公众号）是 Combobox 的能力；SelectMenu 用 base Select，只按标题过滤
  return (
    <ComboboxPopover
      testID="example-combobox-channel"
      title={title()}
      accessibilityLabel={title()}
      options={CHANNELS}
      value={[channel()]}
      onChange={(values) => {
        if (values[0]) channel.set(values[0])
      }}
      trigger={<SelectTrigger class="w-48" value={CHANNELS.find((c) => c.value === channel())?.label} accessibilityLabel={title()} />}
    />
  )
}
```

### 不出搜索行

页大小、小时这类纯数字列表即使多于 10 项也传 searchable={false}，打开后直接用方向键。

手机：页大小、小时这类纯数字列表即使多于 10 项也传 searchable={false}，面板里直接点选。

```tsx
import { signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre-ui'

const pageSize = (n: string) => `${n} $条/页`

const pageSizes = () => ['10', '20', '30', '40', '50', '60', '70', '80', '90', '100', '200'].map((n) => ({ value: n, label: pageSize(n) }))

export function ComboboxNoSearch() {
  const size = signal('20')
  return (
    <SelectMenu
      testID="example-combobox-page-size"
      accessibilityLabel="每页条数"
      options={pageSizes()}
      value={size()}
      onChange={(value) => size.set(value)}
      searchable={false}
      trigger={<SelectTrigger class="w-32" value={pageSize(size())} accessibilityLabel="每页条数" />}
    />
  )
}
```

### 禁用

SelectMenu 传 disabled 不再弹出，触发器自己也传 disabled 画禁用样式。

```tsx
import { SelectMenu, SelectTrigger } from 'nacre-ui'

const agents = () => {
  const tier1 = '一线'
  const tier2 = '二线'
  const tier3 = '三线'
  return [
    { value: 'a', label: '林嘉怡', group: tier1 },
    { value: 'b', label: '陈智源', group: tier1 },
    { value: 'c', label: '周可欣', group: tier2 },
    { value: 'd', label: 'Michael Wong', group: tier2 },
    { value: 'e', label: '离职坐席', group: tier2, disabled: true },
    { value: 'f', label: '王雨桐', group: tier3 },
    { value: 'g', label: '黄子轩', group: tier3 },
    { value: 'h', label: 'Christina Lau', group: tier3 },
    { value: 'i', label: '欧阳晓晴（香港机构客户服务部，高净值专属通道）', group: tier3 },
    { value: 'j', label: '刘思远', group: tier3 },
    { value: 'k', label: '郑嘉豪', group: tier3 },
  ]
}

export function ComboboxDisabled() {
  return (
    <SelectMenu
      testID="example-combobox-disabled"
      accessibilityLabel="接待坐席"
      options={agents()}
      value="b"
      onChange={() => {}}
      disabled
      trigger={<SelectTrigger class="w-48" value="陈智源" disabled accessibilityLabel="接待坐席" />}
    />
  )
}

type Client = { id: string; name: string }
```

### 服务端搜索

onSearch 让组合框不在本地过滤：每次输入回调，调用方防抖后请求，把结果换进 options；loading 时搜索行尾转圈。status 是列表顶上的一行提示（正在搜索、没有找到），带 action 的提示行可选，⏎ 执行（重试）、浮层不关。renderOption 画自定义行（命中词用 Highlight），当前行淡底与行尾勾仍由组合框给。没输入时列「最近」分组。试试输入「陈」或「500」。

```tsx
import { View, signal } from 'nsh'
import { Combobox, Highlight, MENU_CURRENT_TEXT, Popover, SelectTrigger, TEXT_SIZE } from 'nacre-ui'

type Client = { id: string; name: string }

const directory = (): Client[] => [
  { id: '18630613', name: '陈思远' },
  { id: '18630777', name: '陈嘉怡' },
  { id: '18631024', name: 'Michael Wong' },
]

export function ComboboxAsync() {
  const clients = directory()
  const picked = signal('')
  const open = signal(false)
  const query = signal('')
  const loading = signal(false)
  const failed = signal(false)
  const results = signal<Client[]>([])
  const recent = signal<Client[]>([clients[2]])
  let timer: ReturnType<typeof setTimeout> | undefined
  const run = () => {
    if (timer) clearTimeout(timer)
    const q = query().trim()
    failed.set(false)
    loading.set(q !== '')
    if (!q) return
    timer = setTimeout(() => {
      loading.set(false)
      if (q === '500') return failed.set(true)
      results.set(clients.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.id.includes(q)))
    }, 300)
  }
  const browsing = () => query().trim() === ''
  const shown = () => (browsing() ? recent() : loading() || failed() ? [] : results())
  const status = () =>
    failed()
      ? { text: '搜索失败，按 ⏎ 重试', action: run, testID: 'demo-combo-async-retry' }
      : loading()
        ? { text: '正在搜索…' }
        : shown().length === 0
          ? { text: '没有找到客户' }
          : undefined
  const name = () => clients.find((c) => c.id === picked())?.name
  return (
    <Popover
      surface="menu"
      flush
      open={open()}
      onOpenChange={(next) => open.set(next)}
      trigger={({ open, ref }) => (
        <SelectTrigger
          class="w-48"
          testID="demo-combo-async-trigger"
          accessibilityLabel="客户"
          placeholder="搜索客户"
          value={name()}
          expanded={open()}
          viewRef={ref}
        />
      )}
    >
      <Combobox
        testID="demo-combo-async"
        accessibilityLabel="客户"
        searchPlaceholder="姓名或客户号"
        minWidth={280}
        options={shown().map((c) => ({ value: c.id, label: c.name, group: browsing() ? '最近' : undefined }))}
        value={picked() ? [picked()] : []}
        onSearch={(q) => {
          query.set(q)
          run()
        }}
        loading={loading()}
        status={status()}
        renderOption={(option) => (
          <View class="flex-1 min-w-0 flex-row items-center gap-2">
            <Highlight class={`shrink ${TEXT_SIZE.body} text-popover-foreground ${MENU_CURRENT_TEXT}`} text={option.label} keyword={query()} />
            <Highlight class={`shrink-0 ${TEXT_SIZE.small} tabular-nums text-muted-foreground ${MENU_CURRENT_TEXT}`} text={option.value} keyword={query()} />
          </View>
        )}
        onChange={(values) => {
          const client = clients.find((c) => c.id === values[0])
          if (!client) return false
          picked.set(client.id)
          recent.set([client, ...recent().filter((c) => c.id !== client.id)].slice(0, 8))
        }}
        onDone={() => open.set(false)}
      />
    </Popover>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| 输入 | 过滤选项，第一项自动高亮 |
| ↑ ↓ | 在选项间移动（跳过禁用项） |
| Return | 选中高亮项；单选随即收起 |
| Return（提示行） | 异步模式下落在带 action 的提示行上：执行（重试），浮层不关 |
| Esc | 有搜索词时先清空，再按收起 |
| Tab / ⇧Tab | 单选时收起并移走焦点 |

## 无障碍

- 列表的读屏名是 accessibilityLabel（字段名）；ComboboxPopover 的触发器读屏名是「字段名：当前值」。
- 选中项在行尾打勾，不只靠底色；长选项截断时悬停看全文。
- 异步模式搜索中读屏报忙；提示行是列表里的一项，读屏念出「正在搜索」「没有找到」。

## 该用 / 不该用

**该用**

- 超过 10 项出搜索行
- 长选项截断并悬停看全文
- 相邻同组选项用 group 归到小标题下
- 服务端搜索用 onSearch + status，失败给可重试的提示行

**不该用**

- 选项少时也出搜索行
- 用它触发动作（用 DropdownMenu）
- 异步模式里保留上一轮结果让回车选中（搜索中清掉或禁用旧行）

## API

### Combobox

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` * | `string` | — |  |
| `options` * | `readonly ComboboxOption[]` | — |  |
| `value` * | `readonly string[]` | — |  |
| `multiple` | `boolean` | — |  |
| `live` | `boolean` | — | 多选即时生效（筛选条件）：每勾一项就交一次，不出底部「清空 / 应用」，浮层不关；onChange 返回 false 时这一下不算（如超出上限）。 默认多选先落草稿、点「应用」才交（表单里的多选，改完一起提交） |
| `onChange` * | `(values: string[]) => boolean \| void` | — | 单选点一项即交；多选点「应用」才交（live 时每勾一项就交）。返回 false 时留在浮层（如超出上限） |
| `onDone` * | `(reason: 'select' \| 'cancel' \| 'tab') => void` | — | Tab 离开时保留正常焦点顺序，确认或取消时可把焦点交还给入口 |
| `searchPlaceholder` | `string` | — |  |
| `accessibilityLabel` | `string` | — |  |
| `anchorWidth` | `number` | `0` | 锚点宽度；给了 minWidth 时浮层取两者较大值，没给时取它与内容要的宽的较大值（远程搜索 / 加载中 / 没有选项时至少 220），最大 320（minWidth 超过 320 时以 minWidth 为准：自定义的宽行） |
| `minWidth` | `number` | `0` |  |
| `matchAnchor` | `boolean` | — | 选择框用（SelectMenu）：浮层与触发器同宽，内容放不下才按最长选项加宽（最大 320；触发器本身更宽时随触发器）。 不给时（筛选片这类窄锚点）按锚点与内容要的宽取大，不设固定下限 |
| `searchable` | `boolean` | — | 是否出搜索行；默认选项多于 10 个才出（小时、页大小这类纯数字列表传 false） |
| `leading` | `(value: string) => JSX.Element` | — | 行内 label 左侧（在线点、头像）；宽度由调用方给 |
| `leadingWidth` | `(value: string) => number` | `24` | 每行 leading 占的宽（含与文字的间距 8；该行不画 leading 时 0）：判断选项文字会不会被截断（截断才出全文提示）与估内容宽时用。 各行不同（按层级缩进的分类）时要给，不给时有 leading 的每行按 24（16 图标 + 8）算 @default 24 |
| `suffix` | `(value: string) => JSX.Element` | — | 紧跟在 label 文字后面的附加元素（不是状态点：状态点用选项的 tone，画在文字前面）；宽度由调用方给 |
| `trailing` | `(value: string) => JSX.Element` | — | 行内 label 右侧、行尾勾的左边（接待量、已满）；固定宽度 lane 由调用方给。里面的文字加 `MENU_CURRENT_TEXT`，当前行使用同一正文色 |
| `onSearch` | `(query: string) => void` | — | 异步搜索（服务端答）：给了就总出搜索行、不在本地过滤，每次输入回调（防抖由调用方做），结果换进 `options` |
| `loading` | `boolean` | — | 搜索中：搜索行尾转圈，读屏报忙，不出「暂无选项」 |
| `status` | `ComboboxStatus` | — | 列表顶上的一行提示；给了 `action` 时可用 ↑↓ 落上去、⏎ 执行（重试） |
| `renderOption` | `(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element` | — | 自定义行内容，替换 leading / label / trailing；行高（至少 32）、内边距、当前行淡底和行尾勾仍由组合框给，行内文字加 `MENU_CURRENT_TEXT` |
| `rowHeight` | `(option: ComboboxOption) => number` | `32` | 自定义行的估高（pt），异步模式用来算列表会不会滚 @default 32 |
| `focusRef` | `(focus: () => void) => void` | — | 拿到「把键盘焦点放回列表（有搜索行时放回搜索行）」的函数：ComboboxPopover 键盘选中先把焦点交还触发器、onChange 不收（返回 false）时用它还回来 |

\* 必填

### SelectMenu

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` * | `string` | — | 菜单和选项测试标识的前缀。 |
| `accessibilityLabel` * | `string` | — | 字段的读屏名称，也是触控选择面板的标题。 |
| `options` * | `readonly SelectOption[]` | — | 按显示顺序排列的备选项。 |
| `value` * | `string` | — | 当前选中项的值。 |
| `onChange` * | `(value: string) => void` | — | 选中其他选项时返回新值。 |
| `trigger` * | `JSX.Element \| ((open: () => boolean) => JSX.Element)` | — | SelectTrigger 自动跟随菜单开合。自定义触发器可用函数接收开合状态。 |
| `minWidth` | `number` | — | 触发器与浮层的最小宽；默认按内容（最长选项、搜索提示）定，两者同宽。内容超过 200 时触发器停在 200，浮层继续加宽到 320 |
| `fitTrigger` | `boolean` | — | 触发器按最长选项留宽（默认 true）。触发器的宽已经由版面定死时（日期行里固定 84 宽的时间框）传 false： 触发器保持自己的宽，浮层比它宽出去的部分仍左沿对齐，放不下时照 dropdownFit 收窄或改右沿对齐 |
| `searchable` | `boolean` | — | 控制搜索行是否可见，默认在选项多于十个时显示。 |
| `placement` | `'top' \| 'bottom'` | — | 弹出方向，默认 bottom；贴着窗口底部的（分页）用 top |
| `disabled` | `boolean` | — | 禁用时不弹出（触发器自己负责禁用样式） |
| `block` | `boolean` | — | 触发器撑满所在行（表单里的整行选择框）；触发器自己要写 flex-1 |

\* 必填

### ComboboxPopover

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` * | `string` | — |  |
| `options` * | `readonly ComboboxOption[]` | — |  |
| `value` * | `readonly string[]` | — |  |
| `multiple` | `boolean` | — |  |
| `live` | `boolean` | — | 多选即时生效（筛选条件）：每勾一项就交一次，不出底部「清空 / 应用」，浮层不关；onChange 返回 false 时这一下不算（如超出上限）。 默认多选先落草稿、点「应用」才交（表单里的多选，改完一起提交） |
| `onChange` * | `(values: string[]) => boolean \| void` | — | 单选点一项即交；多选点「应用」才交（live 时每勾一项就交）。返回 false 时留在浮层（如超出上限） |
| `searchPlaceholder` | `string` | — |  |
| `accessibilityLabel` | `string` | — |  |
| `searchable` | `boolean` | — | 是否出搜索行；默认选项多于 10 个才出（小时、页大小这类纯数字列表传 false） |
| `leading` | `(value: string) => JSX.Element` | — | 行内 label 左侧（在线点、头像）；宽度由调用方给 |
| `leadingWidth` | `(value: string) => number` | `24` | 每行 leading 占的宽（含与文字的间距 8；该行不画 leading 时 0）：判断选项文字会不会被截断（截断才出全文提示）与估内容宽时用。 各行不同（按层级缩进的分类）时要给，不给时有 leading 的每行按 24（16 图标 + 8）算 @default 24 |
| `suffix` | `(value: string) => JSX.Element` | — | 紧跟在 label 文字后面的附加元素（不是状态点：状态点用选项的 tone，画在文字前面）；宽度由调用方给 |
| `trailing` | `(value: string) => JSX.Element` | — | 行内 label 右侧、行尾勾的左边（接待量、已满）；固定宽度 lane 由调用方给。里面的文字加 `MENU_CURRENT_TEXT`，当前行使用同一正文色 |
| `onSearch` | `(query: string) => void` | — | 异步搜索（服务端答）：给了就总出搜索行、不在本地过滤，每次输入回调（防抖由调用方做），结果换进 `options` |
| `loading` | `boolean` | — | 搜索中：搜索行尾转圈，读屏报忙，不出「暂无选项」 |
| `status` | `ComboboxStatus` | — | 列表顶上的一行提示；给了 `action` 时可用 ↑↓ 落上去、⏎ 执行（重试） |
| `renderOption` | `(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element` | — | 自定义行内容，替换 leading / label / trailing；行高（至少 32）、内边距、当前行淡底和行尾勾仍由组合框给，行内文字加 `MENU_CURRENT_TEXT` |
| `rowHeight` | `(option: ComboboxOption) => number` | `32` | 自定义行的估高（pt），异步模式用来算列表会不会滚 @default 32 |
| `focusRef` | `(focus: () => void) => void` | — | 拿到「把键盘焦点放回列表（有搜索行时放回搜索行）」的函数：ComboboxPopover 键盘选中先把焦点交还触发器、onChange 不收（返回 false）时用它还回来 |
| `trigger` * | `JSX.Element \| ((open: () => boolean) => JSX.Element)` | — | 触发器（芯片、按钮、SelectTrigger）；按下开合。要跟着开合变（SelectTrigger 的 `expanded`）就传函数，收到开合状态 |
| `title` * | `string` | — | 触控端面板标题：字段名 |
| `disabled` | `boolean` | — |  |
| `block` | `boolean` | — | 触发器是整行（列表行、设置项）：触控端触发器撑满所在行，不按内容收窄；桌面 Popover 宿主本来就撑开 |
| `defaultOpen` | `boolean` | — | 挂上就展开（面板里唯一的必填选择，如转接对象）；桌面先量触发器再开，第一帧就是最终位置与宽度 |

\* 必填

### TouchComboboxSheet

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` * | `string` | — |  |
| `options` * | `readonly ComboboxOption[]` | — |  |
| `value` * | `readonly string[]` | — |  |
| `multiple` | `boolean` | — |  |
| `live` | `boolean` | — | 多选即时生效（筛选条件）：每勾一项就交一次，不出底部「清空 / 应用」，浮层不关；onChange 返回 false 时这一下不算（如超出上限）。 默认多选先落草稿、点「应用」才交（表单里的多选，改完一起提交） |
| `onChange` * | `(values: string[]) => boolean \| void` | — | 单选点一项即交；多选点「应用」才交（live 时每勾一项就交）。返回 false 时留在浮层（如超出上限） |
| `onDone` * | `(reason: 'select' \| 'cancel' \| 'tab') => void` | — | Tab 离开时保留正常焦点顺序，确认或取消时可把焦点交还给入口 |
| `searchPlaceholder` | `string` | — |  |
| `accessibilityLabel` | `string` | — |  |
| `anchorWidth` | `number` | — | 锚点宽度；给了 minWidth 时浮层取两者较大值，没给时取它与内容要的宽的较大值（远程搜索 / 加载中 / 没有选项时至少 220），最大 320（minWidth 超过 320 时以 minWidth 为准：自定义的宽行） |
| `minWidth` | `number` | — |  |
| `matchAnchor` | `boolean` | — | 选择框用（SelectMenu）：浮层与触发器同宽，内容放不下才按最长选项加宽（最大 320；触发器本身更宽时随触发器）。 不给时（筛选片这类窄锚点）按锚点与内容要的宽取大，不设固定下限 |
| `searchable` | `boolean` | — | 是否出搜索行；默认选项多于 10 个才出（小时、页大小这类纯数字列表传 false） |
| `leading` | `(value: string) => JSX.Element` | — | 行内 label 左侧（在线点、头像）；宽度由调用方给 |
| `leadingWidth` | `(value: string) => number` | `24` | 每行 leading 占的宽（含与文字的间距 8；该行不画 leading 时 0）：判断选项文字会不会被截断（截断才出全文提示）与估内容宽时用。 各行不同（按层级缩进的分类）时要给，不给时有 leading 的每行按 24（16 图标 + 8）算 @default 24 |
| `suffix` | `(value: string) => JSX.Element` | — | 紧跟在 label 文字后面的附加元素（不是状态点：状态点用选项的 tone，画在文字前面）；宽度由调用方给 |
| `trailing` | `(value: string) => JSX.Element` | — | 行内 label 右侧、行尾勾的左边（接待量、已满）；固定宽度 lane 由调用方给。里面的文字加 `MENU_CURRENT_TEXT`，当前行使用同一正文色 |
| `onSearch` | `(query: string) => void` | — | 异步搜索（服务端答）：给了就总出搜索行、不在本地过滤，每次输入回调（防抖由调用方做），结果换进 `options` |
| `loading` | `boolean` | — | 搜索中：搜索行尾转圈，读屏报忙，不出「暂无选项」 |
| `status` | `ComboboxStatus` | — | 列表顶上的一行提示；给了 `action` 时可用 ↑↓ 落上去、⏎ 执行（重试） |
| `renderOption` | `(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element` | — | 自定义行内容，替换 leading / label / trailing；行高（至少 32）、内边距、当前行淡底和行尾勾仍由组合框给，行内文字加 `MENU_CURRENT_TEXT` |
| `rowHeight` | `(option: ComboboxOption) => number` | `32` | 自定义行的估高（pt），异步模式用来算列表会不会滚 @default 32 |
| `focusRef` | `(focus: () => void) => void` | — | 拿到「把键盘焦点放回列表（有搜索行时放回搜索行）」的函数：ComboboxPopover 键盘选中先把焦点交还触发器、onChange 不收（返回 false）时用它还回来 |
| `open` * | `boolean` | — |  |
| `title` * | `string` | — | 面板标题：字段名 |

\* 必填

### TouchValueRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` | `string` | — |  |
| `label` * | `string` | — |  |
| `value` | `string` | — | 当前值；空时显示 placeholder（灰） |
| `placeholder` | `string` | — |  |
| `labelAccessory` | `JSX.Element` | — | 标签后的小标记（AI 回填） |
| `invalid` | `boolean` | — |  |
| `disabled` | `boolean` | — |  |
| `onPress` | `() => void` | — |  |

\* 必填

## 相关

- 选择 Select（select）
- 级联 Cascader（cascader）
- 筛选栏与条件 FilterBar / FilterChip（filter）
