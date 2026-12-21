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
  return (
    <View class="w-96 max-w-full">
      <FormGroup testID="form-group-layout">
        <FormRow testID="form-row-note" label="通知权限" description="会弹出一次系统授权，之后可随时在系统设置里关闭。" trailing={<Switch testID="form-switch-note" accessibilityLabel="note" checked={a()} onChange={(v) => a.set(v)} />} />
        <FormRow testID="form-row-plain" label="声音提醒" trailing={<Switch testID="form-switch-plain" accessibilityLabel="plain" checked={b()} onChange={(v) => b.set(v)} />} />
        <FormRow testID="form-row-long" label="当前会话收到新消息时，即使窗口在后台也播放提示音，并在程序坞显示角标，方便你在处理其他窗口、查阅资料或开会共享屏幕时，也不会漏掉任何一条新消息" trailing={<Switch testID="form-switch-long" accessibilityLabel="long" checked={b()} onChange={(v) => b.set(v)} />} />
        <FormRow testID="form-row-error" label="昵称" description="客户看到的名字" error="请输入昵称" errorTestID="form-row-error-msg" trailing={<View class="w-64"><TextField size="md" testID="form-nickname" value="" invalid onChange={() => {}} /></View>} />
      </FormGroup>
    </View>
  )
}
```

### 整行内容与高亮

content 替换标签列与控件列；给了 label 时标签与说明画在内容上方，不给时必须给 accessibilityLabel。highlighted 为真时叠一层业务高亮底，何时去掉由调用方定。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, FormGroup, FormRow, SwatchPicker } from 'nacre-ui'

export function FormGroupContent() {
  const lit = signal(false)
  const skin = signal('olo')
  return (
    <View class="gap-3">
      <FormGroup testID="form-group-content" title="显示">
        <FormRow
          testID="form-row-content-labeled"
          label="主题色"
          description="主按钮、焦点环与选中项的颜色"
          highlighted={lit()}
          content={<View testID="form-content-labeled"><SwatchPicker accessibilityLabel="swatch" options={[{ value: 'olo', label: 'Olo', color: '#6e56cf' }, { value: 'whale', label: 'Whale', color: '#00a3a3' }]} value={skin()} onChange={(v) => skin.set(v)} /></View>}
        />
        <FormRow testID="form-row-content-bare" accessibilityLabel="主题" content={<Text>预览卡</Text>} />
      </FormGroup>
      <Button testID="form-row-flash-toggle" size="sm" variant="outline" onPress={() => lit.set(!lit())}>切换高亮</Button>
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
| `testID` | `string` | — |  |
| `title` | `string` | — |  |
| `hint` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

### FormRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` | `string` | — |  |
| `label` | `string` | — |  |
| `description` | `string` | — |  |
| `detail` | `string` | — |  |
| `trailing` | `JSX.Element` | — |  |
| `content` | `JSX.Element` | — |  |
| `accessibilityLabel` | `string` | — |  |
| `error` | `string \| null` | — |  |
| `errorTestID` | `string` | — |  |
| `required` | `boolean` | — |  |
| `highlighted` | `boolean` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |

\* 必填

## 相关

- 卡片 Card（card）
- 表单字段 Field（field）
- 列表 List（list）
- 提示 Tooltip（tooltip）
