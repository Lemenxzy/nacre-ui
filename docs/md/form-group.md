# 分组设置 FormGroup

> 桌面设置页的分组卡：一组设置装进一张平面卡，卡上可带小标题、卡下可带说明；卡里一行一项，行间细线。手机端用 TouchGroup / TouchRow。

状态：experimental，组件：FormGroup、FormRow

## 引入

```tsx
import { FormGroup, FormRow } from 'nacre-ui'
```

## 用法

```tsx
import { signal } from 'nsh'
import { FormGroup, FormRow, SelectMenu, SelectTrigger, Switch } from 'nacre-ui'

const LANGS = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'zh-HK', label: '繁體中文' },
  { value: 'en', label: 'English' },
]

export function FormGroupUsage() {
  const desktop = signal(true)
  const lang = signal('zh-CN')
  return (
    <FormGroup testID="form-group-basic" title="通知" hint="改了即生效。">
      <FormRow testID="form-row-a" label="接收桌面通知" description="新消息到达时弹出系统通知" trailing={<Switch testID="form-switch-a" accessibilityLabel="接收桌面通知" checked={desktop()} onChange={(v) => desktop.set(v)} />} />
      <FormRow testID="form-row-b" label="邮箱" detail="agent@example.com" />
      <FormRow
        testID="form-row-c"
        label="翻译语言"
        trailing={
          <SelectMenu
            testID="form-lang-select"
            accessibilityLabel="翻译语言"
            options={LANGS}
            value={lang()}
            minWidth={192}
            onChange={(v) => lang.set(v)}
            trigger={<SelectTrigger size="md" class="w-48" testID="form-lang" accessibilityLabel="翻译语言" value={LANGS.find((l) => l.value === lang())?.label ?? ''} />}
          />
        }
      />
    </FormGroup>
  )
}
```

## 示例

### 长标签、说明与错误

标签用常规字重，说明跟在标签下面；长标签换行，行尾控件不被压缩、仍贴右。error 替换 description。

```tsx
import { View, signal } from 'nsh'
import { FormGroup, FormRow, Switch, TextField } from 'nacre-ui'

export function FormGroupLayout() {
  const a = signal(true)
  const b = signal(false)
  const permission = '通知权限'
  const sound = '声音提醒'
  const background = '当前会话收到新消息时，即使窗口在后台也播放提示音，并在程序坞显示角标，方便你在处理其他窗口、查阅资料或开会共享屏幕时，也不会漏掉任何一条新消息'
  return (
    <View class="w-96 max-w-full">
      <FormGroup testID="form-group-layout">
        <FormRow testID="form-row-note" label={permission} description="会弹出一次系统授权，之后可随时在系统设置里关闭。" trailing={<Switch testID="form-switch-note" accessibilityLabel={permission} checked={a()} onChange={(v) => a.set(v)} />} />
        <FormRow testID="form-row-plain" label={sound} trailing={<Switch testID="form-switch-plain" accessibilityLabel={sound} checked={b()} onChange={(v) => b.set(v)} />} />
        <FormRow testID="form-row-long" label={background} trailing={<Switch testID="form-switch-long" accessibilityLabel={background} checked={b()} onChange={(v) => b.set(v)} />} />
        <FormRow testID="form-row-error" label="昵称" description="客户看到的名字" error="请输入昵称" errorTestID="form-row-error-msg" trailing={<View class="w-64"><TextField size="md" testID="form-nickname" value="" invalid onChange={() => {}} /></View>} />
      </FormGroup>
    </View>
  )
}
```

### 窄到 240

标签和控件并排放得下时不变，放不下时控件换到标签下面。

```tsx
import { View, signal } from 'nsh'
import { FormGroup, FormRow, Switch, TextField } from 'nacre-ui'

export function FormGroupNarrow() {
  const sound = signal(true)
  const name = signal('陈智源')
  const label = '新消息提示音'
  return (
    <View class="w-60 max-w-full">
      <FormGroup testID="form-group-narrow">
        <FormRow label={label} trailing={<Switch testID="form-narrow-switch" accessibilityLabel={label} checked={sound()} onChange={(v) => sound.set(v)} />} />
        <FormRow testID="form-narrow-name" label="昵称" description="客户看到的名字" trailing={<View class="w-50 max-w-full"><TextField testID="form-narrow-input" size="md" value={name()} onChange={(v) => name.set(v)} /></View>} />
      </FormGroup>
    </View>
  )
}
```

### 整行内容与高亮

content 替换标签列与控件列；给了 label 时标签与说明画在内容上方，不给时必须给 accessibilityLabel。highlighted 为真时叠一层高亮底，从别处跳过来时指给人看是哪一项；何时去掉由调用方定。

```tsx
import { View, signal } from 'nsh'
import { Button, FormGroup, FormRow, SwatchPicker, ThemePicker } from 'nacre-ui'
import type { ThemeChoice } from 'nacre-ui'

export function FormGroupContent() {
  const lit = signal(false)
  const skin = signal('olo')
  const theme = signal<ThemeChoice>('system')
  const color = '主题色'
  const appearance = '外观'
  return (
    <View class="w-120 max-w-full gap-3">
      <FormGroup testID="form-group-content" title="显示">
        <FormRow
          testID="form-row-content-labeled"
          label={color}
          description="主按钮、焦点环与选中项的颜色"
          highlighted={lit()}
          content={<View testID="form-content-labeled"><SwatchPicker accessibilityLabel={color} options={[{ value: 'olo', label: '青', color: '#00a3a3' }, { value: 'whale', label: '紫', color: '#6e56cf' }]} value={skin()} onChange={(v) => skin.set(v)} /></View>}
        />
        <FormRow
          testID="form-row-content-bare"
          accessibilityLabel={appearance}
          content={
            <ThemePicker
              accessibilityLabel={appearance}
              labels={{ light: '浅色', dark: '深色', system: '跟随系统' }}
              value={theme()}
              onChange={(v) => theme.set(v)}
            />
          }
        />
      </FormGroup>
      <View class="flex-row">
        <Button testID="form-row-flash-toggle" size="sm" variant="outline" onPress={() => lit.set(!lit())}>{lit() ? '去掉高亮' : '指给我看主题色'}</Button>
      </View>
    </View>
  )
}
```

## 无障碍

- 行的标签由 Field 排，TextField 自动继承标签作读屏名；其余控件的 accessibilityLabel 写成和标签同一句。
- 只有整行内容、没有标签的行，用 accessibilityLabel 给这一组内容起名。

## 该用 / 不该用

**该用**

- 一组只放同一件事的设置
- 说明写在标签下面，一句话讲清楚
- 行尾控件之间间距 12

**不该用**

- 在卡里再套卡
- 给设置行挂 onPress
- 把弹窗挂在卡里面（卡会裁掉弹窗）

## API

### FormGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` | `string` | — | 测试用的标识，挂在整组上；卡是 `${testID}-card` |
| `title` | `string` | — | 卡上面的小标题，写这一组管的事（「通知」） |
| `hint` | `string` | — | 卡下面的一句说明，说整组都适用的事（「改了即生效」）；只说一行的写在那一行的 description |
| `children` | `JSX.Element` | — | 一行一个 `FormRow`，行间的细线自动画，末行没有 |

\* 必填

### FormRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` | `string` | — | 测试用的标识，挂在整行上；行下的线是 `${testID}-line`，高亮层是 `${testID}-highlight` |
| `label` | `string` | — | 左边的标签（设置项的名字）。行尾控件的读屏名写同一句，TextField 自动读它 |
| `description` | `string` | — | 标签下面的灰字说明；有 error 时让给 error |
| `detail` | `string` | — | 控件左边的只读值（「agent@example.com」），也可以单独用 |
| `trailing` | `JSX.Element` | — | 行尾的控件：开关、选择框、输入框、按钮。放两个以上时自己包一行，间距 12 |
| `content` | `JSX.Element` | — | 占满整行的内容（预览卡、色点），画在标签和说明下面；给了它，detail、trailing、error 不显示 |
| `accessibilityLabel` | `string` | — | 只有 content、没有 label 时必须给：这块内容的读屏名 |
| `error` | `string \| null` | — | 错误文字，换掉 description 的位置；行尾的输入框、选择框没写 `invalid` 时跟着描红边 |
| `errorTestID` | `string` | — | 错误文字的 testID |
| `required` | `boolean` | — | 必填：标签前一个红星 |
| `highlighted` | `boolean` | — | 叠一层高亮底，用来指给人看「就是这一项」（从别处跳过来时）；何时去掉由调用方定 |
| `viewRef` | `(node: ViewRef) => void` | — | 拿到这一行的视图，用来滚动到它 |

\* 必填

## 相关

- 卡片 Card（card）
- 表单字段 Field（field）
- 列表 List（list）
- 提示 Tooltip（tooltip）
