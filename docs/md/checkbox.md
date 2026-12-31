# 勾选 Checkbox

> 多选与开关式确认，支持半选。框用 CheckBox，带说明文字、整行可点的用 CheckRow；回调统一 onChange(checked)。

状态：stable，组件：CheckBox、CheckRow、CheckMark

## 引入

```tsx
import { CheckBox, CheckRow, CheckMark } from 'nacre-ui'
```

## 用法

```tsx
import { signal } from 'nsh'
import { CheckRow } from 'nacre-ui'

export function CheckboxUsage() {
  const notify = signal(true)
  return <CheckRow class="self-start" label="同时通知协作人" checked={notify()} onChange={(checked) => notify.set(checked)} />
}
```

## 示例

### 全选与半选

父项按子项算：全选、全不选、部分选（mixed）；点父项全选或全清。勾从左往右画出来，取消时淡出。半选时横杠从中间伸开。

```tsx
import { View, signal } from 'nsh'
import { CheckRow } from 'nacre-ui'

const teams = () => ['香港团队', '新加坡团队', '高净值专线']

export function CheckboxIndeterminate() {
  const TEAMS = teams()
  const picked = signal<string[]>([TEAMS[0]])
  const all = () => picked().length === TEAMS.length
  const some = () => picked().length > 0 && !all()
  const toggle = (team: string, on: boolean) => picked.update((list) => (on ? [...list, team] : list.filter((t) => t !== team)))
  return (
    <View class="w-60 max-w-full gap-1">
      <CheckRow label="全部团队" checked={all()} mixed={some()} onChange={(on) => picked.set(on ? [...TEAMS] : [])} />
      <View class="pl-6 gap-1">
        {TEAMS.map((team) => (
          <CheckRow label={team} checked={picked().includes(team)} onChange={(on) => toggle(team, on)} />
        ))}
      </View>
    </View>
  )
}
```

### 整行

CheckRow 整行可点，文字就是读屏名；适合设置项与筛选列表。悬停的浅底左右各伸出 6，框仍和上面的标签左对齐。

```tsx
import { View, signal } from 'nsh'
import { CheckRow } from 'nacre-ui'

export function CheckboxRows() {
  const sound = signal(true)
  const badge = signal(false)
  return (
    <View class="w-65 max-w-full gap-1">
      <CheckRow label="新消息播放提示音" checked={sound()} onChange={(v) => sound.set(v)} />
      <CheckRow label="Dock 显示未读数" checked={badge()} onChange={(v) => badge.set(v)} />
      <CheckRow label="由管理员统一设置" checked={false} disabled onChange={() => {}} />
    </View>
  )
}
```

### 只画框

整行由自己排、整行可点时，用 CheckMark 画框，和 CheckBox 一个样。它不能单独点，也没有读屏名：点击、角色和名字由外面那一行给，外层挂 group，框会跟着整行的悬停、按下变深。

```tsx
import { Text, View } from 'nsh'
import { CheckMark, TEXT_SIZE } from 'nacre-ui'

export function CheckMarkUsage() {
  const marks = [
    { label: '没勾', checked: false },
    { label: '勾上', checked: true },
    { label: '半选', checked: false, mixed: true },
  ]
  return (
    <View class="flex-row flex-wrap items-center gap-6">
      {marks.map((mark) => (
        <View class="flex-row items-center gap-2">
          <CheckMark checked={mark.checked} mixed={mark.mixed} />
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{mark.label}</Text>
        </View>
      ))}
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦 |
| Space | 切换勾选 |

## 无障碍

- role 是 checkbox，勾选态读作 checked / unchecked / mixed。
- CheckBox 旁边没有看得见的字，accessibilityLabel 必填；CheckRow 的 label 看得见，也是读屏名。
- 禁用项不进 Tab 序列。

## 该用 / 不该用

**该用**

- 多选、或「确认后才生效」的设置用勾选
- 一组相关项给全选父项（半选）

**不该用**

- 立即生效的开关用勾选（用 Switch）
- 互斥选项用勾选（用 Radio）

## API

### CheckBox

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` * | `boolean` | — | 勾上没有，由调用方保管 |
| `mixed` | `boolean` | — | 半选（全选列表头、树的父节点）：画横杠，读屏报 mixed；点一下的去向由 onChange 决定 |
| `disabled` | `boolean` | — | 不能点：整体降到 40%，不进 Tab 顺序，悬停、按下没有反应 |
| `accessibilityLabel` | `string` | — | 读屏名。框旁边没有看得见的字，必须给；一列里的几个写清是哪一行（「选择第 2 行」） |
| `label` | `string` | — | 旧名，改用 `accessibilityLabel`；两个都给时以 accessibilityLabel 为准。 |
| `onChange` * | `(checked: boolean) => void` | — | 回调与勾选家族一致：拿到点击后应有的新值（!checked；半选时为 true） |
| `class` | `string` | — | 布局类（外边距、自身对齐） |
| `testID` | `string` | — | 测试用的标识，挂在点击区上；看得见的框是 `${testID}-box` |

\* 必填

### CheckRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` * | `boolean` | — | 勾上没有，由调用方保管 |
| `mixed` | `boolean` | — | 半选（父项部分子项勾选）：画横杠，读屏报 mixed |
| `label` * | `string` | — | 框后面看得见的字，也是读屏名；给了 children 就只当读屏名 |
| `onChange` * | `(checked: boolean) => void` | — | 点一下、按空格时调用，拿到应有的新值（!checked；半选时为 true） |
| `disabled` | `boolean` | — | 不能点：整行降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边 |
| `testID` | `string` | — | 测试用的标识，挂在整行上 |
| `class` | `string` | — | 布局类（宽、外边距、flex）。浅底左右各伸出 6，用外边距收回，框和上面的标签照样左对齐；几项横排时间距至少 12，两块点击区才不重叠 |
| `children` | `JSX.Element` | — | 代替 label 摆在框后面的内容（名称加说明、标签）；不给就显示 label |

\* 必填

### CheckMark

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` * | `boolean` | — | 勾上：填主色，中间画勾 |
| `mixed` | `boolean` | — | 半选：填主色，中间画横杠；和 checked 一起给时画横杠 |
| `testID` | `string` | — | 测试用的标识，挂在框上 |

\* 必填

## 相关

- 开关 Switch（switch）
- 单选 Radio（radio）
