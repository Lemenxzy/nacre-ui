# 固定文字 FixedTextField

> 一句话里夹一段用户改不了、也删不掉的文字，前后随便写，比如「您可以点击 转人工 联系客服」。外框、聚焦、出错、字数和 TextField 同一套。

状态：experimental，组件：FixedTextField

## 引入

```tsx
import { FixedTextField } from 'nacre-ui'
```

## 用法

没有直接参照的上游组件，来自一类业务需求：在后台改一句提示语，句中的按钮名要和界面上一致，不能改。固定文字是编辑器里的一个原子节点（参照 ProseMirror 的 NodeSpec.atom：https://prosemirror.net/docs/ref/#model.NodeSpec.atom），光标整段越过；区别是退格、剪切也删不掉它。外框和各种状态沿用 TextField。

```tsx
import { View, signal } from 'nsh'
import { Field, FixedTextField, TOUCH } from 'nacre-ui'
import type { FixedTextValue } from 'nacre-ui'

const agent = () => '转人工'

const label = () => '转人工引导语'

const width = TOUCH ? 'w-full' : 'w-80 max-w-full'

export function FixedTextFieldUsage() {
  const text = signal<FixedTextValue>({
    before: '您可以点击 ',
    after: ' 联系客服',
  })
  return (
    <View class={width}>
      <Field label={label()}>
        <FixedTextField testID="example-fixed" size="md" fixedText={agent()} value={text()} onChange={(value) => text.set(value)} maxLength={40} counter counterWarnAt={36} />
      </Field>
    </View>
  )
}
```

## 示例

### 状态

还没写、只读、出错、禁用。两段都空时占位跟在固定文字后面；只读去掉底色，仍可选中和复制整句；禁用不进 Tab 序列。

```tsx
import { View } from 'nsh'
import { Field, FixedTextField, TOUCH } from 'nacre-ui'

const agent = () => '转人工'

const label = () => '转人工引导语'

const width = TOUCH ? 'w-full' : 'w-80 max-w-full'

export function FixedTextFieldStates() {
  const sample = () => ({ before: '点击 ', after: ' 联系客服' })
  return (
    <View class={`${width} gap-3`}>
      <Field label="还没写">
        <FixedTextField testID="example-fixed-empty" size="md" fixedText={agent()} placeholder="在前后写引导语" />
      </Field>
      <Field label="只读">
        <FixedTextField testID="example-fixed-readonly" size="md" readOnly fixedText={agent()} defaultValue={sample()} />
      </Field>
      <Field label="出错" error="请填写引导语">
        <FixedTextField testID="example-fixed-error" size="md" invalid fixedText={agent()} />
      </Field>
      <Field label="禁用">
        <FixedTextField testID="example-fixed-disabled" size="md" disabled fixedText={agent()} defaultValue={sample()} />
      </Field>
    </View>
  )
}
```

### 写满一行

写到第二行时框往下长，字数留在右下角。maxLength 只数前后两段，不含固定文字；外部填进来的超长内容照常显示，字数变红。

```tsx
import { View } from 'nsh'
import { Field, FixedTextField, TOUCH } from 'nacre-ui'

const agent = () => '转人工'

const label = () => '转人工引导语'

const width = TOUCH ? 'w-full' : 'w-80 max-w-full'

export function FixedTextFieldLong() {
  return (
    <View class={width}>
      <Field label={label()}>
        <FixedTextField
          testID="example-fixed-long"
          size="md"
          fixedText={agent()}
          maxLength={40}
          counter
          defaultValue={{
            before: '如果上面的回答没有解决您的问题，可以随时点击 ',
            after: ' 由真人客服继续为您服务，工作时间 9:00–18:00',
          }}
        />
      </Field>
    </View>
  )
}
```

### 尺寸

xs 24 / sm 28（默认）/ md 32 / lg 36，和同一行的 TextField、按钮等高。

手机：手机档 xs 28 / sm 36（默认）/ md 44 / lg 50，字 16。

```tsx
import { View } from 'nsh'
import { FixedTextField, TOUCH } from 'nacre-ui'

const agent = () => '转人工'

const label = () => '转人工引导语'

const width = TOUCH ? 'w-full' : 'w-80 max-w-full'

export function FixedTextFieldSizes() {
  return (
    <View class={`${width} gap-2`}>
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <FixedTextField testID={`example-fixed-${size}`} size={size} fixedText={agent()} placeholder="在前后写引导语" accessibilityLabel={`${label()} ${size}`} />
      ))}
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦到输入框，光标在句末（禁用的跳过） |
| ← / → | 逐字移动，固定文字整段越过 |
| Backspace / Delete | 光标贴着固定文字时越过它，继续按删另一边的字 |
| ⌘A 后删除、剪切或打字 | 只清空或替换前后两段，固定文字留着 |
| Return | 提交（onSubmit），不换行 |
| Esc | 收起所在的对话框、抽屉或气泡；不在其中时交出焦点 |

## 无障碍

- 没有可见标签时 accessibilityLabel 必填；放在 Field 里时自动用它的标签、说明和错误。
- 读屏读到的值是整句，固定文字包含在内。
- 出错不只靠红边：配 Field 的 error 给警示图标 + 文字。

## 该用 / 不该用

**该用**

- 固定文字用界面上真实出现的字，比如按钮名
- 保存时按 before、after 两段存，展示时再拼上固定文字
- 有长度上限时开计数

**不该用**

- 用它让用户自由插入多个变量
- 把整句说明塞进固定文字
- 用占位符代替标签

## API

### FixedTextField

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `fixedText` * | `string` | — | 夹在中间、用户改不了也删不掉的字 |
| `value` | `FixedTextValue` | — | 固定文字前后的两段字；不受控时用 defaultValue |
| `defaultValue` | `FixedTextValue` | — |  |
| `onChange` | `(value: FixedTextValue) => void` | — |  |
| `onSubmit` | `(value: FixedTextValue) => void` | — | 按回车 |
| `placeholder` | `string` | — | 两段都空时跟在固定文字后面的提示 |
| `maxLength` | `number` | — | 前后两段合计的字数上限，不含固定文字；打字和粘贴只收得下的部分 |
| `counter` | `boolean` | — | 行尾显示「已输入 / 上限」（配 maxLength） |
| `counterWarnAt` | `number` | — | 计数达到此字数时换警示色，不影响输入与校验 |
| `readOnly` | `boolean` | — | 不可编辑，仍可选中和复制整句 |
| `disabled` | `boolean` | — |  |
| `invalid` | `boolean` | — |  |
| `autoFocus` | `boolean` | — |  |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | 同 TextField：xs 24 / sm 28（默认）/ md 32 / lg 36；写满一行后换行、框跟着长高 |
| `class` | `string` | — | 框的宽度、外边距等 |
| `testID` | `string` | — |  |
| `accessibilityLabel` | `string` | — |  |
| `onFocus` | `() => void` | — |  |
| `onBlur` | `() => void` | — |  |

\* 必填

## 相关

- 输入框 TextField（text-field）
- 表单字段 Field（field）
