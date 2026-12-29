# 底部面板 TouchSheet

> 在手机底部展开一块临时操作区域。标题和搜索框固定在顶部，结果列表可滚动，选项行和底部安全区共用面板材质，行间用内缩细线分隔。

状态：experimental，组件：TouchSheet、TouchSheetFrame、TouchPageSheet、TouchSearchField、TouchTrigger

## 引入

```tsx
import { TouchSheet, TouchSheetFrame, TouchPageSheet, TouchSearchField, TouchTrigger } from 'nacre-ui'
```

## 搜索并选择

点按语言字段，输入关键词筛选语言。点选结果后收起面板并更新字段；选过以后右上角可以清空。

```tsx
import { Text, View, signal } from 'nsh'
import { SelectTrigger, TEXT_SIZE, TouchGroup, TouchRow, TouchSearchField, TouchSheet, TouchTrigger } from 'nacre-ui'

export function TouchSheetSearch() {
  const open = signal(false)
  const query = signal('')
  const value = signal('')
  const title = () => '语言'
  const languages = ['English', '日本語', '简体中文']
  const matched = () => languages.filter((name) => name.toLowerCase().includes(query().trim().toLowerCase()))
  const pick = (name: string) => { value.set(name); open.set(false) }
  return <View class="flex-row">
    <TouchTrigger testID="demo-touch-sheet-trigger" accessibilityLabel={value() ? `${title()}：${value()}` : title()} expanded={open()} onPress={() => { query.set(''); open.set(true) }}>
      <SelectTrigger accessibilityLabel={title()} placeholder={title()} value={value()} expanded={open()} />
    </TouchTrigger>
    <TouchSheet testID="demo-touch-sheet" open={open()} title={title()} contentHeight={156} onClose={() => open.set(false)}
      left={{ label: '取消', onPress: () => open.set(false) }}
      right={value() ? { label: '清空', testID: 'demo-touch-sheet-clear', onPress: () => pick('') } : undefined}
      top={<TouchSearchField testID="demo-touch-sheet-search" accessibilityLabel="搜索语言" placeholder="搜索语言" value={query()} onChange={(v) => query.set(v)} />}>
      <If when={matched().length > 0} else={<Text class={`px-4 py-8 text-center ${TEXT_SIZE.body} text-muted-foreground`}>没有找到</Text>}>
        <TouchGroup><Each of={matched()} key={(name) => name}>
          {(name) => <TouchRow label={name()} checked={name() === value()} onPress={() => pick(name())} />}
        </Each></TouchGroup>
      </If>
    </TouchSheet>
  </View>
}

function Search(props: { size?: 'sm' | 'md'; surface?: 'secondary' | 'card' | 'glass'; testID?: string; text?: string; loading?: boolean; invalid?: boolean; readOnly?: boolean; disabled?: boolean }) {
  const text = signal(props.text ?? '')
  const name = () => '搜索客户'
  return <TouchSearchField testID={props.testID} size={props.size} surface={props.surface} loading={props.loading} invalid={props.invalid} readOnly={props.readOnly} disabled={props.disabled}
    accessibilityLabel={name()} placeholder={name()} value={text()} onChange={(next) => text.set(next)} />
}
```

## 示例

### 长列表加底部确定

内容比屏幕长时面板最高到屏高的 85%，中间滚动。right 标了 primary 就排到底部当确认按钮，footer 是它左边的次要操作。勾选只改草稿，点「确定」才交。

```tsx
import { View, signal } from 'nsh'
import { Button, TouchGroup, TouchRow, TouchSheet } from 'nacre-ui'

const labels = () => [
  { value: 'vip', label: 'VIP 客户' },
  { value: 'new', label: '新客户' },
  { value: 'follow', label: '待回访' },
  { value: 'complaint', label: '有投诉倾向' },
  { value: 'deposit', label: '入金未到账' },
  { value: 'withdraw', label: '出金咨询' },
  { value: 'kyc', label: '开户资料待补' },
  { value: 'password', label: '忘记密码' },
  { value: 'fee', label: '费用疑问' },
  { value: 'corporate', label: '公司行动' },
  { value: 'transfer', label: '转仓' },
  { value: 'tax', label: '税务文件' },
  { value: 'app', label: 'App 闪退' },
  { value: 'other', label: '其他' },
]

export function TouchSheetConfirm() {
  const open = signal(false)
  const saved = signal<string[]>(['vip', 'deposit'])
  const draft = signal<string[]>([])
  const title = () => '会话标签'
  const toggle = (value: string) => draft.set(draft().includes(value) ? draft().filter((v) => v !== value) : [...draft(), value])
  return <View class="flex-row">
    <Button testID="demo-touch-confirm-open" onPress={() => { draft.set(saved()); open.set(true) }}>{`${title()} ${saved().length}`}</Button>
    <TouchSheet testID="demo-touch-confirm" open={open()} title={title()} contentHeight={labels().length * 52} onClose={() => open.set(false)}
      left={{ label: '取消', onPress: () => open.set(false) }}
      footer={{ label: '清空', testID: 'demo-touch-confirm-clear', disabled: !draft().length, onPress: () => draft.set([]) }}
      right={{ label: '确定', testID: 'demo-touch-confirm-done', primary: true, onPress: () => { saved.set(draft()); open.set(false) } }}>
      <TouchGroup><Each of={labels()} key={(item) => item.value}>
        {(item) => <TouchRow testID={`demo-touch-confirm-${item().value}`} label={item().label} checkRole="checkbox" checked={draft().includes(item().value)} onPress={() => toggle(item().value)} />}
      </Each></TouchGroup>
    </TouchSheet>
  </View>
}
```

### 两档高度

TouchSheetFrame 只给面、遮罩和拖拽条，标题和滚动区自己排。detents 给几档，拖面板或按拖拽条换档。面板按最高一档排版，停在半屏时下半截在屏幕外，滚动区的高要跟着档位走，不然最后几行滚不出来。

```tsx
import { Scroll, Text, View, safeArea, signal, windowSize } from 'nsh'
import type { SheetDetent } from 'nsh/base'
import { Button, TouchGroup, TouchRow, TouchSheetFrame } from 'nacre-ui'

const labels = () => [
  { value: 'vip', label: 'VIP 客户' },
  { value: 'new', label: '新客户' },
  { value: 'follow', label: '待回访' },
  { value: 'complaint', label: '有投诉倾向' },
  { value: 'deposit', label: '入金未到账' },
  { value: 'withdraw', label: '出金咨询' },
  { value: 'kyc', label: '开户资料待补' },
  { value: 'password', label: '忘记密码' },
  { value: 'fee', label: '费用疑问' },
  { value: 'corporate', label: '公司行动' },
  { value: 'transfer', label: '转仓' },
  { value: 'tax', label: '税务文件' },
  { value: 'app', label: 'App 闪退' },
  { value: 'other', label: '其他' },
]

export function TouchSheetDetents() {
  const HALF: SheetDetent = { fraction: 0.5 }
  const HEAD = 52
  const GRABBER = 20
  const open = signal(false)
  const detent = signal<SheetDetent>(HALF)
  const title = () => '会话标签'
  // 面板按最高的一档排版，停在半屏时下半截在屏幕外：滚动区的高跟着档位走，最后一行才滚得出来
  const room = () => (windowSize().height - safeArea().top) * (detent() === 'large' ? 1 : 0.5) - HEAD - GRABBER
  return <View class="flex-row">
    <Button testID="demo-touch-frame-open" expanded={open()} onPress={() => { detent.set(HALF); open.set(true) }}>{title()}</Button>
    <TouchSheetFrame title={title()} open={open()} onOpenChange={open.set} detents={[HALF, 'large']} detent={detent()} onDetentChange={detent.set} grabber>
      <View testID="demo-touch-frame">
        <View class="px-4 items-center justify-center" style={{ height: HEAD }}>
          <Text role="header" class="text-m-title font-semibold text-foreground">{title()}</Text>
        </View>
        <Scroll testID="demo-touch-frame-body" style={{ height: room() }}>
          <View style={{ paddingBottom: safeArea().bottom }}>
            <TouchGroup><Each of={labels()} key={(item) => item.value}>{(item) => <TouchRow label={item().label} />}</Each></TouchGroup>
          </View>
        </Scroll>
      </View>
    </TouchSheetFrame>
  </View>
}
```

### 带顶栏的表单弹层

点按「写备注」打开弹层，左上取消、右上完成。iOS 是系统弹层，抓手、圆角、下滑关闭和键盘避让由系统处理，顶栏是系统导航栏的关闭钮与完成钮；Android 是组件库绘制的面板。没填内容时完成不可点。

```tsx
import { View, signal } from 'nsh'
import { Button, TextField, TouchPageSheet } from 'nacre-ui'

export function TouchPageSheetForm() {
  const open = signal(false)
  const note = signal('')
  const saved = signal('')
  return <View class="flex-row">
    <Button onPress={() => { note.set(saved()); open.set(true) }}>写备注</Button>
    <TouchPageSheet testID="demo-touch-page-sheet" open={open()} onOpenChange={(next) => open.set(next)} title="备注"
      left={{ label: '取消', onPress: () => open.set(false) }}
      right={{ label: '完成', primary: true, disabled: note().trim() === '', onPress: () => { saved.set(note()); open.set(false) } }}>
      <View class="pt-2 px-4">
        <TextField multiline size="lg" height={96} autoFocus accessibilityLabel="备注" value={note()} onChange={(v) => note.set(v)} />
      </View>
    </TouchPageSheet>
  </View>
}
```

### 两档高度，推入下一页

先停在半屏，往上拖到全高。点一条记录推入详情，左上返回或者右滑回到列表；调用方在 onPop 里去掉最上面一页。

```tsx
import { Scroll, Text, View, signal } from 'nsh'
import type { SheetDetent } from 'nsh/base'
import { Button, TEXT_SIZE, TouchGroup, TouchPageSheet, TouchRow } from 'nacre-ui'
import type { TouchSheetPage } from 'nacre-ui'

const records = () => [
  { id: 'deposit', title: '入金两天没到账', time: '12-03 14:20', summary: '客户从招商银行转了 50,000 港元，网银显示成功。已经登记，等财务核对。' },
  { id: 'password', title: '登录密码忘了', time: '11-28 09:41', summary: '核对过身份，已经发重置链接。客户当场改好，能正常登录。' },
  { id: 'transfer', title: '想把股票转进来', time: '11-15 18:05', summary: '说明了转仓要的表格和时间，客户回去准备资料。' },
]

export function TouchPageSheetPages() {
  const open = signal(false)
  const detent = signal<SheetDetent>('medium')
  const pages = signal<TouchSheetPage[]>([])
  const push = (id: string) => {
    const record = records().find((item) => item.id === id)!
    pages.set([{
      key: id,
      title: '来访详情',
      testID: `demo-touch-pages-${id}`,
      render: () => (
        <View class="px-4 pt-2 gap-2">
          <Text class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{record.title}</Text>
          <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>{record.time}</Text>
          <Text class={`${TEXT_SIZE.body} text-foreground`}>{record.summary}</Text>
        </View>
      ),
    }])
  }
  return <View class="flex-row">
    <Button testID="demo-touch-pages-open" onPress={() => { pages.set([]); detent.set('medium'); open.set(true) }}>来访记录</Button>
    <TouchPageSheet testID="demo-touch-pages" open={open()} onOpenChange={(next) => open.set(next)} title="来访记录"
      detents={['medium', 'large']} detent={detent()} onDetentChange={(next) => detent.set(next)}
      left={{ label: '关闭', testID: 'demo-touch-pages-close', onPress: () => open.set(false) }}
      pages={pages()} onPop={() => pages.set(pages().slice(0, -1))} back={{ label: '返回', testID: 'demo-touch-pages-back' }}>
      <Scroll class="flex-1">
        <TouchGroup><Each of={records()} key={(record) => record.id}>
          {(record) => <TouchRow testID={`demo-touch-pages-row-${record().id}`} label={record().title} description={record().time} chevron onPress={() => push(record().id)} />}
        </Each></TouchGroup>
      </Scroll>
    </TouchPageSheet>
  </View>
}
```

### 触发器

点按落在外层，里面的 SelectTrigger 跟着变色、变淡。按内容定宽的要放在横排里，不然右边的空白也能点开；放在表单里传 block 撑满一行。

```tsx
import { View } from 'nsh'
import { Field, SelectTrigger, TouchTrigger } from 'nacre-ui'

export function TouchTriggerStates() {
  const title = () => '语言'
  const chosen = '简体中文'
  const name = () => `${title()}：${chosen}`
  return <View class="gap-4">
    <Field label={title()}>
      <View class="flex-row">
        <TouchTrigger accessibilityLabel={name()} onPress={() => {}}><SelectTrigger accessibilityLabel={title()} value={chosen} /></TouchTrigger>
      </View>
    </Field>
    <Field label={title()} description="跟随系统设置，不能单独改">
      <View class="flex-row">
        <TouchTrigger testID="demo-touch-trigger-disabled" disabled accessibilityLabel={name()} onPress={() => {}}><SelectTrigger accessibilityLabel={title()} value={chosen} /></TouchTrigger>
      </View>
    </Field>
    <Field label={title()} description="block：撑满一行，用在表单里">
      <View class="flex-row">
        <TouchTrigger block accessibilityLabel={name()} onPress={() => {}}><SelectTrigger block accessibilityLabel={title()} value={chosen} /></TouchTrigger>
      </View>
    </Field>
  </View>
}
```

### 搜索框的底和高

白底的列表顶上用默认的浅灰，灰底的页面用 card，玻璃顶栏里用 glass。sm 36 高用在面板和列表里，md 44 高给专门的搜索页。

```tsx
import { View, signal } from 'nsh'
import { TouchSearchField } from 'nacre-ui'

function Search(props: { size?: 'sm' | 'md'; surface?: 'secondary' | 'card' | 'glass'; testID?: string; text?: string; loading?: boolean; invalid?: boolean; readOnly?: boolean; disabled?: boolean }) {
  const text = signal(props.text ?? '')
  const name = () => '搜索客户'
  return <TouchSearchField testID={props.testID} size={props.size} surface={props.surface} loading={props.loading} invalid={props.invalid} readOnly={props.readOnly} disabled={props.disabled}
    accessibilityLabel={name()} placeholder={name()} value={text()} onChange={(next) => text.set(next)} />
}

export function TouchSearchFieldSurfaces() {
  return <View class="rounded-xl overflow-hidden">
    <View class="p-4 gap-3 bg-card"><Search /><Search size="md" /></View>
    <View class="p-4 gap-3 bg-grouped"><Search surface="card" /><Search surface="card" size="md" /></View>
    <View class="p-4 gap-3 bg-grouped"><Search surface="glass" /><Search surface="glass" size="md" /></View>
  </View>
}
```

### 搜索框的状态

等服务端返回时传 loading，清除钮前面转圈。禁用时点不进去，只读时去掉底色和占位字，搜索词照样能复制。

```tsx
import { View, signal } from 'nsh'
import { Field, TouchSearchField } from 'nacre-ui'

function Search(props: { size?: 'sm' | 'md'; surface?: 'secondary' | 'card' | 'glass'; testID?: string; text?: string; loading?: boolean; invalid?: boolean; readOnly?: boolean; disabled?: boolean }) {
  const text = signal(props.text ?? '')
  const name = () => '搜索客户'
  return <TouchSearchField testID={props.testID} size={props.size} surface={props.surface} loading={props.loading} invalid={props.invalid} readOnly={props.readOnly} disabled={props.disabled}
    accessibilityLabel={name()} placeholder={name()} value={text()} onChange={(next) => text.set(next)} />
}

export function TouchSearchFieldStates() {
  const customer = '林嘉怡'
  return <View class="gap-4">
    <Field label="正在搜"><Search testID="demo-touch-search-loading" text={customer} loading /></Field>
    <Field label="出错" error="至少输入 2 个字"><Search testID="demo-touch-search-invalid" text="林" invalid /></Field>
    <Field label="禁用" description="先选择日期范围"><Search testID="demo-touch-search-disabled" text={customer} disabled /></Field>
    <Field label="只读"><Search testID="demo-touch-search-readonly" text={customer} readOnly /></Field>
    <Field label="只读，没填"><Search testID="demo-touch-search-readonly-empty" readOnly /></Field>
  </View>
}
```

## 无障碍

- TouchTrigger 的 accessibilityLabel 写字段名和当前值，expanded 跟随面板开合。
- TouchSheet 的 title 是面板的读屏名称。
- TouchSearchField 的 accessibilityLabel 写搜什么，不给时读「搜索」；占位字不算名字。
- TouchPageSheet 的 left、right 用 label 作读屏名称；iOS 的系统关闭钮与完成钮也读这个名字。

## 该用 / 不该用

**该用**

- 把搜索框传给 top，让列表滚动时仍能输入
- 在 onClose 中更新打开状态
- 需要停靠档位、自定义顶栏或多步确认时用 TouchSheetFrame，并按档位安排滚动视口
- 「取消 / 标题 / 确认」式的表单弹层用 TouchPageSheet，iOS 自动换成系统弹层与系统顶栏
- 弹层里要推入下一页（列表 → 详情）时给 TouchPageSheet 传 detents 与 pages，在 onPop 里去掉最上面一页；iOS 走系统导航栈，有系统返回钮与右滑返回，Android 返回键先退页再关弹层

**不该用**

- 用底部面板代替桌面的确认对话框
- 为普通选值重写 SelectMenu 或 ComboboxPopover 已有的交互

## API

### TouchSheet

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` * | `boolean` | — | 面板开着没有，由调用方保管 |
| `onClose` * | `() => void` | — | 点关闭、点遮罩、往下滑或按返回键时调用，在这里把 `open` 改成 false |
| `title` * | `string` | — | 面板标题，居中显示，也是面板和拖拽条的读屏名。选值的写字段名 |
| `testID` | `string` | — | 测试用的标识，挂在面板内容上；滚动区是 `${testID}-body` |
| `left` | `TouchSheetAction` | — | 左上角的操作：取消，或者进了下一级时的返回（`back`）。不给或者是返回时，顶上有拖拽条 |
| `right` | `TouchSheetAction` | — | 右上角的操作（「清空」）。标了 `primary` 的改到面板底部，当确认按钮 |
| `footer` | `TouchSheetAction` | — | 底部确认按钮左边的次要操作（多选的「清空」）；只在 right 是 primary 时出现 |
| `top` | `JSX.Element` | — | 列表上方固定不滚的一行（搜索框） |
| `contentHeight` * | `number` | — | 首次显示时的列表高度估算。布局完成后使用实际内容高度，整张面板最高为屏高的 85%。 |
| `children` | `JSX.Element` | — | 可以滚动的那一段，一般是 `TouchGroup` 加 `TouchRow`；左右内边距由里面的行自己带 |

\* 必填

### TouchSheetFrame

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` * | `boolean` | — | 面板开着没有，由调用方保管 |
| `onOpenChange` * | `(open: boolean) => void` | — | 用户往下滑、点遮罩或按返回键时调用，收到新的开合状态 |
| `title` * | `string` | — | 面板与拖拽条的读屏名称 |
| `detents` | `SheetDetent[]` | — | 省略时按内容定高。多档时内容按最大档位布局，调用方安排各档位的滚动视口。 |
| `detent` | `SheetDetent` | — | 现在停在哪一档，由调用方保管。只有一档或按内容定高时不用给 |
| `onDetentChange` | `(detent: SheetDetent) => void` | — | 用户拖到另一档，或者读屏在拖拽条上换档时调用 |
| `grabber` | `boolean` | — | 顶上画拖拽条。面板里有关闭或取消时可以不画，往下滑照样能关 |
| `children` | `JSX.Element` | — | 面板内容，连顶栏、滚动区和底部安全区一起由调用方排 |

\* 必填

### TouchPageSheet

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` * | `boolean` | — | 弹层开着没有，由调用方保管 |
| `onOpenChange` * | `(open: boolean) => void` | — | 用户往下滑、点遮罩或按返回键时调用，收到新的开合状态。顶栏的取消、完成要在各自的 `onPress` 里关 |
| `title` * | `string` | — | 根页顶栏标题，也是弹层的读屏名称 |
| `left` | `TouchNavigationAction` | — | 根页左上操作。iOS 画成系统的关闭钮（玻璃圆钮 ✕），读屏名称是 label |
| `right` | `TouchNavigationAction` | — | 根页右上操作。primary 在 iOS 画成系统的完成钮（主题色 ✓），否则是文字钮 |
| `rootHeader` | `boolean` | — | 根页不要顶栏（根页自己画标题区，如客户资料的身份区与分段）；推入页照常有顶栏 |
| `pages` | `readonly TouchSheetPage[]` | — | 压在根页上的推入页，从下到上，要配合 detents（按内容定高的弹层不推页）。用户返回（左上返回、右滑）时调 onPop，由调用方去掉最上面一页 |
| `onPop` | `() => void` | — | 用户从推入页返回时调用，退几层调几次，每次去掉 `pages` 里最上面一页。不给就回不去：左上不出返回钮，右滑和返回键也不退页、不关弹层 |
| `back` | `{ label: string; testID?: string }` | — | 推入页左上返回钮的读屏名称与 testID（iOS 是系统返回钮，用系统的名称）。不给或留空时读「返回」 |
| `detents` | `SheetDetent[]` | — | 停靠档位；省略时按内容定高 |
| `detent` | `SheetDetent` | — | 现在停在哪一档，由调用方保管；按内容定高时不用给 |
| `onDetentChange` | `(detent: SheetDetent) => void` | — | 用户拖到另一档时调用 |
| `insetGroups` | `boolean` | — | 内容是页面式的圆角分组（iOS inset grouped，如客户资料）：组件库的列表、搜索框、输入框按页面画，不平铺在弹层材质上。 默认 false：选择面板、表单弹层里的列表与输入框平铺在弹层材质上（同 TouchSheet） |
| `surfaceClass` | `string` | — | 内容区与顶栏的底色（两端一致），默认 bg-card |
| `dismissible` | `boolean` | — | false 时下滑、点遮罩、返回键都不关弹层（如提交进行中），默认 true |
| `overlay` | `JSX.Element` | — | 盖在所有页之上的层（提示条、图片查看器） |
| `testID` | `string` | — | 测试用的标识，挂在弹层内容上 |
| `children` | `JSX.Element` | — | 根页内容。没给 `detents` 时弹层跟着它的高走 |

\* 必填

### TouchSearchField

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `string` | — | 搜索词，由调用方保管 |
| `onChange` * | `(value: string) => void` | — | 搜索词变了时调用（打字、清空） |
| `testID` | `string` | — | 测试用的标识，挂在输入框上；清除钮是 `${testID}-clear` |
| `placeholder` | `string` | — | 没有字时的灰字，写搜什么（「搜索会话」），不给时是「搜索」 |
| `accessibilityLabel` | `string` | — | 读屏名，写搜什么。不给时是「搜索」，占位字不算名字 |
| `inputRef` | `(node: InputRef) => void` | — | 拿到原生输入框，用来聚焦或收起键盘 |
| `autoFocus` | `boolean` | — | 出现时就聚焦并弹出键盘（专门的搜索页）；面板里的搜索框不要设，免得一打开就顶起键盘 |
| `onFocus` | `() => void` | — | 光标进来时调用（会话列表把标题收起来） |
| `onBlur` | `() => void` | — | 光标离开时调用 |
| `surface` | `'secondary' \| 'card' \| 'glass'` | — | 页面底为 plane 时可用 card 加强对比；`glass` 是浮在内容上的玻璃胶囊（iOS 26 Liquid Glass，更早的系统退回半透明底 + 模糊），用在玻璃顶栏里。选择面板里的搜索框跟随面板材质。 |
| `size` | `'sm' \| 'md'` | `'sm'` | 高度档：`sm` 36 用在面板和列表里；`md` 44 给整页搜索的顶栏（专门的搜索页，框是这一屏的主角） |
| `loading` | `boolean` | — | 正在搜（结果由服务端返回）：清除钮前面转圈，读屏报忙；搜索词照样能改 |
| `disabled` | `boolean` | — | 现在还不能搜：整个框降到 40%，点不进去，没有清除钮。原因写在旁边 |
| `readOnly` | `boolean` | — | 只读：没有底、占位字和清除钮，搜索词不变淡，能选中、能复制；没有搜索词时写「未填写」 |
| `invalid` | `boolean` | — | 搜索词不对（少于 2 个字、格式不对）：描红边，读屏报「无效」。怎么改写在旁边 |
| `class` | `string` | — | 只放布局：宽度、外边距、flex |

\* 必填

### TouchTrigger

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `onPress` * | `() => void` | — | 点一下时调用，在这里打开面板 |
| `accessibilityLabel` | `string` | — | 读屏名，写「字段：当前值」。给了以后外层就是读屏上的那一颗按钮，里面的触发器不再单独念 |
| `label` | `string` | — | 旧名，改用 `accessibilityLabel`；两个都给时以 `accessibilityLabel` 为准。 |
| `expanded` | `boolean` | — | 面板开着没有，读屏念「已展开」「已收起」 |
| `disabled` | `boolean` | — | 点不开，读屏报禁用。里面的 `SelectTrigger` 跟着变淡；自己画的触发器要自己变淡。在旁边写明原因 |
| `block` | `boolean` | — | 撑满所在的一行（表单字段）。不给时按内容定宽，要放在横排里，放在竖排里会撑满 |
| `testID` | `string` | — | 测试用的标识，挂在外层 |
| `class` | `string` | — | 只放布局：宽度、外边距、flex、self |
| `viewRef` | `(node: ViewRef) => void` | — | 拿到外层节点，面板关掉以后把焦点还给它 |
| `children` | `JSX.Element` | — | 触发器：`SelectTrigger`、筛选芯片，或者自己画的一行 |

\* 必填

## 相关

- 对话框 Dialog（dialog）
- 选择 Select（select）
- 组合框 Combobox（combobox）
