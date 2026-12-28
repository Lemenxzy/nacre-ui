# 标题栏与底部导航

> 手机一级页面用 TouchNavigationBar 显示当前标题，用 TouchTabBar 在底部切换目的地，右侧单独的圆钮（如搜索）给它的 action。底部导航为安全区留白，支持显示未读计数。

状态：experimental，组件：TouchNavigationBar、TouchTabBar、TouchTabBarAction

## 引入

```tsx
import { TouchNavigationBar, TouchTabBar, TouchTabBarAction } from 'nacre-ui'
```

## 切换一级页面

点底部「会话」或「我的」切换页面。顶部标题和底部选中项都取自同一份状态。右侧圆钮是 action：有它时胶囊靠左，两边各占各的位置。

```tsx
import { View, signal } from 'nsh'
import { TouchNavigationBar, TouchTabBar } from 'nacre-ui'

export function TouchNavigationUsage() {
  const tabs = () => [
    { value: 'chats', label: '会话', icon: 'chat' as const, count: 3, testID: 'touch-example-chats' },
    { value: 'me', label: '我的', icon: 'user' as const, testID: 'touch-example-me' },
  ]
  const page = signal('chats')
  const searching = signal(false)
  const searchLabel = () => '搜索'
  return (
    <View class="mx-4 h-55 rounded-xl overflow-hidden border border-border bg-plane">
      <TouchNavigationBar testID="touch-example-title" title={searching() ? searchLabel() : tabs().find((t) => t.value === page())!.label} />
      <TouchTabBar
        testID="demo-touch-tabs"
        tabs={tabs()}
        value={page()}
        onChange={(v) => { searching.set(false); page.set(v) }}
        action={{ testID: 'touch-example-search', icon: 'search', label: searchLabel(), onPress: () => searching.set(true) }}
      />
    </View>
  )
}
```

## 示例

### 返回和「完成」

二级页左侧给 back 画返回箭头，右侧的主操作给 primary。没有可保存的改动时禁用它：改了昵称「完成」才能点，点「返回」放弃改动。

```tsx
import { View, signal } from 'nsh'
import { Field, TextField, TouchNavigationBar } from 'nacre-ui'

export function TouchNavigationDetail() {
  const saved = signal('Amy')
  const name = signal('Amy')
  const changed = () => name().trim() !== '' && name() !== saved()
  return (
    <View class="mx-4 rounded-xl overflow-hidden border border-border bg-plane">
      <TouchNavigationBar
        title="编辑资料"
        left={{ back: true, label: '返回', onPress: () => name.set(saved()), testID: 'touch-profile-back' }}
        right={{ primary: true, label: '完成', disabled: !changed(), onPress: () => saved.set(name()), testID: 'touch-profile-done' }}
      />
      <Field class="mx-4 mt-2 mb-4 p-4 rounded-xl bg-card" label="昵称" description={`客户看到的名字：${saved()}`}>
        <TextField testID="touch-profile-name" class="w-full" value={name()} onChange={(value) => name.set(value)} />
      </Field>
    </View>
  )
}
```

### 标题很长

标题居中，两侧操作占去的宽度两头一起让，放不下就截断。

```tsx
import { View } from 'nsh'
import { TouchNavigationBar } from 'nacre-ui'

export function TouchNavigationLongTitle() {
  return (
    <View class="mx-4 rounded-xl overflow-hidden border border-border bg-plane">
      <TouchNavigationBar
        testID="touch-long-title"
        title="陈智源提交的港股开户补充资料与地址证明"
        left={{ back: true, label: '返回', onPress: () => {} }}
        right={{ label: '更多', onPress: () => {} }}
      />
    </View>
  )
}
```

### 四个目的地

每格最宽 88，放不下一起收窄。未读数画在图标右上角，超过 99 写 99+。

```tsx
import { View, signal } from 'nsh'
import { TouchTabBar } from 'nacre-ui'

export function TouchNavigationFourTabs() {
  const page = signal('chats')
  const tabs = () => [
    { value: 'chats', label: '会话', icon: 'chat' as const, count: 128, testID: 'touch-four-chats' },
    { value: 'tickets', label: '工单', icon: 'clipboard-list' as const, count: 3, testID: 'touch-four-tickets' },
    { value: 'calls', label: '电话', icon: 'phone' as const, disabled: true, testID: 'touch-four-calls' },
    { value: 'me', label: '我的', icon: 'user' as const, testID: 'touch-four-me' },
  ]
  return (
    <View class="mx-4 h-30 rounded-xl overflow-hidden border border-border bg-plane">
      <TouchTabBar
        testID="touch-four"
        tabs={tabs()}
        value={page()}
        onChange={(v) => page.set(v)}
        action={{ testID: 'touch-four-search', icon: 'search', label: '搜索', onPress: () => {} }}
      />
    </View>
  )
}
```

### 单独的圆钮

页面用系统 tab 栏时，用 TouchTabBarAction 补右侧那颗圆钮，bottom 传系统栏的底边距。旁边是 TouchTabBar 时用它的 action。

```tsx
import { View } from 'nsh'
import type { JSX } from 'nsh'
import { TouchTabBarAction } from 'nacre-ui'

export function TouchTabBarActionAlone() {
  const frame = (button: JSX.Element) => <View class="flex-1 h-30 rounded-xl overflow-hidden border border-border bg-plane">{button}</View>
  return (
    <View class="mx-4 flex-row gap-3">
      {frame(<TouchTabBarAction testID="touch-alone-search" icon="search" label="搜索" onPress={() => {}} />)}
      {frame(<TouchTabBarAction testID="touch-alone-new" icon="plus" label="新会话" disabled onPress={() => {}} />)}
    </View>
  )
}
```

## 无障碍

- 每个目的地提供文字标签。当前项在底部导航的页签组中读作选中。
- 有未读数时，读屏名写「会话，3 条未读」。
- tab 栏旁的圆钮只有图标，要给 label，读屏读它。

## 该用 / 不该用

**该用**

- 在内容容器的底部使用 touchTabBarInset() 留出滚动空间。
- 每个目的地提供易辨认的短名和图标。
- 底部有 TouchTabBar 时，圆钮写进它的 action。

**不该用**

- 用底部导航切换某一块内容里的局部视图。

## API

### TouchNavigationBar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` * | `string` | — | 当前页的标题，居中；两侧操作占去的宽度按宽的那边两头一起让，放不下就截断 |
| `left` | `TouchNavigationAction` | — | 左侧操作，一般是返回 |
| `right` | `TouchNavigationAction` | — | 右侧操作（「完成」「更多」） |
| `class` | `string` | — | 根节点的布局类（外边距），不改高和底色 |
| `testID` | `string` | — | 根节点的 testID |

\* 必填

### TouchTabBar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `V` | — | 当前目的地（受控） |
| `tabs` * | `readonly TouchTab<V>[]` | — | 目的地，从左到右排，2–5 个 |
| `onChange` * | `(value: V) => void` | — | 点按一格时调用，点当前这格也会来（回到顶部由应用决定） |
| `action` | `TouchTabBarButton` | — | 右侧单独的一颗圆钮（搜索）。有它时胶囊靠左，两边各占各的位置；格子放不下就收窄 |
| `class` | `string` | — | 外层的布局类，不改颜色和圆角 |
| `testID` | `string` | — | 胶囊的 testID；选中块是 `${testID}-lens` |

\* 必填

### TouchTabBarAction

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` * | `IconName` | — | 24 的图标 |
| `label` * | `string` | — | 读屏名：圆钮只有图标 |
| `onPress` * | `() => void` | — | 点按时调用 |
| `disabled` | `boolean` | — | 不可点：变淡，读屏报禁用 |
| `testID` | `string` | — | 圆钮的 testID |
| `bottom` | `number` | — | 离屏幕底边的距离；默认与 TouchTabBar 同一底线。旁边是系统 tab 栏时传它的底边距（两者底线不同） |
| `class` | `string` | — | 外层的布局类，不改颜色和圆角 |

\* 必填

## 相关

- 页签 Tabs（tabs）
