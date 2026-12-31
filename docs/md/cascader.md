# 级联 Cascader

> 树形分类逐级下钻，只能选到叶子；浮层顶部可搜索，结果是整条路径。用在客诉分类、小记分类这类固定层级的数据上。

状态：stable，组件：Cascader、TouchCascader、TouchCascaderSheet

## 引入

```tsx
import { Cascader, TouchCascader, TouchCascaderSheet } from 'nacre-ui'
```

## 用法

```tsx
import { View, signal } from 'nsh'
import { Cascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const categories = (): CascaderNode[] => [
  { value: 'acct', label: '账户', children: [{ value: 'open', label: '开户', children: [] }, { value: 'close', label: '销户', children: [] }] },
  { value: 'fund', label: '资金', children: [{ value: 'in', label: '入金', children: [] }, { value: 'out', label: '出金', children: [] }] },
]

export function CascaderUsage() {
  const path = signal<string[]>([])
  return (
    <View class="w-60 max-w-full">
      <Cascader testID="demo-cascader" label="分类" tree={categories()} value={path()} onChange={(next) => path.set(next)} placeholder="请选择分类" clearable />
    </View>
  )
}
```

## 示例

### 手机逐级选择

TouchCascader 自带触发器，点开是底部面板，点叶子提交完整路径。

```tsx
import { View, signal } from 'nsh'
import { TouchCascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const issues = (): CascaderNode[] => [
  { value: 'fund', label: '资金', children: [
    { value: 'in', label: '入金', children: [] },
    { value: 'out', label: '出金', children: [] },
  ] },
  { value: 'account', label: '账户', children: [] },
]

export function CascaderTouchPicker() {
  const value = signal<string[]>([])
  return <View><TouchCascader testID="demo-touch-tree" label="问题分类"
    tree={issues()} value={value()} onChange={(path) => value.set(path)} clearable /></View>
}
```

### 手机出错与禁用

出错时描红边，错误文字写在 Field 的 error 里；禁用时点不开，仍显示完整路径，为什么不能改写在字段下面。variant="ghost" 没有底，按内容收窄，用在描述列表里就地改值。

```tsx
import { View, signal } from 'nsh'
import { Field, TouchCascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const issues = (): CascaderNode[] => [
  { value: 'fund', label: '资金', children: [
    { value: 'in', label: '入金', children: [] },
    { value: 'out', label: '出金', children: [] },
  ] },
  { value: 'account', label: '账户', children: [] },
]

export function CascaderTouchStates() {
  const category = '问题分类'
  const picked = signal(['fund', 'out'])
  return (
    <View class="gap-5">
      <Field label={category} required error="选好分类才能保存">
        <TouchCascader testID="demo-touch-tree-invalid" label={category} tree={issues()} value={[]} onChange={() => {}} placeholder="请选择" invalid />
      </Field>
      <Field label={category} description="会话已归档，不能再改">
        <TouchCascader testID="demo-touch-tree-disabled" label={category} tree={issues()} value={['fund', 'in']} onChange={() => {}} disabled />
      </Field>
      <View class="flex-row">
        <TouchCascader testID="demo-touch-tree-ghost" variant="ghost" label={category} tree={issues()} value={picked()} onChange={(next) => picked.set(next)} />
      </View>
    </View>
  )
}
```

### 接在表单行上

入口已经有了（分组里的一行）时用 TouchCascaderSheet，由调用方保管 open。重新打开停在已选项所在的那一级，点「返回」能看到上一级也打着勾。

```tsx
import { View, signal } from 'nsh'
import { TouchCascaderSheet, TouchGroup, TouchValueRow } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const issues = (): CascaderNode[] => [
  { value: 'fund', label: '资金', children: [
    { value: 'in', label: '入金', children: [] },
    { value: 'out', label: '出金', children: [] },
  ] },
  { value: 'account', label: '账户', children: [] },
]

export function CascaderTouchSheet() {
  const open = signal(false)
  const path = signal<string[]>(['fund', 'in'])
  const category = '问题分类'
  const labels = () => {
    const parent = issues().find((node) => node.value === path()[0])
    return [parent, parent?.children.find((node) => node.value === path()[1])].flatMap((node) => node ? [node.label] : [])
  }
  return <View>
    <TouchGroup>
      <TouchValueRow testID="demo-touch-tree-row" label={category} value={labels().join(' / ')} placeholder="请选择" onPress={() => open.set(true)} />
    </TouchGroup>
    <TouchCascaderSheet testID="demo-touch-tree-panel" label={category} tree={issues()} value={path()} onChange={(next) => path.set(next)} clearable
      open={open()} onClose={() => open.set(false)} />
  </View>
}
```

### 状态

出错（invalid）配 Field 写错误文字；禁用时不弹出，仍显示完整路径，为什么不能改写在字段下面；一个分类都没有时，浮层里写 emptyText。

手机：出错（invalid）配 Field 写错误文字；禁用时不弹出，仍显示完整路径，为什么不能改写在字段下面；一个分类都没有时，面板里写 emptyText。

```tsx
import { View } from 'nsh'
import { Cascader, Field, TOUCH } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const categories = (): CascaderNode[] => [
  { value: 'acct', label: '账户', children: [{ value: 'open', label: '开户', children: [] }, { value: 'close', label: '销户', children: [] }] },
  { value: 'fund', label: '资金', children: [{ value: 'in', label: '入金', children: [] }, { value: 'out', label: '出金', children: [] }] },
]

export function CascaderStates() {
  const category = '分类'
  const choose = '请选择分类'
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-48'} required label={category} error="选好分类才能保存">
        <Cascader testID="demo-cascader-invalid" label={category} tree={categories()} value={[]} onChange={() => {}} placeholder={choose} invalid />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-48'} label={category} description="会话已归档，不能再改">
        <Cascader testID="demo-cascader-disabled" label={category} tree={categories()} value={['fund', 'in']} onChange={() => {}} disabled />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-48'} label={category} description="还没有分类，先到设置里添加">
        <Cascader testID="demo-cascader-empty" label={category} tree={[]} value={[]} onChange={() => {}} placeholder={choose} emptyText="还没有分类" />
      </Field>
    </View>
  )
}
```

### 两种外观

field（默认）用在表单里，撑满一行；ghost 没有底，悬停才有，用在属性列表这类排得密的地方，按内容定宽。

手机：手机上两种都画成表单里的选择框。

```tsx
import { View, signal } from 'nsh'
import { Cascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const categories = (): CascaderNode[] => [
  { value: 'acct', label: '账户', children: [{ value: 'open', label: '开户', children: [] }, { value: 'close', label: '销户', children: [] }] },
  { value: 'fund', label: '资金', children: [{ value: 'in', label: '入金', children: [] }, { value: 'out', label: '出金', children: [] }] },
]

export function CascaderVariants() {
  const path = signal<string[]>(['fund', 'in'])
  const category = '分类'
  return (
    <View class="flex-row flex-wrap items-center gap-6">
      <View class="w-48">
        <Cascader testID="demo-cascader-field" label={category} tree={categories()} value={path()} onChange={(next) => path.set(next)} />
      </View>
      <View class="flex-row">
        <Cascader testID="demo-cascader-ghost" variant="ghost" label={category} tree={categories()} value={path()} onChange={(next) => path.set(next)} />
      </View>
    </View>
  )
}
```

### 三级与面包屑

下钻后顶部出面包屑「‹ 分类 / 交易 / 港股」，点任一级回退；重新打开时停在已选叶子所在的那一级。

```tsx
import { View, signal } from 'nsh'
import { Cascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const trade = (): CascaderNode[] => [
  {
    value: 'trade',
    label: '交易',
    children: [
      { value: 'hk', label: '港股', children: [{ value: 'order-failed', label: '下单失败', children: [] }, { value: 'cancel', label: '撤单未成功', children: [] }] },
      { value: 'us', label: '美股', children: [{ value: 'premarket', label: '盘前交易', children: [] }, { value: 'fractional', label: '碎股', children: [] }] },
    ],
  },
  { value: 'quote', label: '行情', children: [{ value: 'delay', label: '行情延迟', children: [] }, { value: 'level2', label: 'Level 2 权限', children: [] }] },
]

export function CascaderDeep() {
  const path = signal<string[]>(['trade', 'hk', 'order-failed'])
  return (
    <View class="w-70 max-w-full">
      <Cascader testID="example-cascader-trade" label="问题类型" tree={trade()} value={path()} onChange={(next) => path.set(next)} clearable />
    </View>
  )
}
```

### 多语搜索

searchText 放三语名称（换行分隔），搜索命中任一语言的叶子，结果显示整条路径。

```tsx
import { View, signal } from 'nsh'
import { Cascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const trilingual = (): CascaderNode[] => [
  {
    value: 'security',
    label: '账户安全',
    searchText: '账户安全\n帳戶安全\nAccount security',
    children: [
      { value: 'password', label: '重置密码', searchText: '重置密码\n重設密碼\nReset password', children: [] },
      { value: '2fa', label: '两步验证', searchText: '两步验证\n兩步驗證\nTwo-factor authentication', children: [] },
    ],
  },
]

export function CascaderSearchText() {
  const path = signal<string[]>([])
  return (
    <View class="w-70 max-w-full">
      <Cascader
        testID="example-cascader-trilingual"
        label="咨询分类"
        tree={trilingual()}
        value={path()}
        onChange={(next) => path.set(next)}
        placeholder="试试搜 password"
        searchPlaceholder="搜索中文、繁体或英文"
      />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Space / Return | 在触发器上展开 |
| ↑ ↓ | 在当前层的选项间移动，到头回绕。选过的从那一项起；没选过的，第一下 ↓ 到第一项，↑ 到最后一项 |
| → | 进入高亮项的下一级（搜索框为空时） |
| ← | 返回上一级，高亮刚才进入的那一项（搜索框为空时） |
| Return | 有子级时下钻；叶子选中并收起，焦点回到触发器 |
| Esc | 收起 |
| Tab / ⇧Tab | 收起并移走焦点 |

## 无障碍

- label 必填：是触发器与列表的读屏名，也是面包屑的根。
- 可清空时出「清空」钮，读屏名是「清空」。用键盘清空以后，焦点回到触发器。

## 该用 / 不该用

**该用**

- 层级 ≤ 3
- 选中后显示完整路径
- 多语环境给 searchText

**不该用**

- 平铺的选项用级联（用选择框或组合框）
- 允许选中间节点

## API

### Cascader

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` * | `string` | — | 触发器的测试标识；浮层、搜索框、列表、清除钮在它后面加 `-popup`、`-search`、`-list`、`-clear` |
| `label` * | `string` | — | 字段名：无障碍名、面包屑根（「‹ 分类」） |
| `tree` * | `readonly CascaderNode[]` | — | 分类树，一项的 children 为空就是叶子 |
| `value` * | `readonly string[]` | — | 已选叶子的完整路径（从根到叶的 value） |
| `onChange` * | `(path: string[]) => void` | — | 只在选中叶子时回调；clearable 时清除回调 [] |
| `placeholder` | `string` | — | 没选时显示的占位文字，默认用字段名 |
| `searchPlaceholder` | `string` | — | 浮层里搜索框的提示文字，默认「输入关键字搜索」 |
| `emptyText` | `string` | — | 树为空时的提示 |
| `invalid` | `boolean` | — | 出错：触发器画红边，并报给读屏；错误文字由 Field 给 |
| `disabled` | `boolean` | — | 禁用：点了不弹出，照常显示已选的路径 |
| `clearable` | `boolean` | — | 选了值以后可清空：箭头换成清除钮 |
| `variant` | `'field' \| 'ghost'` | — | `field`（默认）：表单里的选择框，撑满所在行。`ghost`：没有底，悬停才有，按内容收缩（描述列表里就地改值） |

\* 必填

### TouchCascader

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` * | `string` | — | 触发器的测试标识；浮层、搜索框、列表、清除钮在它后面加 `-popup`、`-search`、`-list`、`-clear` |
| `label` * | `string` | — | 字段名：无障碍名、面包屑根（「‹ 分类」） |
| `tree` * | `readonly CascaderNode[]` | — | 分类树，一项的 children 为空就是叶子 |
| `value` * | `readonly string[]` | — | 已选叶子的完整路径（从根到叶的 value） |
| `onChange` * | `(path: string[]) => void` | — | 只在选中叶子时回调；clearable 时清除回调 [] |
| `placeholder` | `string` | — | 没选时显示的占位文字，默认用字段名 |
| `searchPlaceholder` | `string` | — | 浮层里搜索框的提示文字，默认「输入关键字搜索」 |
| `emptyText` | `string` | — | 树为空时的提示 |
| `invalid` | `boolean` | — | 出错：触发器画红边，并报给读屏；错误文字由 Field 给 |
| `disabled` | `boolean` | — | 禁用：点了不弹出，照常显示已选的路径 |
| `clearable` | `boolean` | — | 选了值以后可清空：箭头换成清除钮 |
| `variant` | `'field' \| 'ghost'` | `'field'` | `field`（默认）：表单里的选择框，撑满所在行。`ghost`：没有底，悬停才有，按内容收缩（描述列表里就地改值） |

\* 必填

### TouchCascaderSheet

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` * | `string` | — | 触发器的测试标识；浮层、搜索框、列表、清除钮在它后面加 `-popup`、`-search`、`-list`、`-clear` |
| `label` * | `string` | — | 字段名：无障碍名、面包屑根（「‹ 分类」） |
| `tree` * | `readonly CascaderNode[]` | — | 分类树，一项的 children 为空就是叶子 |
| `value` * | `readonly string[]` | — | 已选叶子的完整路径（从根到叶的 value） |
| `onChange` * | `(path: string[]) => void` | — | 只在选中叶子时回调；clearable 时清除回调 [] |
| `placeholder` | `string` | — | 没选时显示的占位文字，默认用字段名 |
| `searchPlaceholder` | `string` | — | 浮层里搜索框的提示文字，默认「输入关键字搜索」 |
| `emptyText` | `string` | — | 树为空时的提示 |
| `invalid` | `boolean` | — | 出错：触发器画红边，并报给读屏；错误文字由 Field 给 |
| `disabled` | `boolean` | — | 禁用：点了不弹出，照常显示已选的路径 |
| `clearable` | `boolean` | — | 选了值以后可清空：箭头换成清除钮 |
| `variant` | `'field' \| 'ghost'` | — | `field`（默认）：表单里的选择框，撑满所在行。`ghost`：没有底，悬停才有，按内容收缩（描述列表里就地改值） |
| `open` * | `boolean` | — | 面板开着没有，由调用方保管；每次打开停在已选项所在的那一级 |
| `onClose` * | `() => void` | — | 选好、清空、点取消或往下滑时调用，在这里把 `open` 改成 false |

\* 必填

## 相关

- 组合框 Combobox（combobox）
- 选择 Select（select）
- 表单字段 Field（field）
