# Field

> One container for the label, required asterisk, description and error text; every form in the app is laid out with it. Vertical in dialogs and the right panel, horizontal on settings pages.

Status: stable, Components: Field, FormActions

## Import

```tsx
import { Field, FormActions } from 'nacre-ui'
```

## Usage

```tsx
import { signal } from 'nsh'
import { Field, TextField } from 'nacre-ui'

export function FieldUsage() {
  const name = signal('')
  return (
    <Field size="sm" class="w-65 max-w-full" label="Customer name" required>
      <TextField placeholder="Enter a name" value={name()} onChange={(value) => name.set(value)} accessibilityLabel="Customer name" />
    </Field>
  )
}
```

## Examples

### Vertical: description and error

The label sits on top; description goes below the control and is replaced by a warning icon and red text when there is an error. required adds a red asterisk before the label.

```tsx
import { View, signal } from 'nsh'
import { Field, SelectTrigger, TextField } from 'nacre-ui'

export function FieldVertical() {
  const reason = signal('')
  return (
    <View class="w-65 max-w-full gap-4">
      <Field size="sm" label="Category" required description="Choose the most specific level">
        <SelectTrigger block placeholder="Choose…" accessibilityLabel="Category" />
      </Field>
      <Field size="sm" label="Reason" required error={reason() ? null : 'Enter a reason for reassigning'}>
        <TextField
          multiline
          rows={2}
          maxLength={200}
          counter
          value={reason()}
          onChange={(value) => reason.set(value)}
          invalid={!reason()}
          accessibilityLabel="Reason"
        />
      </Field>
    </View>
  )
}
```

### Action next to the label

action holds a field-level action (“Fill with AI”) and only shows in the vertical layout; size="sm" is for the right panel and popovers (11pt label).

```tsx
import { Button, Field, SelectTrigger } from 'nacre-ui'

export function FieldAction() {
  return (
    <Field
      class="w-65 max-w-full"
      label="Status"
      action={
        <Button variant="secondary" size="xs" icon="sparkles">
          Fill with AI
        </Button>
      }
    >
      <SelectTrigger block value="Resolved" accessibilityLabel="Status" />
    </Field>
  )
}
```

### Form buttons: FormActions

Cancel and submit at the bottom of an inline form (right panel, popover, settings page): right-aligned, cancel is always secondary, and the submit label, busy and disabled states are configurable; hint is a short note left of the buttons (unsaved changes) and leading holds a secondary action. Dialogs lay out their buttons with the Dialog footer. For a bar fixed to the bottom of a page or drawer, use FormPane.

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
      <Field size="sm" label="Note">
        <TextField multiline rows={2} value={note()} onChange={(value) => note.set(value)} accessibilityLabel="Note" />
      </Field>
      <FormActions
        testID="demo-form-actions"
        cancelTestID="demo-form-cancel"
        submitTestID="demo-form-save"
        leading={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{note() ? 'Unsaved changes' : ''}</Text>}
        loading={saving()}
        submitDisabled={!note()}
        onCancel={() => note.set('')}
        onSubmit={save}
      />
    </View>
  )
}
```

### Submit without a spinner, quiet when disabled

Without loading, the submit button reserves no room for a spinner and is as wide as a plain button with the same label. quietWhenDisabled keeps submit secondary until it can be pressed, for forms embedded in a text field footer that should stay quiet while empty.

```tsx
import { View, signal } from 'nsh'
import { Button, FormActions, TextField } from 'nacre-ui'

export function FormActionsPlain() {
  const name = signal('')
  return (
    <View class="w-80 max-w-full gap-3">
      <TextField value={name()} onChange={(value) => name.set(value)} accessibilityLabel="Category name" />
      <FormActions
        testID="demo-form-plain"
        submitTestID="demo-form-plain-save"
        quietWhenDisabled
        submitDisabled={!name()}
        onSubmit={() => name.set('')}
      />
      <View class="flex-row justify-end">
        <Button testID="demo-form-plain-ref" variant="primary">Save</Button>
      </View>
    </View>
  )
}
```

### Horizontal

Set labelWidth="flex" for a wrapping label and a trailing switch. Fixed-width labels default to 96pt and align help with the control.

```tsx
import { View, signal } from 'nsh'
import { Field, Switch, TextField } from 'nacre-ui'

export function FieldHorizontal() {
  const nickname = signal('Jiayi')
  const quiet = signal(true)
  return (
    <View testID="example-horizontal-fields" class="w-105 max-w-full gap-3">
      <Field orientation="horizontal" label="Nickname">
        <TextField size="md" value={nickname()} onChange={(value) => nickname.set(value)} accessibilityLabel="Nickname" />
      </Field>
      <Field orientation="horizontal" label="Employee ID" error="This employee ID is already taken">
        <TextField size="md" value="A1024" invalid accessibilityLabel="Employee ID" />
      </Field>
      <Field orientation="horizontal" labelWidth="flex" label="Do not disturb">
        <Switch testID="example-field-trailing-switch" checked={quiet()} onChange={(checked) => quiet.set(checked)} accessibilityLabel="Do not disturb" />
      </Field>
    </View>
  )
}
```

## Accessibility

- NSH has no label-for: give the control an accessibilityLabel that matches the label.
- Error text carries a warning icon, so errors aren’t shown by the control’s red border alone; also pass invalid to the control.

## Do / Don’t

**Do**

- Use FormActions for cancel and submit at the bottom of an inline form
- Say how to fix it in the error (“Enter a reason for reassigning”)
- Mark required fields with an asterisk, not “(required)”
- Match the control’s accessibilityLabel to the label

**Don’t**

- Put the description in the placeholder
- Mix vertical and horizontal layouts in one form
- Hand-write labels and error text outside Field

## API

### Field

| Prop | Type | Default | Description |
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

\* required

### FormActions

| Prop | Type | Default | Description |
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
| `hint` | `string` | — | A short note left of the buttons, such as Unsaved changes. It truncates before the buttons move. |
| `leading` | `JSX.Element` | — | 按钮左边：出错提示、「重新生成」这类次要动作；按钮始终靠右 |
| `size` | `'sm' \| 'md'` | `'sm'` | 默认 sm（右栏、浮层里的内联表单）；整页设置用 md。手机端给了就用，不给是 md |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* required

## Related

- TextField (text-field)
- Select (select)
- Switch (switch)
