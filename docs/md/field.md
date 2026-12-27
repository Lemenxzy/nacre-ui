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

标签在上；description 写在控件下方，有 error 时被替换成警示图标 + 红字。required 在标签前加红星。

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

action 放字段级操作（「AI 填写」），只在竖排显示；size="sm" 用在右栏与浮层（标签 11pt）。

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

内联表单（右栏、浮层、设置页）底部的「取消 + 提交」：靠右，取消一律 secondary，提交文案、提交中、禁用都可传；hint 是按钮左边的一句提示（有未保存的修改），leading 放次要动作。整页和抽屉里固定在底部的按钮行用 FormPane。对话框的按钮行交给 Dialog 的 footer。

```tsx
import { Text, View, signal } from 'nsh'
import { Field, FormActions, TEXT_SIZE, TextField } from 'nacre-ui'

export function FormActionsExample() {
  const note = signal('')
  const saving = signal(false)
  const save = () => {
    saving.set(true)
    setTimeout(() => saving.set(false), 800)
  }
  return (
    <View class="w-80 max-w-full gap-3">
      <Field size="sm" label="备注">
        <TextField multiline rows={2} value={note()} onChange={(value) => note.set(value)} accessibilityLabel="备注" />
      </Field>
      <FormActions
        testID="demo-form-actions"
        cancelTestID="demo-form-cancel"
        submitTestID="demo-form-save"
        leading={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{note() ? '有未保存的修改' : ''}</Text>}
        loading={saving()}
        submitDisabled={!note()}
        onCancel={() => note.set('')}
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
import { Button, FormActions, TextField } from 'nacre-ui'

export function FormActionsPlain() {
  const name = signal('')
  return (
    <View class="w-80 max-w-full gap-3">
      <TextField value={name()} onChange={(value) => name.set(value)} accessibilityLabel="分类名称" />
      <FormActions
        testID="demo-form-plain"
        submitTestID="demo-form-plain-save"
        quietWhenDisabled
        submitDisabled={!name()}
        onSubmit={() => name.set('')}
      />
      <View class="flex-row justify-end">
        <Button testID="demo-form-plain-ref" variant="primary">保存</Button>
      </View>
    </View>
  )
}
```

### 横排

labelWidth="flex" 时长标签换行，开关贴右。默认标签在左定宽（默认 96），设置页一行一项；说明与错误落在控件列下方。

```tsx
import { View, signal } from 'nsh'
import { Field, Switch, TextField } from 'nacre-ui'

export function FieldHorizontal() {
  const nickname = signal('Jiayi')
  const quiet = signal(true)
  return (
    <View testID="example-horizontal-fields" class="w-105 max-w-full gap-3">
      <Field orientation="horizontal" label="昵称">
        <TextField size="md" value={nickname()} onChange={(value) => nickname.set(value)} accessibilityLabel="昵称" />
      </Field>
      <Field orientation="horizontal" label="工号" error="工号已被占用">
        <TextField size="md" value="A1024" invalid accessibilityLabel="工号" />
      </Field>
      <Field orientation="horizontal" labelWidth="flex" label="免打扰">
        <Switch testID="example-field-trailing-switch" checked={quiet()} onChange={(checked) => quiet.set(checked)} accessibilityLabel="免打扰" />
      </Field>
    </View>
  )
}
```

## 无障碍

- NSH 没有 label-for：控件自己的 accessibilityLabel 要写成和标签同一句。
- 错误文字带警示图标，不只靠控件红边表示出错；控件同时传 invalid。

## 该用 / 不该用

**该用**

- 内联表单底部的取消与提交用 FormActions
- 错误文字写怎么改（「请填写转派原因」）
- 必填用星号，不写「（必填）」
- 控件的 accessibilityLabel 与标签一致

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
| `error` | `string \| null` | — | 错误文字：警示图标 + 红字，不只靠控件的红边（HIG：不只靠颜色）；空串 / undefined 不显示 |
| `labelAccessory` | `JSX.Element` | — | 紧跟标签文字之后的小标记（「AI 已填」这类，不是操作） |
| `action` | `JSX.Element` | — | 标签行右侧的字段级操作（「AI 填写」、计数）；只在竖排时显示 |
| `orientation` | `'vertical' \| 'horizontal'` | — | vertical（默认）：标签在上，表单与右栏 horizontal：标签在左定宽（默认 96）。手机放不下 160pt 控件时标签移到上方 |
| `labelWidth` | `number \| 'flex'` | — | horizontal 时标签列宽；flex 是设置行：标签与说明占左边剩余宽度（说明、错误在标签下面），控件贴右。 |
| `alignTop` | `boolean` | — | horizontal 时标签与控件首行对齐（多行控件），默认整行垂直居中 |
| `size` | `'sm' \| 'md'` | — | sm：右栏、浮层里（标签 caption 12pt）；md（默认）：对话框、设置页（标签 small 12pt） |
| `labelWeight` | `'medium' \| 'normal'` | — | 标签字重：medium（默认）；normal 给设置行这类标签与控件并排、整页都是标签的场景 |
| `errorTestID` | `string` | — | 错误文字的 testID（容器不挂 testID：和里面控件的 testID 撞名） |
| `class` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

### FormActions

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `onSubmit` * | `() => void` | — | 提交：保存、创建、转接、应用……写在这里，按钮文案用 submitLabel |
| `submitLabel` | `string` | — | 提交按钮文案，默认「保存」 |
| `submitTestID` | `string` | — |  |
| `loading` | `boolean` | — | 提交中：提交按钮转圈，两个按钮都不可点 |
| `submitDisabled` | `boolean` | — | 只禁提交（必填没填、没有改动）；取消仍可点 |
| `busy` | `boolean` | — | 两个按钮都禁用（保存中、但不想转圈时） |
| `quietWhenDisabled` | `boolean` | — | 提交不可点时用 secondary 外观、可点时才是主色（嵌在输入框底栏里的表单：空着或没改动时不抢眼） |
| `destructive` | `boolean` | — | 提交是删除、驳回这类不可逆动作：红色主按钮 |
| `onCancel` | `() => void` | — | 不给就没有取消（新建表单常驻在页面里，没什么可取消） |
| `cancelLabel` | `string` | — | 取消按钮文案，默认「取消」 |
| `cancelTestID` | `string` | — |  |
| `cancelDisabled` | `boolean` | — | 只禁取消（没有改动时取消无意义） |
| `hint` | `string` | — | 按钮左边的一句提示：「有未保存的修改」。空间不够先截断它，按钮不动 |
| `leading` | `JSX.Element` | — | 按钮左边：出错提示、「重新生成」这类次要动作；按钮始终靠右 |
| `size` | `'sm' \| 'md'` | `'sm'` | 默认 sm（右栏、浮层里的内联表单）；整页设置用 md。手机端给了就用，不给是 md |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* 必填

## 相关

- 输入框 TextField（text-field）
- 选择 Select（select）
- 开关 Switch（switch）
