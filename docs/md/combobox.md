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

### 手机加载与没填

没选时字段名换红字，组下面写清楚要做什么。点开时名单还没回来，先画几行骨架，到了再换成选项。

```tsx
import { View, signal } from 'nsh'
import { TouchValueRow, TouchComboboxSheet, TouchGroup } from 'nacre-ui'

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

type Client = { id: string; name: string }

export function ComboboxTouchLoading() {
  const open = signal(false)
  const loading = signal(false)
  const agent = signal<string[]>([])
  const title = () => '转给谁'
  let timer: ReturnType<typeof setTimeout> | undefined
  // 每次打开都重新取名单：坐席在不在线随时会变
  const show = () => {
    open.set(true)
    loading.set(true)
    clearTimeout(timer)
    timer = setTimeout(() => loading.set(false), 1200)
  }
  return <View>
    <TouchGroup hint={agent().length ? undefined : '选好坐席才能转接'}>
      <TouchValueRow testID="demo-touch-agent" invalid={!agent().length} label={title()} value={agents().find((a) => a.value === agent()[0])?.label}
        placeholder="请选择" onPress={show} />
    </TouchGroup>
    <TouchComboboxSheet testID="demo-touch-agents" open={open()} title={title()} searchable options={loading() ? [] : agents()} loading={loading()}
      value={agent()} onChange={(value) => agent.set(value)} onDone={() => open.set(false)} />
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
    trigger={<SelectTrigger class="w-60" accessibilityLabel={title()} placeholder={title()} value={channels().find((c) => c.value === value()[0])?.label} />} />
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

const pageSize = (n: string) => `${n} 条/页`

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

SelectMenu、ComboboxPopover 传 disabled 不再弹出，触发器自己也传 disabled 画禁用样式；为什么不能改写在字段下面。

```tsx
import { View } from 'nsh'
import { Field, SelectMenu, SelectTrigger, ComboboxPopover, TOUCH } from 'nacre-ui'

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

export function ComboboxDisabled() {
  const agent = '接待坐席'
  const channel = '渠道'
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-48'} label={agent} description="会话已结束，不能改坐席">
        <SelectMenu
          block
          testID="example-combobox-disabled"
          accessibilityLabel={agent}
          options={agents()}
          value="b"
          onChange={() => {}}
          disabled
          trigger={<SelectTrigger block value="陈智源" disabled accessibilityLabel={agent} />}
        />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-48'} label={channel} description="进线时已经确定，不能改">
        <ComboboxPopover
          block
          testID="example-combobox-popover-disabled"
          title={channel}
          accessibilityLabel={channel}
          options={channels()}
          value={['wechat']}
          onChange={() => {}}
          disabled
          trigger={<SelectTrigger block value="微信公众号" disabled accessibilityLabel={channel} />}
        />
      </Field>
    </View>
  )
}

type Client = { id: string; name: string }
```

### 加载中

名单还没回来时传 loading：打开后先画几行灰条，不写「暂无选项」；名单到了换进同一个浮层。点右边的按钮切换。

```tsx
import { View, signal } from 'nsh'
import { Button, SelectTrigger, ComboboxPopover } from 'nacre-ui'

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

export function ComboboxLoading() {
  const title = () => '转给谁'
  const value = signal<string[]>([])
  const loaded = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <ComboboxPopover
        testID="example-combobox-loading"
        title={title()}
        accessibilityLabel={title()}
        options={loaded() ? agents() : []}
        loading={!loaded()}
        value={value()}
        onChange={(values) => value.set(values)}
        trigger={<SelectTrigger class="w-48" placeholder="选坐席" value={agents().find((a) => a.value === value()[0])?.label} accessibilityLabel={title()} />}
      />
      <Button testID="example-combobox-loaded" variant="ghost" onPress={() => loaded.set(!loaded())}>
        {loaded() ? '重新加载' : '名单到了'}
      </Button>
    </View>
  )
}

type Client = { id: string; name: string }
```

### 服务端搜索

onSearch 让组合框不在本地过滤：每次输入回调，调用方防抖后请求，把结果换进 options；从打字那一刻起 loading 就是 true，搜索行尾转圈，上一次搜索的选项变淡、选不中，回车不会选错人。status 是列表顶上的一行提示（正在搜索、没有找到），带 action 的提示行可选，⏎ 执行（重试）、浮层不关。renderOption 画自定义行（命中词用 Highlight），当前行淡底与勾选的标记仍由组合框给。没输入时列「最近」分组。试试输入「陈」或「500」。

```tsx
import { View, signal } from 'nsh'
import { Combobox, Highlight, MENU_CURRENT_TEXT, Popover, SelectTrigger, TEXT_SIZE } from 'nacre-ui'

type Client = { id: string; name: string }

const directory = (): Client[] => [
  { id: '10000001', name: '陈思远' },
  { id: '10000002', name: '陈嘉怡' },
  { id: '10000003', name: 'Michael Wong' },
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
| ↑ ↓ | 在选项间移动（跳过禁用项）。选过的从那一项起；没选过的，第一下 ↓ 到第一项，↑ 到最后一项 |
| Return | 选中高亮项；单选随即收起 |
| Return（提示行） | 异步模式下落在带 action 的提示行上：执行（重试），浮层不关 |
| Esc | 有搜索词时先清空，再按收起 |
| Tab / ⇧Tab | 单选时收起并移走焦点 |

## 无障碍

- 列表的读屏名是 accessibilityLabel（字段名）；ComboboxPopover 的触发器读屏名是「字段名：当前值」。
- 选一个的在行尾打勾，选多个的左边是勾选框、没选的也画，不靠底色；浮层按最长的选项定宽，选项文字读得全。
- 异步模式搜索中读屏报忙；提示行是列表里的一项，读屏念出「正在搜索」「没有找到」。

## 该用 / 不该用

**该用**

- 超过 10 项出搜索行
- 选项写全称：浮层会按最长的一项加宽，最宽到窗口两边各留 8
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
| `testID` * | `string` | — | 列表的测试标识；多选的「清空」「应用」在它后面加 `-clear`、`-apply` |
| `options` * | `readonly ComboboxOption[]` | — | 按显示顺序排列的备选项 |
| `value` * | `readonly string[]` | — | 已选项的值，单选也传数组 |
| `multiple` | `boolean` | — | 多选：点一项打勾，浮层不关 |
| `live` | `boolean` | — | 多选即时生效（筛选条件）：每勾一项就交一次，不出底部「清空 / 应用」，浮层不关；onChange 返回 false 时这一下不算（如超出上限）。 默认多选先落草稿、点「应用」才交（表单里的多选，改完一起提交） |
| `onChange` * | `(values: string[]) => boolean \| void` | — | 单选点一项即交；多选点「应用」才交（live 时每勾一项就交）。返回 false 时留在浮层（如超出上限） |
| `onDone` * | `(reason: 'select' \| 'cancel' \| 'tab') => void` | — | Tab 离开时保留正常焦点顺序，确认或取消时可把焦点交还给入口 |
| `searchPlaceholder` | `string` | — | 搜索框的提示文字，默认「输入关键字搜索」 |
| `accessibilityLabel` | `string` | — | 字段名，读屏念列表和搜索框时用 |
| `anchorWidth` | `number` | — | 触发器的宽。没给 minWidth 时和内容要的宽取大：选项读得全，最宽到窗口两边各留 8（远程搜索、加载中、没有选项时至少 220） |
| `minWidth` | `number` | — | 调用方定好的宽：给了就不再按内容加宽，只和 anchorWidth 取大（那时最大 320） |
| `matchAnchor` | `boolean` | — | 和触发器同宽，有选项读不全才加宽；同时给了 minWidth 时它是下限 |
| `searchable` | `boolean` | — | 控制搜索行是否可见，默认在选项多于十个时显示（小时、页大小这类纯数字列表传 false） |
| `leading` | `(value: string) => JSX.Element` | — | 行内 label 左侧（在线点、头像）；宽度由调用方给 |
| `leadingWidth` | `(value: string) => number` | `24` | 每行 leading 占的宽（含与文字的间距 8；该行不画 leading 时 0）：判断选项文字会不会被截断（截断才出全文提示）与估内容宽时用。 各行不同（按层级缩进的分类）时要给，不给时有 leading 的每行按 24（16 图标 + 8）算 |
| `suffix` | `(value: string) => JSX.Element` | — | 紧跟在 label 文字后面的附加元素（不是状态点：状态点用选项的 tone，画在文字前面）；宽度由调用方给 |
| `trailing` | `(value: string) => JSX.Element` | — | 行内 label 右侧，单选时在行尾勾的左边（接待量、已满）；固定宽度 lane 由调用方给。里面的文字加 `MENU_CURRENT_TEXT`，当前行使用同一正文色 |
| `onSearch` | `(query: string) => void` | — | 异步搜索（服务端答）：给了就总出搜索行、不在本地过滤，每次输入回调（防抖由调用方做），结果换进 `options`。 打字的那一刻就把 `loading` 设成 true，别等防抖过了才设：中间这段时间，回车会选到上一次搜索的第一个 |
| `loading` | `boolean` | — | 选项还在路上：搜索行尾转圈，读屏报忙，不写「暂无选项」；一项都没有、也没给 status 时先画几行灰条。 远程搜索时上一次的选项留着，变淡、选不中，结果回来才换掉 |
| `status` | `ComboboxStatus` | — | 列表顶上的一行提示；给了 `action` 时可用 ↑↓ 落上去、⏎ 执行（重试），`loading` 时按不动 |
| `renderOption` | `(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element` | — | 自定义行内容，替换 leading / label / trailing；行高（至少 32）、内边距、当前行淡底和勾选的标记仍由组合框给，行内文字加 `MENU_CURRENT_TEXT` |
| `rowHeight` | `(option: ComboboxOption) => number` | `32` | 自定义行的估高（pt），异步模式用来算列表会不会滚 |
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
| `minWidth` | `number` | — | 触发器与浮层的最小宽；默认按内容（最长选项、搜索提示）定，两者同宽。内容超过 200 时触发器停在 200，浮层接着加宽到选项读得全，最宽到窗口两边各留 8 |
| `fitTrigger` | `boolean` | — | 触发器按最长选项留宽（默认 true）。触发器的宽已经由版面定死时（日期行里固定 84 宽的时间框）传 false： 触发器保持自己的宽，浮层比它宽出去的部分仍左沿对齐，放不下时照 dropdownFit 收窄或改右沿对齐 |
| `searchable` | `boolean` | — | 控制搜索行是否可见，默认在选项多于十个时显示。 |
| `placement` | `'top' \| 'bottom'` | — | 弹出方向，默认 bottom；贴着窗口底部的（分页）用 top |
| `disabled` | `boolean` | — | 禁用时不弹出（触发器自己负责禁用样式） |
| `block` | `boolean` | — | 触发器撑满所在行（表单里的整行选择框）；触发器也要传 block。浮层和它同宽，有选项读不全才加宽 |

\* 必填

### ComboboxPopover

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` * | `string` | — | 列表的测试标识；多选的「清空」「应用」在它后面加 `-clear`、`-apply` |
| `options` * | `readonly ComboboxOption[]` | — | 按显示顺序排列的备选项 |
| `value` * | `readonly string[]` | — | 已选项的值，单选也传数组 |
| `multiple` | `boolean` | — | 多选：点一项打勾，浮层不关 |
| `live` | `boolean` | — | 多选即时生效（筛选条件）：每勾一项就交一次，不出底部「清空 / 应用」，浮层不关；onChange 返回 false 时这一下不算（如超出上限）。 默认多选先落草稿、点「应用」才交（表单里的多选，改完一起提交） |
| `onChange` * | `(values: string[]) => boolean \| void` | — | 单选点一项即交；多选点「应用」才交（live 时每勾一项就交）。返回 false 时留在浮层（如超出上限） |
| `searchPlaceholder` | `string` | — | 搜索框的提示文字，默认「输入关键字搜索」 |
| `accessibilityLabel` | `string` | — | 字段名，读屏念列表和搜索框时用 |
| `searchable` | `boolean` | — | 控制搜索行是否可见，默认在选项多于十个时显示（小时、页大小这类纯数字列表传 false） |
| `leading` | `(value: string) => JSX.Element` | — | 行内 label 左侧（在线点、头像）；宽度由调用方给 |
| `leadingWidth` | `(value: string) => number` | `24` | 每行 leading 占的宽（含与文字的间距 8；该行不画 leading 时 0）：判断选项文字会不会被截断（截断才出全文提示）与估内容宽时用。 各行不同（按层级缩进的分类）时要给，不给时有 leading 的每行按 24（16 图标 + 8）算 |
| `suffix` | `(value: string) => JSX.Element` | — | 紧跟在 label 文字后面的附加元素（不是状态点：状态点用选项的 tone，画在文字前面）；宽度由调用方给 |
| `trailing` | `(value: string) => JSX.Element` | — | 行内 label 右侧，单选时在行尾勾的左边（接待量、已满）；固定宽度 lane 由调用方给。里面的文字加 `MENU_CURRENT_TEXT`，当前行使用同一正文色 |
| `onSearch` | `(query: string) => void` | — | 异步搜索（服务端答）：给了就总出搜索行、不在本地过滤，每次输入回调（防抖由调用方做），结果换进 `options`。 打字的那一刻就把 `loading` 设成 true，别等防抖过了才设：中间这段时间，回车会选到上一次搜索的第一个 |
| `loading` | `boolean` | — | 选项还在路上：搜索行尾转圈，读屏报忙，不写「暂无选项」；一项都没有、也没给 status 时先画几行灰条。 远程搜索时上一次的选项留着，变淡、选不中，结果回来才换掉 |
| `status` | `ComboboxStatus` | — | 列表顶上的一行提示；给了 `action` 时可用 ↑↓ 落上去、⏎ 执行（重试），`loading` 时按不动 |
| `renderOption` | `(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element` | — | 自定义行内容，替换 leading / label / trailing；行高（至少 32）、内边距、当前行淡底和勾选的标记仍由组合框给，行内文字加 `MENU_CURRENT_TEXT` |
| `rowHeight` | `(option: ComboboxOption) => number` | `32` | 自定义行的估高（pt），异步模式用来算列表会不会滚 |
| `focusRef` | `(focus: () => void) => void` | — | 拿到「把键盘焦点放回列表（有搜索行时放回搜索行）」的函数：ComboboxPopover 键盘选中先把焦点交还触发器、onChange 不收（返回 false）时用它还回来 |
| `trigger` * | `JSX.Element \| ((open: () => boolean) => JSX.Element)` | — | 触发器（芯片、按钮、SelectTrigger）；按下开合。要跟着开合变（SelectTrigger 的 `expanded`）就传函数，收到开合状态 |
| `title` * | `string` | — | 触控端面板标题：字段名 |
| `disabled` | `boolean` | — | 禁用时不弹出（触发器自己负责禁用样式） |
| `block` | `boolean` | — | 触发器是整行（列表行、设置项）：触控端触发器撑满所在行，不按内容收窄；桌面 Popover 宿主本来就撑开 |
| `defaultOpen` | `boolean` | — | 挂上就展开（面板里唯一的必填选择，如转接对象）；桌面先量触发器再开，第一帧就是最终位置与宽度 |

\* 必填

### TouchComboboxSheet

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` * | `string` | — | 列表的测试标识；多选的「清空」「应用」在它后面加 `-clear`、`-apply` |
| `options` * | `readonly ComboboxOption[]` | — | 按显示顺序排列的备选项 |
| `value` * | `readonly string[]` | — | 已选项的值，单选也传数组 |
| `multiple` | `boolean` | — | 多选：点一项打勾，浮层不关 |
| `live` | `boolean` | — | 多选即时生效（筛选条件）：每勾一项就交一次，不出底部「清空 / 应用」，浮层不关；onChange 返回 false 时这一下不算（如超出上限）。 默认多选先落草稿、点「应用」才交（表单里的多选，改完一起提交） |
| `onChange` * | `(values: string[]) => boolean \| void` | — | 单选点一项即交；多选点「应用」才交（live 时每勾一项就交）。返回 false 时留在浮层（如超出上限） |
| `onDone` * | `(reason: 'select' \| 'cancel' \| 'tab') => void` | — | Tab 离开时保留正常焦点顺序，确认或取消时可把焦点交还给入口 |
| `searchPlaceholder` | `string` | — | 搜索框的提示文字，默认「输入关键字搜索」 |
| `accessibilityLabel` | `string` | — | 字段名，读屏念列表和搜索框时用 |
| `anchorWidth` | `number` | — | 触发器的宽。没给 minWidth 时和内容要的宽取大：选项读得全，最宽到窗口两边各留 8（远程搜索、加载中、没有选项时至少 220） |
| `minWidth` | `number` | — | 调用方定好的宽：给了就不再按内容加宽，只和 anchorWidth 取大（那时最大 320） |
| `matchAnchor` | `boolean` | — | 和触发器同宽，有选项读不全才加宽；同时给了 minWidth 时它是下限 |
| `searchable` | `boolean` | — | 控制搜索行是否可见，默认在选项多于十个时显示（小时、页大小这类纯数字列表传 false） |
| `leading` | `(value: string) => JSX.Element` | — | 行内 label 左侧（在线点、头像）；宽度由调用方给 |
| `leadingWidth` | `(value: string) => number` | `24` | 每行 leading 占的宽（含与文字的间距 8；该行不画 leading 时 0）：判断选项文字会不会被截断（截断才出全文提示）与估内容宽时用。 各行不同（按层级缩进的分类）时要给，不给时有 leading 的每行按 24（16 图标 + 8）算 |
| `suffix` | `(value: string) => JSX.Element` | — | 紧跟在 label 文字后面的附加元素（不是状态点：状态点用选项的 tone，画在文字前面）；宽度由调用方给 |
| `trailing` | `(value: string) => JSX.Element` | — | 行内 label 右侧，单选时在行尾勾的左边（接待量、已满）；固定宽度 lane 由调用方给。里面的文字加 `MENU_CURRENT_TEXT`，当前行使用同一正文色 |
| `onSearch` | `(query: string) => void` | — | 异步搜索（服务端答）：给了就总出搜索行、不在本地过滤，每次输入回调（防抖由调用方做），结果换进 `options`。 打字的那一刻就把 `loading` 设成 true，别等防抖过了才设：中间这段时间，回车会选到上一次搜索的第一个 |
| `loading` | `boolean` | — | 选项还在路上：搜索行尾转圈，读屏报忙，不写「暂无选项」；一项都没有、也没给 status 时先画几行灰条。 远程搜索时上一次的选项留着，变淡、选不中，结果回来才换掉 |
| `status` | `ComboboxStatus` | — | 列表顶上的一行提示；给了 `action` 时可用 ↑↓ 落上去、⏎ 执行（重试），`loading` 时按不动 |
| `renderOption` | `(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element` | — | 自定义行内容，替换 leading / label / trailing；行高（至少 32）、内边距、当前行淡底和勾选的标记仍由组合框给，行内文字加 `MENU_CURRENT_TEXT` |
| `rowHeight` | `(option: ComboboxOption) => number` | `32` | 自定义行的估高（pt），异步模式用来算列表会不会滚 |
| `focusRef` | `(focus: () => void) => void` | — | 拿到「把键盘焦点放回列表（有搜索行时放回搜索行）」的函数：ComboboxPopover 键盘选中先把焦点交还触发器、onChange 不收（返回 false）时用它还回来 |
| `open` * | `boolean` | — | 面板开着没有，由调用方保管；在 `onDone` 里改成 false |
| `title` * | `string` | — | 面板标题：字段名 |
| `spokenLabel` | `(value: string) => string \| undefined` | — | 某一项的读屏名，要比看得见的字多念一点时给；不给就念选项文字 |

\* 必填

### TouchValueRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` | `string` | — | 测试用的标识，挂在整行上 |
| `label` * | `string` | — | 字段名，写在行首；读屏念「字段名：当前值」 |
| `value` | `string` | — | 当前值；空时显示 placeholder（灰） |
| `placeholder` | `string` | — | 没有值时行尾的灰字（「请选择」） |
| `labelAccessory` | `JSX.Element` | — | 标签后的小标记（AI 回填） |
| `invalid` | `boolean` | — | 没填或填错：字段名换红字，读屏报「无效」。要改什么写在这一组下面（`TouchGroup` 的 `hint`） |
| `disabled` | `boolean` | — | 现在不能改：内容变淡，点不开。在旁边写明原因 |
| `onPress` | `() => void` | — | 点这一行时调用，在这里打开选择面板。不给就是只读的一行，没有箭头 |

\* 必填

## 相关

- 选择 Select（select）
- 级联 Cascader（cascader）
- 筛选栏与条件 FilterBar / FilterChip（filter）
