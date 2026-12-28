# 搜索框 SearchField

> 放大镜 + 输入 + 有字时的清除钮。只给 onChange 是即时过滤；给 onCommit 是提交式（回车、清空时提交，走服务端）。需要在几个字段间切换时，参见筛选栏的 KeywordSearch。

状态：stable，组件：SearchField

## 引入

```tsx
import { SearchField } from 'nacre-ui'
```

## 用法

```tsx
import { Text, View, signal } from 'nsh'
import { SearchField, TEXT_SIZE, TOUCH } from 'nacre-ui'

const sessions = () => [
  '林嘉怡',
  '陈智源',
  '周可欣',
  'Michael Wong',
]

export function SearchFieldUsage() {
  const SESSIONS = sessions()
  const keyword = signal('')
  const matched = () => SESSIONS.filter((name) => name.toLowerCase().includes(keyword().trim().toLowerCase()))
  return (
    <View class={TOUCH ? 'w-full gap-2' : 'w-60 max-w-full gap-2'}>
      <SearchField testID="search-field-usage" value={keyword()} onChange={(value) => keyword.set(value)} placeholder="搜索会话" />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{matched().join('、') || '没有匹配的会话'}</Text>
    </View>
  )
}
```

## 示例

### 提交式

onCommit 在回车、点清除、删空时触发，值已去掉首尾空格；适合请求服务端的搜索。

手机：onCommit 在键盘上点搜索、点清除、删空时触发，值已去掉首尾空格；适合请求服务端的搜索。

```tsx
import { Text, View, signal } from 'nsh'
import { SearchField, TEXT_SIZE, TOUCH, EMPTY_VALUE } from 'nacre-ui'

export function SearchFieldCommit() {
  const keyword = signal('')
  const committed = signal('')
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <SearchField
        class={TOUCH ? 'w-full' : 'w-55 max-w-full'}
        value={keyword()}
        onChange={(value) => keyword.set(value)}
        onCommit={(value) => committed.set(value)}
        placeholder={TOUCH ? 'ID 或手机号' : '客户 ID 或手机号'}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`已提交：${committed() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### 尺寸

xs 24 / sm 28（默认）/ md 32 / lg 36，与 TextField 同一套；独立成条（查找栏）用 md。

手机：手机默认高度为 xs 28 / sm 36 / md 44 / lg 50，圆角和内边距跟随同档输入框。可见高度小于 44 时自动补足点击区。

```tsx
import { View } from 'nsh'
import { SearchField, TOUCH } from 'nacre-ui'

export function SearchFieldSizes() {
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <SearchField class={TOUCH ? 'w-full' : 'w-55 max-w-full'} size={size} value="" onChange={() => {}} placeholder="搜索" accessibilityLabel={`搜索 ${size}`} />
      ))}
    </View>
  )
}
```

### 无边（栏顶）

variant="filled" 是无描边的淡灰井，放在会话列表这类侧栏式列表栏的顶部（macOS 信息、邮件的侧栏搜索框）；工具条、表单里仍用默认的 outline。聚焦时两者一样出焦点环。

```tsx
import { View, signal } from 'nsh'
import { SearchField, TOUCH } from 'nacre-ui'

export function SearchFieldFilled() {
  const keyword = signal('林嘉怡')
  return (
    <View class={TOUCH ? 'w-full' : 'w-72 max-w-full'}>
      <SearchField variant="filled" value={keyword()} onChange={(value) => keyword.set(value)} />
    </View>
  )
}
```

### 出错、只读、禁用

放进 Field，标签就是读屏名，error 写怎么改。出错描边变红；只读没有框和清除钮，词还能选中、复制；禁用降到 40%，不进 Tab 顺序，原因写在旁边。

```tsx
import { View, signal } from 'nsh'
import { Field, SearchField, TOUCH } from 'nacre-ui'

export function SearchFieldStates() {
  const short = signal('林')
  const width = TOUCH ? 'w-full' : 'w-55 max-w-full'
  const tooShort = () => short().trim().length === 1
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field class={width} label="客户姓名" error={tooShort() ? '至少输入 2 个字' : null}>
        <SearchField testID="search-states-invalid" invalid={tooShort()} value={short()} onChange={(value) => short.set(value)} />
      </Field>
      <Field class={width} label="共享的搜索" description="由主管保存，不能改">
        <SearchField testID="search-states-readonly" readOnly value="入金未到账" onChange={() => {}} />
      </Field>
      <Field class={width} label="通话记录" description="先选择日期范围">
        <SearchField testID="search-states-disabled" disabled value="林嘉怡" onChange={() => {}} />
      </Field>
    </View>
  )
}
```

### 按字段搜索

KeywordSearch 把几个文本字段合成一个框，左侧切换搜哪个字段；回车、清空时交出整份筛选值。

手机：KeywordSearch 把几个文本字段合成一个框，左侧切换搜哪个字段；键盘上点搜索或清空时交出整份筛选值。

```tsx
import { Text, View, signal } from 'nsh'
import { KeywordSearch, TEXT_SIZE } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'

const fields = (): FilterField[] => [
  { key: 'customer', label: '客户 ID', type: 'text' },
  { key: 'phone', label: '手机号', type: 'int' },
]

export function SearchFieldKeyword() {
  const field = signal('customer')
  const values = signal<FilterValues>({})
  const colon = '：'
  const query = () => fields().filter(({ key }) => values()[key]).map(({ key, label }) => `${label}${colon}${values()[key]}`).join('')
  return (
    <View class="gap-2">
      <KeywordSearch fields={fields()} field={field()} onField={(key) => field.set(key)} values={values()} onSearch={(next) => values.set(next)} />
      <Text testID="search-keyword-query" class={`${TEXT_SIZE.small} text-muted-foreground`}>{query() || '还没搜，输入后按回车'}</Text>
    </View>
  )
}
```

### ↓ 交给列表

onArrowDown 在焦点在框里按 ↓ 时调用，用来把焦点交给下面的结果列表；不给时不接管 ↓。

```tsx
import { Text, View, signal } from 'nsh'
import { SearchField, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function SearchFieldArrow() {
  const value = signal('')
  const downs = signal(0)
  return (
    <View class={TOUCH ? 'w-full gap-2' : 'w-60 max-w-full gap-2'}>
      <SearchField testID="search-arrow" value={value()} onChange={(v) => value.set(v)} onArrowDown={() => downs.update((n) => n + 1)} placeholder="按 ↓ 交给列表" />
      <Text testID="search-arrow-count" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{'↓ 交出去 {n} 次'.replace('{n}', String(downs()))}</Text>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Return | 提交（onCommit；给了 onSubmit 时交给它） |
| Esc | 有字时清空，空时失焦 |
| ↓ | 给了 onArrowDown 时调用它 |

## 无障碍

- 读屏名默认是「搜索」，放在 Field 里时读它的标签，placeholder 不算名字；一页有多个搜索框时用 accessibilityLabel 区分。
- 清除钮的读屏名是「清除」。清除以后焦点回到输入框，可以接着打字。

## 该用 / 不该用

**该用**

- 列表顶部的即时过滤
- 服务端搜索用回车提交（onCommit）
- 占位写搜什么（「搜索会话」）

**不该用**

- 在搜索框里放筛选条件（用筛选芯片）
- 每输入一个字就请求服务端

## API

### SearchField

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `string` | — | 搜索词，由调用方保管 |
| `onChange` * | `(value: string) => void` | — | 搜索词变了时调用（打字、清空） |
| `onCommit` | `(value: string) => void` | — | 给了就是提交式（回车、清空、删空时提交，走服务端的搜索用）；不给就只有 onChange 实时过滤 |
| `placeholder` | `string` | — | 没有字时的灰字，写搜什么（「搜索会话」），不给时是「搜索」；放不下就省略，悬停看全文 |
| `class` | `string` | — | 宽度与外边距；不给就撑满父容器 |
| `testID` | `string` | — | 测试用的标识，挂在输入框上；外框是 `${testID}-frame`，清除钮是 `${testID}-clear` |
| `autoFocus` | `boolean` | — | 出现时就把光标放进来 |
| `inputRef` | `(node: InputRef) => void` | — | 拿到原生输入框，用来交还焦点 |
| `leading` | `JSX.Element` | — | 放大镜之前的附加控件（如搜索字段的切换） |
| `trailing` | `JSX.Element` | — | 清除钮之后的附加控件（查找栏的「3/12」与上下跳转） |
| `onSubmit` | `(value: string) => void` | — | 回车：给了就交给它（查找栏跳到下一处），不再按提交式处理 |
| `onBlur` | `() => void` | — | 失焦（查找栏失焦时收起高亮） |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | 高 24 / 28 / 32 / 36，字 12 / 13 / 14 / 14，和 TextField 同一套；独立成条时（查找栏）用 md。手机高 28 / 36 / 44 / 50 |
| `onArrowDown` | `() => void` | — | 焦点在框里按 ↓ 时调用；不给时不接管 ↓ |
| `accessibilityLabel` | `string` | — | 读屏名。不给时读外面 `Field` 的标签，都没有就是「搜索」（placeholder 不算名字） |
| `variant` | `'outline' \| 'filled'` | `'outline'` | outline：发丝边 + 很淡的底，工具条、表单里的搜索框。filled：无边的淡灰井，栏顶的搜索（会话列表这类侧栏式的栏： macOS 信息、邮件、备忘录的侧栏搜索框没有描边，2026-12-03 用户截图「描边加底色、层次太多」）；聚焦时两者一样出焦点环 |
| `disabled` | `boolean` | — | 现在还不能搜：整个框降到 40%，不进 Tab 顺序，没有清除钮。原因写在旁边；leading、trailing 里自己的控件由调用方禁用 |
| `readOnly` | `boolean` | — | 只读，和 TextField 一样：没有描边、底、占位字和清除钮，搜索词不变淡，能选中、能复制；没有搜索词时写「未填写」 |
| `invalid` | `boolean` | — | 搜索词不对（少于 2 个字、格式不对）：描边换红色，读屏报「无效」。怎么改写在外面 `Field` 的 error 里 |

\* 必填

## 相关

- 输入框 TextField（text-field）
- 筛选栏与条件 FilterBar / FilterChip（filter）
