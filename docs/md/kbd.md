# 键帽 Kbd

> 在提示、帮助与空态里显示快捷键：高 16、最小宽 16 的细边键帽。图标钮与菜单项的快捷键用它们自己的 shortcut，不要手拼。

状态：stable，组件：Kbd

## 引入

```tsx
import { Kbd } from 'nacre-ui'
```

## 用法

```tsx
import { Kbd } from 'nacre-ui'

export function KbdUsage() {
  return <Kbd>⌘K</Kbd>
}
```

## 示例

### 组合键

一个组合写在一枚键帽里，修饰键按 macOS 顺序 ⌃⌥⇧⌘ 排在前面；单键写名字（Esc、Return）。

```tsx
import { View } from 'nsh'
import { Kbd } from 'nacre-ui'

export function KbdKeys() {
  return (
    <View class="flex-row items-center gap-2">
      <Kbd>⌘K</Kbd>
      <Kbd>⇧⌘E</Kbd>
      <Kbd>⌃⌘S</Kbd>
      <Kbd>Esc</Kbd>
      <Kbd>Return</Kbd>
    </View>
  )
}
```

### 放在文字里

帮助与空态里的说明句，键帽和文字同一行、居中对齐。

```tsx
import { Text, View } from 'nsh'
import { Kbd, TEXT_SIZE } from 'nacre-ui'

export function KbdInline() {
  return (
    <View class="gap-2">
      <View class="flex-row items-center gap-1.5">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>按</Text>
        <Kbd>⌘K</Kbd>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>搜索会话</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>按</Text>
        <Kbd>Esc</Kbd>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>关闭预览</Text>
      </View>
    </View>
  )
}
```

### 很长的组合

键帽按内容变宽，不换行、不截断；放不下时让旁边的说明先截断。

```tsx
import { Text, View } from 'nsh'
import { Kbd, TEXT_SIZE } from 'nacre-ui'

export function KbdLong() {
  return (
    <View class="w-60 max-w-full gap-2">
      <View class="flex-row items-center justify-between gap-2">
        <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground`}>全部标成已读</Text>
        <Kbd>⌃⌥⇧⌘ Return</Kbd>
      </View>
      <View class="flex-row items-center justify-between gap-2">
        <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground`}>下一个会话</Text>
        <Kbd>Page Down</Kbd>
      </View>
    </View>
  )
}
```

### 没有边

搜索框自己已经有边界，右端的键帽用 variant="plain"，免得框里再套一个框。

```tsx
import { View, signal } from 'nsh'
import { Kbd, SearchField } from 'nacre-ui'

export function KbdBare() {
  const query = signal('')
  return (
    <View class="w-60 max-w-full">
      <SearchField
        variant="filled"
        value={query()}
        onChange={(v) => query.set(v)}
        placeholder="搜索会话"
        accessibilityLabel="搜索会话"
        trailing={<If when={!query()}><Kbd variant="plain">⌘K</Kbd></If>}
      />
    </View>
  )
}
```

### 放在有色底上

主色实底上用 surface="inverse"，只描边、不铺底，字用按钮的前景色。surface="raised" 是浮起的键帽，高 24，自己带卡片底，放在半透明填充的搜索入口里。surface="chrome" 给铺着半透明底、悬停和按下还会加深的控件（命令面板的入口），字深一档，底最深时也读得清。

```tsx
import { Text, View } from 'nsh'
import { Kbd, TEXT_SIZE } from 'nacre-ui'

export function KbdSurfaces() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <View class="h-7 px-3 rounded-lg bg-primary flex-row items-center gap-2">
        <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>发送</Text>
        <Kbd surface="inverse">⌘↩</Kbd>
      </View>
      <View class="h-9 pl-3 pr-1.5 rounded-lg bg-fill-subtle flex-row items-center gap-6">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>跳到任意页面</Text>
        <Kbd surface="raised">⌘K</Kbd>
      </View>
      <View class="h-7 pl-3 pr-2 rounded-full bg-fill-subtle flex-row items-center gap-6">
        <Text class={`${TEXT_SIZE.small} text-text-secondary`}>搜索或执行操作</Text>
        <Kbd surface="chrome">⌘K</Kbd>
      </View>
    </View>
  )
}
```

## 无障碍

- 键帽是普通文字，读屏按字符念；说明句要把动作写成文字（「按 ⌘K 搜索会话」）。

## 该用 / 不该用

**该用**

- 用 macOS 符号（⌘ ⇧ ⌥ ⌃）
- 一个组合一枚键帽
- 图标钮、菜单项用各自的 shortcut 属性

**不该用**

- 把快捷键拼进按钮文字
- 把每个修饰键拆成单独的键帽

## API

### Kbd

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` * | `string` | — | 键名，用 macOS 符号；一个组合写在一枚键帽里（⇧⌘E） |
| `variant` | `KbdVariant` | `'outlined'` | `outlined` 是 1pt 细边。`plain` 没有边，放在自己已经有边界的控件里（搜索框右端） |
| `surface` | `'default' \| 'inverse' \| 'raised' \| 'chrome'` | `'default'` | 放在哪种底上。`default` 是页面、卡片和浮层。`inverse` 是主色实底，边和字用按钮的前景色，不铺底。 `raised` 是浮起的键帽，高 24，自己带卡片底和近影。`chrome` 用在铺着半透明底、悬停和按下还会再加深的控件里 （CommandTrigger），字深一档，底最深时也读得清 |
| `bare` | `boolean` | — | 旧写法，效果和 `variant="plain"` 一样 已弃用，用 `variant="plain"` |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | — | 测试用的标识，挂在键帽上 |

\* 必填

## 相关

- 图标钮 IconButton（icon-button）
- 下拉菜单 DropdownMenu（dropdown-menu）
- 提示 Tooltip（tooltip）
