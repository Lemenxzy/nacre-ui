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

TouchComposer：列表页顶部的新增入口。收起是一行提示（有草稿时显示草稿首行），点开原地展开成多行输入、附加区（如标签）和底栏（字数、取消、提交），输入框随即聚焦。提交钮在卡片里，键盘弹起也盖不到；placeholder 是收起行和空着时的提示，不给就用 label。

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
      placeholder="写下这次沟通的要点"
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

### 一直展开的编辑卡片

独立编辑页把 expanded 固定为 true、传 autoFocus；放在值行下面时用 variant="titled"，label 单独一行。提交中给 loading：提交按钮转圈，取消照常能点。

```tsx
import { cleanup, signal } from 'nsh'
import { TouchComposer, TouchGroup } from 'nacre-ui'

export function TextFieldTouchComposerOpen() {
  const note = signal('')
  const saving = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const stop = () => {
    clearTimeout(timer)
    saving.set(false)
  }
  return <TouchGroup>
    <TouchComposer
      testID="demo-touch-composer-open"
      variant="titled"
      label="备注"
      placeholder="写下这次沟通的要点"
      value={note()}
      onChange={(v) => note.set(v)}
      maxLength={500}
      expanded
      submitLabel="保存"
      canSubmit={note().trim().length > 0}
      loading={saving()}
      onSubmit={() => {
        saving.set(true)
        timer = setTimeout(() => {
          saving.set(false)
          note.set('')
        }, 1000)
      }}
      onCancel={stop}
    />
  </TouchGroup>
}
```

### 拨号输入

使用 NSH 的 phone-pad 键盘提示；dial 外观为 40pt 单行框和大号等宽数字。号码格式、校验和拨号动作由应用决定。

手机：手机上拨号框 44 高，比普通输入框（36）高一档，数字用 17 的等宽大字。

```tsx
import { signal } from 'nsh'
import { Field, TextField } from 'nacre-ui'

export function TextFieldDial() {
  const number = signal('+852')
  return (
    <Field class="w-60 max-w-full" label="电话号码">
      <TextField variant="dial" keyboardType="phone-pad" autoCorrect={false} value={number()} onChange={(value) => number.set(value)} />
    </Field>
  )
}
```

### 状态

可输入、出错、只读、禁用。出错给 invalid，同时用 Field 的 error 写清怎么改；只读给 readOnly，去掉框、字不变淡，能选中和复制；禁用是现在还不能填，40% 不透明、不进 Tab 序列，原因写在旁边。

```tsx
import { View, signal } from 'nsh'
import { Field, TextField, TOUCH } from 'nacre-ui'

export function TextFieldStates() {
  const name = signal('')
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field class={TOUCH ? 'w-full' : 'w-50'} label="客户姓名">
        <TextField size="md" value={name()} onChange={(value) => name.set(value)} placeholder="点进来看聚焦" />
      </Field>
      <Field class={TOUCH ? 'w-full' : 'w-50'} label="联系电话" error="少了 1 位，请填满 8 位">
        <TextField size="md" defaultValue="138 0000" invalid />
      </Field>
      <Field class={TOUCH ? 'w-full' : 'w-50'} label="客户编号" description="系统生成，不能改">
        <TextField size="md" value="H20481024" readOnly />
      </Field>
      <Field class={TOUCH ? 'w-full' : 'w-50'} label="推荐人" description="先填客户姓名">
        <TextField size="md" placeholder="输入推荐人姓名" disabled />
      </Field>
    </View>
  )
}
```

### 灰底

variant="filled"：灰底、没有描边，聚焦时描边换成点缀色。同屏有两个输入框、要一眼分开时用，比如 AI 的提问框和发给客户的输入框。表单里仍用默认外观。

手机：手机上单行框和默认一样，本来就是灰底无边；多行的底仍是卡片，聚焦时描边换成点缀色，默认的多行聚焦不描边。

```tsx
import { View, signal } from 'nsh'
import { IconButton, TextField } from 'nacre-ui'

export function TextFieldFilled() {
  const question = signal('')
  const label = '问 AI'
  return (
    <View class="gap-2 w-80 max-w-full">
      <TextField
        testID="example-filled"
        variant="filled"
        size="md"
        multiline
        rows={1}
        value={question()}
        onChange={(value) => question.set(value)}
        accessibilityLabel={label}
        placeholder="问一个问题"
        trailing={<IconButton icon="ai" variant="float" size="md" round label="提问" disabled={!question().trim()} onPress={() => question.set('')} />}
      />
      <TextField testID="example-filled-disabled" variant="filled" size="md" disabled value="" placeholder="正在回答" accessibilityLabel="禁用的提问框" />
    </View>
  )
}
```

### 多行与计数

聚焦时只换描边，不像单行那样外加一圈淡色；填错了的仍有红圈。计数与原生 maxLength 都按 Unicode 码点（😀 算一字）。counter 配 maxLength 显示「已输入 / 上限」；单行在右侧，多行在右下角。counterWarnAt 是绝对字数，本例到 180/200 换警示色，仍可继续输入。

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

xs 24 / sm 28（默认）/ md 32 / lg 36，字 12 / 13 / 14 / 14；对话框表单用 md，同一行的控件用同一档。四档的字都离外缘 13，和展开后的选项、多行输入在一条竖线上。

手机：手机档 xs 28 / sm 36（默认）/ md 44 / lg 50，字 16，点击区上下补到 44，浅灰实底、静止无描边，聚焦换白底与点缀色描边。

```tsx
import { View } from 'nsh'
import { TextField } from 'nacre-ui'

export function TextFieldSizes() {
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <TextField testID={`demo-textfield-${size}`} class="w-50 max-w-full" size={size} placeholder="输入" accessibilityLabel={`输入 ${size}`} />
      ))}
    </View>
  )
}
```

### 前后附加

leading / trailing 放图标、单位或小按钮，焦点环包住整个框。

```tsx
import { Text, View, signal } from 'nsh'
import { Field, Icon, TextField, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function TextFieldAffixes() {
  const amount = signal('5000')
  const email = signal('')
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field class={TOUCH ? 'w-full' : 'w-50'} label="显示名">
        <TextField testID="example-counted-name" defaultValue="Sam" maxLength={12} counter />
      </Field>
      <Field class={TOUCH ? 'w-full' : 'w-50'} label="入金金额">
        <TextField value={amount()} onChange={(value) => amount.set(value)} trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>HKD</Text>} />
      </Field>
      <Field class={TOUCH ? 'w-full' : 'w-55'} label="客户邮箱">
        <TextField value={email()} onChange={(value) => email.set(value)} placeholder="name@example.com" leading={<Icon name="mail" size={14} color="muted-foreground" />} />
      </Field>
    </View>
  )
}
```

### 在光标处插入

onSelectionChange 报光标和选区的位置，只在有焦点时报，所以按别的按钮之后，最后报的仍是用户离开时的位置。插入时先把位置存到局部变量，因为 focus() 之后会再报几次；再依次 focus()、setSelection、insertText。打拼音时报的位置算上还没上屏的字母，会比 value 长。

```tsx
import { View, signal } from 'nsh'
import type { InputRef } from 'nsh'
import { Button, TextField } from 'nacre-ui'
import type { FieldSelection } from 'nacre-ui'

export function TextFieldSelection() {
  const value = signal('你好，感谢来信')
  let field: InputRef | undefined
  let last: FieldSelection | undefined
  const insert = (text: string) => {
    const at = last ?? { start: value().length, end: value().length }
    field?.focus()
    field?.setSelection(at.start, at.end)
    field?.insertText(text)
  }
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <TextField
        testID="textfield-selection"
        class="w-60 max-w-full"
        value={value()}
        onChange={(next) => value.set(next)}
        inputRef={(node) => (field = node)}
        onSelectionChange={(at) => (last = at)}
        accessibilityLabel="邮件主题"
      />
      <Button testID="textfield-selection-insert" onPress={() => insert('{客户姓名}')}>插入客户姓名</Button>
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

- 放在 Field 里会自己读标签；没有可见标签时 accessibilityLabel 必填，占位符不算名字。
- 出错不只靠红边：用 Field 的 error 写清哪里不对，框会跟着变红并向读屏报「无效」，不用再写 invalid。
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
| `value` | `string` | — | 受控的值；不给就由输入框自己保管，配 defaultValue 给初值 |
| `defaultValue` | `string` | — | 不受控时的初值 |
| `onChange` | `(value: string) => void` | — | 内容变了时调用，拿到全部文字 |
| `onSubmit` | `(value: string) => void` | — | 提交时调用（单行按回车），拿到当前文字 |
| `onSelectionChange` | `(selection: FieldSelection) => void` | — | 光标或选区变了。只在输入框有焦点时报，按别的按钮、失焦后外面改了 `value` 都不报， 所以最后报的就是用户离开时的位置。失焦后 macOS 会丢掉选区，要插内容：先把记下的位置存到局部变量（`focus()` 会再报几次，把它改掉）， 再用 `inputRef` 拿到的输入框依次 `focus()`、`setSelection`、`insertText` |
| `submitBehavior` | `'submit' \| 'blurAndSubmit' \| 'newline'` | — | 回车的行为：多行默认换行，单行默认提交 |
| `placeholder` | `string` | — | 没有内容时的灰字，写该填什么、什么格式；一打字就没了，不算标签也不算读屏名 |
| `multiline` | `boolean` | — | 多行输入 |
| `height` | `number` | — | 多行的固定高（pt）；不给时按 rows 行算 |
| `rows` | `number` | — | 多行的行数，每行桌面 20、手机 24；默认桌面 3 行、手机 5 行（120，备注类卡片的常用高） |
| `maxLength` | `number` | — | 字数上限，按 Unicode 码点数（😀 算一个）；到了就打不进去 |
| `counter` | `boolean` | — | 显示「已输入 / 上限」（配 maxLength）：单行在行尾，多行在右下角 |
| `counterWarnAt` | `number` | — | 计数达到此字数时换警示色，不影响输入与校验 |
| `disabled` | `boolean` | — | 现在还不能填：整个框降到 40%，不进 Tab 顺序。原因写在旁边 |
| `readOnly` | `boolean` | — | 只读：内容照样看得清，只是现在不能改（组件标准「状态」）。字色和对比度不变，去掉描边、填写底和占位字，能选中、能复制、能 Tab 到； 空值写「未填写」。不要用 `disabled` 表示只读：禁用整体压到 40%，是给现在点不了的操作用的 |
| `invalid` | `boolean` | — | 填错了：描边换红色，读屏报「无效」。怎么改写在外面 `Field` 的 error 里；不写时跟着那条 error，同一个字段里没错的那个写 false |
| `autoFocus` | `boolean` | — | 出现时就把光标放进来 |
| `autoCorrect` | `boolean` | — | 系统的自动纠错；号码、代码、账号这类传 false |
| `autoCapitalize` | `AutoCapitalize` | — | 软键盘自动大写（默认 sentences，句首大写）；账号、编号这类区分大小写的值传 none |
| `keyboardType` | `KeyboardType` | — | 原生软键盘布局；phone-pad 用于拨号，不负责号码格式化与校验 |
| `variant` | `'default' \| 'filled' \| 'dial'` | — | filled：灰底、没有描边，聚焦时描边换成点缀色；用在同屏有另一个输入框、要一眼分开的地方，如 AI 的提问框。手机多行的底和别的多行框一样是卡片，只多聚焦时的描边。 dial：单行大号等宽数字，适合键盘输入与屏上拨号键共用的号码框 |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | 桌面高 24 / 28（默认）/ 32 / 36，字 12 / 13 / 14 / 14；对话框表单用 md |
| `class` | `string` | — | 框的宽度、外边距等 |
| `leading` | `JSX.Element` | — | 单行的前缀或多行输入上方的内容（如引用） |
| `trailing` | `JSX.Element` | — | 行尾操作，多行时贴齐输入区域底部 |
| `footer` | `JSX.Element` | — | 多行框底部一行（计数之外的东西：附件、提示） |
| `testID` | `string` | — | 测试用的标识，挂在输入框上；外框是 `${testID}-box` |
| `accessibilityLabel` | `string` | — | 读屏名。放在 `Field` 里时读它的标签，可以不给；两样都没有时开发环境会在控制台提醒 |
| `inputRef` | `(node: InputRef) => void` | — | 拿到原生输入框，用来交还焦点 |
| `onFocus` | `() => void` | — | 得到焦点时调用 |
| `onBlur` | `() => void` | — | 失去焦点时调用，适合在这时校验 |
| `onContentSizeChange` | `(event: { size: { width: number; height: number } }) => void` | — | 内容的宽高变了时调用，用来让外面的框跟着长高 |
| `scrollbar` | `boolean` | — | 多行内容超出时显示滚动条 |

\* 必填

### TouchComposer

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` | `string` | — | 输入框的 testID；收起行、取消、提交分别是 `-collapsed` / `-cancel` / `-submit` |
| `label` * | `string` | — | 读屏名；没给 placeholder 时也当收起行的提示文字 |
| `value` * | `string` | — | 输入的内容，由调用方保管 |
| `onChange` * | `(value: string) => void` | — | 内容变了时调用（每打一个字） |
| `placeholder` | `string` | — | 没写内容时的灰字，收起时也是它；不给时用 label |
| `maxLength` | `number` | — | 最多多少字：底栏左边写「已写/上限」，超过变红。不拦输入，超过时由调用方把 `canSubmit` 置 false |
| `minHeight` | `number` | — | 展开后输入区最小高，默认 96；随内容长高 |
| `expanded` * | `boolean` | — | 受控：是否展开。收起时是一行「✎ 提示文字」，有草稿时显示草稿首行 |
| `onExpand` | `() => void` | — | 点收起行：调用方把 expanded 置 true，输入框随即聚焦弹出键盘 |
| `autoFocus` | `boolean` | — | 展开时一出现就聚焦（推入的编辑页）；从收起行点开的总会聚焦 |
| `header` | `JSX.Element` | — | 输入区上方（表单的值行） |
| `variant` | `'plain' \| 'titled'` | — | 展开后的样子：`titled` 在输入区上方单独一行写 label，放在值行下面时用，名字对齐成一列，placeholder 另给「请输入」。默认 `plain` 不写 |
| `titled` | `boolean` | — | 已弃用，用 variant="titled" |
| `accessory` | `JSX.Element` | — | 输入区下方、底栏上方（标签胶囊） |
| `submitLabel` * | `string` | — | 提交钮上的字，写动作（「保存」「发送」） |
| `canSubmit` * | `boolean` | — | 现在能不能提交：没写内容、超过字数时给 false，提交钮变淡 |
| `loading` | `boolean` | — | 提交中：提交钮转圈、忽略按下。取消照常能点，按下走 onCancel，由调用方停下这次提交；停不下来的给 cancelDisabled |
| `submitting` | `boolean` | — | 已弃用，用 loading |
| `onSubmit` * | `() => void` | — | 点提交钮时调用。提交成功以后由调用方清空内容、收起 |
| `onCancel` | `() => void` | — | 不给就不出「取消」（必须填完的表单） |
| `cancelLabel` | `string` | — | 取消钮上的字，不给时是「取消」 |
| `cancelDisabled` | `boolean` | — | 只禁取消：提交发出去就停不下来，放开会让人以为取消成功了 |
| `disabled` | `boolean` | — | 现在不能写：整块变淡，收起行也点不开。在旁边写明原因 |
| `readOnly` | `boolean` | — | 只读：内容照样看得清、能选中，空着写「未填写」，不出底栏 |
| `invalid` | `boolean` | — | 内容不对：输入区描红边，读屏报出错。要改什么写在旁边。超过 maxLength 时计数自己会变红 |
| `class` | `string` | — | 只放布局：外边距、flex |

\* 必填

## 相关

- 表单字段 Field（field）
- 固定文字 FixedTextField（fixed-text-field）
- 搜索框 SearchField（search-field）
- 选择 Select（select）
