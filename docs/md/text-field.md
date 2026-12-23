# 输入框 TextField

> 单行与多行文本输入。单行可在行尾、多行可在右下角显示字数，counterWarnAt 设置接近上限的提醒。校验错误用红框和错误文案表示。搜索用 SearchField。

状态：stable，组件：TextField、TouchComposer

## 引入

```tsx
import { TextField, TouchComposer } from 'nacre-ui'
```

## 用法

```tsx
import { signal } from 'nsh'
import { TextField, TOUCH } from 'nacre-ui'

export function TextFieldUsage() {
  const name = signal('')
  return <TextField class={TOUCH ? 'w-full' : 'w-60 max-w-full'} value={name()} onChange={(value) => name.set(value)} placeholder="客户姓名" accessibilityLabel="客户姓名" />
}
```

## 示例

### 手机多行备注

手机上的多行输入是无边卡片，右下字数随输入更新，maxLength 限制可输入的字符数。

```tsx
import { signal } from 'nsh'
import { TextField, TouchGroup } from 'nacre-ui'

export function TextFieldTouchNote() {
  const note = signal('')
  return <TouchGroup>
    <TextField testID="demo-touch-note" multiline accessibilityLabel="备注" placeholder="备注" maxLength={120} counter value={note()} onChange={(v) => note.set(v)} />
  </TouchGroup>
}
```

### 手机就地输入卡片

TouchComposer：列表页顶部的新增入口。收起是一行提示（有草稿时显示草稿首行），点开原地展开成多行输入、附加区（如标签）和底栏（字数、取消、提交），输入框随即聚焦。提交钮在卡片里，键盘弹起也盖不到；独立编辑页把 expanded 固定为 true、传 autoFocus。

```tsx
import { signal } from 'nsh'
import { TouchComposer, TouchGroup } from 'nacre-ui'

export function TextFieldTouchComposer() {
  const note = signal('')
  const open = signal(false)
  return <TouchGroup>
    <TouchComposer
      testID="demo-touch-composer"
      label="添加备注"
      value={note()}
      onChange={(v) => note.set(v)}
      maxLength={500}
      expanded={open()}
      onExpand={() => open.set(true)}
      submitLabel="保存"
      canSubmit={note().trim().length > 0}
      onSubmit={() => {
        note.set('')
        open.set(false)
      }}
      onCancel={() => open.set(false)}
    />
  </TouchGroup>
}
```

### 拨号输入

使用 NSH 的 phone-pad 键盘提示；dial 外观为 40pt 单行框和大号等宽数字。号码格式、校验和拨号动作由应用决定。

手机：手机上拨号框 44 高，比普通输入框（36）高一档，数字用 17 的等宽大字。

```tsx
import { signal } from 'nsh'
import { TextField } from 'nacre-ui'

export function TextFieldDial() {
  const number = signal('+852')
  return <TextField variant="dial" keyboardType="phone-pad" autoCorrect={false} value={number()} onChange={(value) => number.set(value)} accessibilityLabel="电话号码" />
}
```

### 状态

可输入、出错（invalid）、禁用。禁用：40% 不透明、不可编辑、不进 Tab 序列；出错时配 Field 写错误文字。

```tsx
import { View, signal } from 'nsh'
import { TextField } from 'nacre-ui'

export function TextFieldStates() {
  const name = signal('')
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <TextField class="w-50 max-w-full" size="md" value={name()} onChange={(value) => name.set(value)} placeholder="点进来看聚焦" accessibilityLabel="示例" />
      <TextField class="w-50 max-w-full" size="md" value="138 0000" invalid accessibilityLabel="出错" />
      <TextField class="w-50 max-w-full" size="md" value="禁用" disabled accessibilityLabel="禁用" />
    </View>
  )
}
```

### 多行与计数

计数与原生 maxLength 都按 Unicode 码点（😀 算一字）。counter 配 maxLength 显示「已输入 / 上限」；单行在右侧，多行在右下角。counterWarnAt 是绝对字数，本例到 180/200 换警示色，仍可继续输入。

```tsx
import { signal } from 'nsh'
import { TextField } from 'nacre-ui'

export function TextFieldMultiline() {
  const note = signal('已核实身份')
  return (
    <TextField
      testID="example-notes-field"
      class="w-80 max-w-full"
      multiline
      rows={3}
      maxLength={200}
      counter
      counterWarnAt={180}
      value={note()}
      onChange={(value) => note.set(value)}
      placeholder="写一段会话小记"
      accessibilityLabel="会话小记"
    />
  )
}
```

### 尺寸

xs 24 / sm 28（默认）/ md 32 / lg 36；对话框表单用 md，同一行的控件用同一档。

手机：手机档 xs 28 / sm 36（默认）/ md 44 / lg 50，字 16，点击区上下补到 44，浅灰实底、静止无描边，聚焦换白底与点缀色描边。

```tsx
import { View } from 'nsh'
import { TextField } from 'nacre-ui'

export function TextFieldSizes() {
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <TextField testID={`demo-textfield-${size}`} class="w-50 max-w-full" size={size} placeholder="输入" accessibilityLabel={`$输入 ${size}`} />
      ))}
    </View>
  )
}
```

### 前后附加

leading / trailing 放图标、单位或小按钮，焦点环包住整个框。

```tsx
import { Text, View, signal } from 'nsh'
import { Icon, TextField, TEXT_SIZE } from 'nacre-ui'

export function TextFieldAffixes() {
  const amount = signal('5000')
  const email = signal('')
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <TextField testID="example-counted-name" class="w-50" defaultValue="Sam" maxLength={12} counter
        accessibilityLabel="显示名" />
      <TextField
        class="w-50 max-w-full"
        value={amount()}
        onChange={(value) => amount.set(value)}
        accessibilityLabel="入金金额"
        trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>HKD</Text>}
      />
      <TextField
        class="w-55 max-w-full"
        value={email()}
        onChange={(value) => email.set(value)}
        placeholder="客户邮箱"
        accessibilityLabel="客户邮箱"
        leading={<Icon name="mail" size={14} color="muted-foreground" />}
      />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦到输入框（禁用的跳过） |
| Return | 单行：提交（onSubmit）；多行：换行 |

## 无障碍

- 没有可见标签时 accessibilityLabel 必填；放在 Field 里时写成和标签同一句（NSH 没有 label-for）。
- 出错不只靠红边：配 Field 的 error 给警示图标 + 文字。
- 禁用：40% 不透明、不可编辑，读屏报 disabled，不进 Tab 序列。

## 该用 / 不该用

**该用**

- 列表页顶部的新增入口用 TouchComposer，不在底部放整宽确认钮（键盘会盖住）
- 配 Field 给标签与错误文字
- 没有可见标签时给 accessibilityLabel
- 有长度上限的多行输入开计数

**不该用**

- 占位符代替标签
- 只用颜色表示出错
- 用它做搜索（用 SearchField）

## API

### TextField

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string` | — |  |
| `defaultValue` | `string` | — |  |
| `onChange` | `(value: string) => void` | — |  |
| `onSubmit` | `(value: string) => void` | — |  |
| `submitBehavior` | `'submit' \| 'blurAndSubmit' \| 'newline'` | — | 回车的行为：多行默认换行，单行默认提交 |
| `placeholder` | `string` | — |  |
| `multiline` | `boolean` | — |  |
| `height` | `number` | — | 多行的固定高（pt）；不给时按 rows 行算 |
| `rows` | `number` | — | 多行的行数，每行桌面 20、手机 24；默认桌面 3 行、手机 5 行（120，备注类卡片的常用高） |
| `maxLength` | `number` | — |  |
| `counter` | `boolean` | — | 显示「已输入 / 上限」（配 maxLength）：单行在行尾，多行在右下角 |
| `counterWarnAt` | `number` | — | 计数达到此字数时换警示色，不影响输入与校验 |
| `disabled` | `boolean` | — |  |
| `invalid` | `boolean` | — |  |
| `autoFocus` | `boolean` | — |  |
| `autoCorrect` | `boolean` | — |  |
| `autoCapitalize` | `AutoCapitalize` | — | 软键盘自动大写（默认 sentences，句首大写）；账号、编号这类区分大小写的值传 none |
| `keyboardType` | `KeyboardType` | — | 原生软键盘布局；phone-pad 用于拨号，不负责号码格式化与校验 |
| `variant` | `'default' \| 'dial'` | — | 单行大号等宽数字，适合键盘输入与屏上拨号键共用的号码框 |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | xs 24 / sm 28（默认）12pt；md 32 / lg 36 13pt（对话框表单用 md） |
| `class` | `string` | — | 框的宽度、外边距等 |
| `leading` | `JSX.Element` | — | 单行的前缀或多行输入上方的内容（如引用） |
| `trailing` | `JSX.Element` | — | 行尾操作，多行时贴齐输入区域底部 |
| `footer` | `JSX.Element` | — | 多行框底部一行（计数之外的东西：附件、提示） |
| `testID` | `string` | — |  |
| `accessibilityLabel` | `string` | — |  |
| `inputRef` | `(node: InputRef) => void` | — |  |
| `onFocus` | `() => void` | — |  |
| `onBlur` | `() => void` | — |  |
| `onContentSizeChange` | `(event: { size: { width: number; height: number } }) => void` | — |  |
| `scrollbar` | `boolean` | — |  |

\* 必填

### TouchComposer

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` | `string` | — | 输入框的 testID；收起行、取消、提交分别是 `-collapsed` / `-cancel` / `-submit` |
| `label` * | `string` | — | 读屏名；没给 placeholder 时也当收起行的提示文字 |
| `value` * | `string` | — |  |
| `onChange` * | `(value: string) => void` | — |  |
| `placeholder` | `string` | — |  |
| `maxLength` | `number` | — |  |
| `minHeight` | `number` | — | 展开后输入区最小高，默认 96；随内容长高 |
| `expanded` * | `boolean` | — | 受控：是否展开。收起时是一行「✎ 提示文字」，有草稿时显示草稿首行 |
| `onExpand` | `() => void` | — | 点收起行：调用方把 expanded 置 true，输入框随即聚焦弹出键盘 |
| `autoFocus` | `boolean` | — | 展开时一出现就聚焦（推入的编辑页）；从收起行点开的总会聚焦 |
| `header` | `JSX.Element` | — | 输入区上方（表单的值行） |
| `titled` | `boolean` | — | 展开态在输入区上方单独一行显示 label（放在值行下面时给 true，名字对齐成一列；placeholder 另给「请输入」） |
| `accessory` | `JSX.Element` | — | 输入区下方、底栏上方（标签胶囊） |
| `submitLabel` * | `string` | — |  |
| `canSubmit` * | `boolean` | — |  |
| `submitting` | `boolean` | — |  |
| `onSubmit` * | `() => void` | — |  |
| `onCancel` | `() => void` | — | 不给就不出「取消」（必须填完的表单） |
| `cancelLabel` | `string` | — |  |

\* 必填

## 相关

- 表单字段 Field（field）
- 固定文字 FixedTextField（fixed-text-field）
- 搜索框 SearchField（search-field）
- 选择 Select（select）
