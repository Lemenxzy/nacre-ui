# 表单字段 Field

> 标签、必填星号、说明、错误文字的统一容器，全应用的表单只用它排。竖排用在对话框与右栏，横排用在设置页。

状态：stable，组件：Field、FormActions

## 引入

```tsx
import { Field, FormActions } from 'nacre-ui'
```

## 用法

```tsx
import { signal } from 'nsh'
import { Field, TextField } from 'nacre-ui'

export function FieldUsage() {
  const name = signal('')
  return (
    <Field size="sm" class="w-65 max-w-full" label="客户姓名" required>
      <TextField placeholder="请输入姓名" value={name()} onChange={(value) => name.set(value)} accessibilityLabel="客户姓名" />
    </Field>
  )
}
```

## 示例

### 竖排：说明与错误

标签在上；description 写在控件下方，有 error 时被替换成红字，左边和控件对齐。required 在标签前加红星。

```tsx
import { View, signal } from 'nsh'
import { Field, SelectTrigger, TextField } from 'nacre-ui'

export function FieldVertical() {
  const reason = signal('')
  return (
    <View class="w-65 max-w-full gap-4">
      <Field size="sm" label="分类" required description="选到最细一级">
        <SelectTrigger block placeholder="请选择" accessibilityLabel="分类" />
      </Field>
      <Field size="sm" label="原因" required error={reason() ? null : '请填写转派原因'}>
        <TextField
          multiline
          rows={2}
          maxLength={200}
          counter
          value={reason()}
          onChange={(value) => reason.set(value)}
          invalid={!reason()}
          accessibilityLabel="原因"
        />
      </Field>
    </View>
  )
}
```

### 标签旁的操作

action 放字段级操作（「AI 填写」），只在竖排显示；size="sm" 用在右栏与浮层（标签 12）。

```tsx
import { Button, Field, SelectTrigger } from 'nacre-ui'

export function FieldAction() {
  return (
    <Field
      class="w-65 max-w-full"
      label="状态"
      action={
        <Button variant="secondary" size="xs" icon="sparkles">
          AI 填写
        </Button>
      }
    >
      <SelectTrigger block value="已解决" accessibilityLabel="状态" />
    </Field>
  )
}
```

### 表单底部按钮 FormActions

内联表单（右栏、浮层、设置页）底部的「取消 + 提交」：靠右，取消一律 secondary。提交中给 loading：提交按钮转圈、不会重复提交，取消照常能点，由调用方停下这次提交；发出去就停不下来的给 cancelDisabled。hint 是按钮左边的一句提示（有未保存的修改），leading 放次要动作。整页和抽屉里固定在底部的按钮行用 FormPane。对话框的按钮行交给 Dialog 的 footer。

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Field, FormActions, TEXT_SIZE, TextField } from 'nacre-ui'

export function FormActionsExample() {
  const note = signal('')
  const saving = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const save = () => {
    saving.set(true)
    timer = setTimeout(() => saving.set(false), 800)
  }
  // 保存中也能取消：先停下这次保存，再清空
  const cancel = () => {
    clearTimeout(timer)
    saving.set(false)
    note.set('')
  }
  return (
    <View class="w-80 max-w-full gap-3">
      <Field size="sm" label="备注">
        <TextField multiline rows={2} value={note()} onChange={(value) => note.set(value)} />
      </Field>
      <FormActions
        testID="demo-form-actions"
        cancelTestID="demo-form-cancel"
        submitTestID="demo-form-save"
        leading={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{note() ? '有未保存的修改' : ''}</Text>}
        loading={saving()}
        submitDisabled={!note()}
        onCancel={cancel}
        onSubmit={save}
      />
    </View>
  )
}
```

### 不转圈的提交与不抢眼的禁用态

不给 loading 时提交按钮不为转圈预留位置，和同文案的普通按钮一样宽；quietWhenDisabled 让提交在不可点时是 secondary、可点了才是主色，适合嵌在输入框底栏、空着时不抢眼的表单。

```tsx
import { View, signal } from 'nsh'
import { Field, FormActions, TextField } from 'nacre-ui'

export function FormActionsPlain() {
  const name = signal('')
  return (
    <View class="w-80 max-w-full gap-3">
      <Field size="sm" label="分类名称">
        <TextField testID="demo-form-plain-name" value={name()} onChange={(value) => name.set(value)} placeholder="例如：出入金" />
      </Field>
      <FormActions
        testID="demo-form-plain"
        submitTestID="demo-form-plain-save"
        quietWhenDisabled
        submitDisabled={!name()}
        onSubmit={() => name.set('')}
      />
    </View>
  )
}
```

### 横排

标签在左定宽（默认 96），设置页一行一项；说明与错误落在控件列下方。

```tsx
import { View, signal } from 'nsh'
import { Field, TextField } from 'nacre-ui'

export function FieldHorizontal() {
  const nickname = signal('Jiayi')
  return (
    <View testID="example-horizontal-fields" class="w-105 max-w-full gap-3">
      <Field orientation="horizontal" label="昵称">
        <TextField size="md" value={nickname()} onChange={(value) => nickname.set(value)} />
      </Field>
      <Field orientation="horizontal" label="工号" error="工号已被占用">
        <TextField size="md" value="A1024" invalid />
      </Field>
    </View>
  )
}
```

### 设置行

labelWidth="flex"：标签和说明占满左边、长了换行，控件贴右。控件太宽、标签放不下 96 时改成上下排。

```tsx
import { View, signal } from 'nsh'
import { Field, Switch } from 'nacre-ui'

export function FieldSettingRow() {
  const quiet = signal(true)
  return (
    <View testID="example-setting-row" class="w-105 max-w-full">
      <Field orientation="horizontal" labelWidth="flex" label="免打扰" description="不响铃，也不弹通知">
        <Switch testID="example-field-trailing-switch" checked={quiet()} onChange={(checked) => quiet.set(checked)} accessibilityLabel="免打扰" />
      </Field>
    </View>
  )
}
```

### 很窄、很长

横排窄到标签旁边放不下 160 宽的控件时（默认标签宽是 272 以下），自动改成标签在上。定宽标签太长时截断，悬停看全文。

```tsx
import { View, signal } from 'nsh'
import { Field, Switch, TextField } from 'nacre-ui'

export function FieldNarrow() {
  const remind = signal(true)
  return (
    <View class="flex-row flex-wrap items-start gap-6">
      <View testID="example-narrow-fields" class="w-60 max-w-full gap-3">
        <Field orientation="horizontal" label="昵称">
          <TextField testID="example-narrow-field" size="md" defaultValue="Jiayi" />
        </Field>
        <Field orientation="horizontal" label="工号" error="工号已被占用，换一个再试">
          <TextField size="md" defaultValue="A1024" invalid />
        </Field>
      </View>
      <View class="w-90 max-w-full gap-3">
        <Field orientation="horizontal" label="会话里给客户看的名字">
          <TextField size="md" defaultValue="Jiayi" />
        </Field>
        <Field orientation="horizontal" labelWidth="flex" label="客户 5 分钟没有回复时，自动发一条提醒">
          <Switch checked={remind()} onChange={(checked) => remind.set(checked)} accessibilityLabel="客户 5 分钟没有回复时，自动发一条提醒" />
        </Field>
      </View>
    </View>
  )
}
```

## 无障碍

- NSH 没有 label-for：TextField、FixedTextField 放进来会自己读标签；别的控件要把 accessibilityLabel 写成和标签同一句。
- 出错不只靠颜色：文字写清哪里不对，控件描红边并向读屏报「无效」，文字出现时读屏念一遍。输入框、搜索框、时间框和选择框没写 invalid 时跟着 error；一个字段里有几个控件、只错了一个时，对的那个写 invalid={false}。

## 该用 / 不该用

**该用**

- 内联表单底部的取消与提交用 FormActions
- 错误文字写怎么改（「请填写转派原因」）
- 必填用星号，不写「（必填）」
- TextField 以外的控件，accessibilityLabel 与标签一致

**不该用**

- 把说明写进占位符
- 同一个表单里混用竖排与横排
- 在 Field 外面手写标签与错误文字

## API

### Field

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | — | 可见标签；TextField 自动继承，其余控件的 accessibilityLabel 用同一句。 |
| `required` | `boolean` | — | 必填：标签前一个红星（与网页版一致） |
| `description` | `string` | — | 标签下的说明；有错误时被错误替换 |
| `error` | `string \| null` | — | 错误文字，写清哪里不对、怎么改；空串 / undefined 不显示。里面的输入框、搜索框、时间框和选择框没写 `invalid` 时跟着描红边， 并向读屏报「无效」和这句话；一个字段里有几个控件、只错了一个时，对的那个写 `invalid={false}` |
| `labelAccessory` | `JSX.Element` | — | 紧跟标签文字之后的小标记（「AI 已填」这类，不是操作） |
| `action` | `JSX.Element` | — | 标签行右侧的字段级操作（「AI 填写」、计数）；只在竖排时显示 |
| `orientation` | `'vertical' \| 'horizontal'` | — | vertical（默认）：标签在上，表单与右栏 horizontal：标签在左定宽（默认 96）。窄到标签旁边放不下 160 宽的控件时，标签自动移到上方 |
| `labelWidth` | `number \| 'flex'` | — | horizontal 时标签列宽；flex 是设置行：标签与说明占左边剩余宽度（说明、错误在标签下面），控件贴右。 |
| `alignTop` | `boolean` | — | horizontal 时标签与控件首行对齐（多行控件），默认整行垂直居中 |
| `size` | `'sm' \| 'md'` | — | 标签字号。sm：右栏、浮层里，桌面 12；md（默认）：对话框、设置页，桌面 13 |
| `labelWeight` | `'medium' \| 'normal'` | — | 标签字重：medium（默认）；normal 给设置行这类标签与控件并排、整页都是标签的场景 |
| `errorTestID` | `string` | — | 错误文字的 testID（容器不挂 testID：和里面控件的 testID 撞名） |
| `class` | `string` | — | 布局类（宽、外边距、flex） |
| `children` | `JSX.Element` | — | 控件，只放一个。TextField、SelectTrigger 这些会自己取标签、说明、错误给读屏 |

\* 必填

### FormActions

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `onSubmit` * | `() => void` | — | 提交：保存、创建、转接、应用……写在这里，按钮文案用 submitLabel |
| `submitLabel` | `string` | — | 提交按钮文案，默认「保存」 |
| `submitTestID` | `string` | — | 提交按钮的测试标识 |
| `submitTooltip` | `string` | — | 提交按钮的悬停提示：按键（「⌘↵」），或禁用的原因。按钮上的字不用再写。手机没有悬停，不显示 |
| `loading` | `boolean` | — | 提交中：提交按钮转圈、忽略按下，焦点留在原处。取消照常能点，按下走 onCancel，由调用方停下这次提交；停不下来的给 cancelDisabled |
| `submitDisabled` | `boolean` | — | 只禁提交（必填没填、没有改动）；取消仍可点 |
| `busy` | `boolean` | — | 已弃用，用 loading |
| `quietWhenDisabled` | `boolean` | — | 提交不可点时用 secondary 外观、可点时才是主色（嵌在输入框底栏里的表单：空着或没改动时不抢眼） |
| `tone` | `'destructive'` | — | 提交是删除、驳回这类不可逆动作：浅红底红字 |
| `destructive` | `boolean` | — | 已弃用，用 tone="destructive" |
| `onCancel` | `() => void` | — | 不给就没有取消（新建表单常驻在页面里，没什么可取消） |
| `cancelLabel` | `string` | — | 取消按钮文案，默认「取消」 |
| `cancelTestID` | `string` | — | 取消按钮的测试标识 |
| `cancelDisabled` | `boolean` | — | 只禁取消：没有改动时取消无意义；或者提交发出去就停不下来，放开会让人以为取消成功了 |
| `hint` | `string` | — | 按钮左边的一句提示：「有未保存的修改」。空间不够先截断它，按钮不动 |
| `leading` | `JSX.Element` | — | 按钮左边：出错提示、「重新生成」这类次要动作；按钮始终靠右 |
| `size` | `'sm' \| 'md'` | `'sm'` | 默认 sm（右栏、浮层里的内联表单）；整页设置用 md。手机端给了就用，不给是 md |
| `class` | `string` | — | 布局类（外边距、宽） |
| `testID` | `string` | — | 测试用的标识，挂在整行上 |

\* 必填

## 相关

- 输入框 TextField（text-field）
- 选择 Select（select）
- 开关 Switch（switch）
