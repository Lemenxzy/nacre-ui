# 标题栏与底部导航

> 手机一级页面使用 TouchNavigationBar 显示当前标题，使用 TouchTabBar 在底部切换目的地，TouchTabBarAction 是 tab 栏右侧单独的一颗圆钮（如搜索）。底部导航为安全区留白，支持显示未读计数。

状态：experimental，组件：TouchNavigationBar、TouchTabBar、TouchTabBarAction

## 引入

```tsx
import { TouchNavigationBar, TouchTabBar, TouchTabBarAction } from 'nacre-ui'
```

## 切换一级页面

点底部「会话」或「我的」切换页面。顶部标题和底部选中项都取自同一份状态。右侧圆钮是 tab 栏旁的单独操作。

```tsx
import { View, signal } from 'nsh'
import { TouchNavigationBar, TouchTabBar, TouchTabBarAction } from 'nacre-ui'

export function TouchNavigationUsage() {
  const tabs = () => [
    { value: 'chats', label: '会话', icon: 'chat' as const, testID: 'touch-example-chats' },
    { value: 'me', label: '我的', icon: 'user' as const, testID: 'touch-example-me' },
  ]
  const page = signal('chats')
  const searching = signal(false)
  const searchLabel = () => '搜索'
  return <View class="mx-4 h-55 rounded-xl overflow-hidden bg-plane">
    <TouchNavigationBar testID="touch-example-title" title={searching() ? searchLabel() : tabs().find((t) => t.value === page())!.label} />
    <TouchTabBar testID="demo-touch-tabs" tabs={tabs()} value={page()} onChange={(v) => { searching.set(false); page.set(v) }} />
    <TouchTabBarAction testID="touch-example-search" icon="search" label={searchLabel()} onPress={() => searching.set(true)} />
  </View>
}
```

## 无障碍

- 每个目的地提供文字标签。当前项在底部导航的页签组中读作选中。
- tab 栏旁的圆钮只有图标，要给 label，读屏读它。

## 该用 / 不该用

**该用**

- 在内容容器的底部使用 touchTabBarInset() 留出滚动空间。
- 每个目的地提供易辨认的短名和图标。

**不该用**

- 用底部导航切换某一块内容里的局部视图。

## API

### TouchNavigationBar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` * | `string` | — |  |
| `left` | `TouchNavigationAction` | — |  |
| `right` | `TouchNavigationAction` | — |  |
| `testID` | `string` | — |  |

\* 必填

### TouchTabBar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `V` | — |  |
| `tabs` * | `readonly TouchTab<V>[]` | — |  |
| `onChange` * | `(value: V) => void` | — |  |
| `testID` | `string` | — |  |

\* 必填

### TouchTabBarAction

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` * | `IconName` | — |  |
| `label` * | `string` | — |  |
| `onPress` * | `() => void` | — |  |
| `testID` | `string` | — |  |
| `bottom` | `number` | — | 离屏幕底边的距离；默认与 TouchTabBar 同一底线。旁边是系统 tab 栏时传它的底边距（两者底线不同） |

\* 必填

## 相关

- 页签 Tabs（tabs）
