# 行内动作 InlineAction

> 行内操作用 InlineAction；指向地址的文字用 InlineLink。两种都没有底，悬停和按下只变字。

状态：experimental，组件：InlineAction、InlineLink、LinkedText

## 引入

```tsx
import { InlineAction, InlineLink, LinkedText } from 'nacre-ui'
```

## 用法

包任意行内内容，字号和排版由调用处决定，字色用 tone 选。悬停加下划线，按下换一档字色。里面的文字不要再写颜色类，自己写了颜色的字按下时不会跟着变。

```tsx
import { Text, View, signal } from 'nsh'
import { InlineAction, Icon, TEXT_SIZE } from 'nacre-ui'

export function InlineActionUsage() {
  const opened = signal(0)
  const open = () => opened.update((n) => n + 1)
  return (
    <View class="gap-3 items-start">
      <InlineAction testID="inline-action" tone="quiet" tooltip="打开工单" onPress={open}>
        <Text class={TEXT_SIZE.small}>
          已创建工单 
          <Text class="font-medium underline">C20261125</Text>
        </Text>
      </InlineAction>
      <InlineAction accessibilityLabel="回拨 138 0000 0000" class="flex-row items-center gap-1" onPress={open}>
        <Text class={`${TEXT_SIZE.title} tabular-nums`}>138 0000 0000</Text>
        <Icon name="phone" size={12} />
      </InlineAction>
      <View class="flex-row items-center gap-1.5">
        <InlineAction testID="inline-disabled" disabled onPress={open}>
          <Text class={`${TEXT_SIZE.small} tabular-nums`}>C20261118</Text>
        </InlineAction>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>已合并，不能打开</Text>
      </View>
      <Text testID="inline-count" class={`${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>
        {`打开次数 ${opened()}`}
      </Text>
    </View>
  )
}
```

## 示例

### 段落里的链接

有链接的段落用 LinkedText，里面写文字和 InlineLink；长链接跟着段落折行，显示的字可以比完整地址短。每个链接停一次 Tab，选中的铺主色底，回车打开。排版参照 Radix Themes Link：https://www.radix-ui.com/themes/docs/components/link

```tsx
import { Text, View, signal } from 'nsh'
import { InlineLink, LinkedText, TEXT_SIZE } from 'nacre-ui'

export function InlineLinkUsage() {
  const target = signal('')
  const open = (url: string) => target.set(url)
  return (
    <View class="gap-2 w-80 max-w-full">
      <LinkedText testID="demo-link-paragraph" class={`${TEXT_SIZE.body} text-foreground`}>
        开户资料要求见 
        <InlineLink testID="demo-inline-link" label="example.com/help/account-opening-documents" href="https://example.com/help/account-opening-documents" onOpen={open} />
        ，还有疑问可以看
        <InlineLink testID="demo-inline-link-faq" label="常见问题" href="https://example.com/faq" onOpen={open} />
        。
      </LinkedText>
      <Text testID="demo-link-target" class={`${TEXT_SIZE.small} text-muted-foreground`}>{target()}</Text>
    </View>
  )
}
```

### 单独成行的链接

默认是品牌链接色；次要资料用 tone="neutral"；主色实底上用 surface="inverse"。单独成行的链接能用 Tab 停到。

```tsx
import { Text, View, signal } from 'nsh'
import { InlineLink, TEXT_SIZE } from 'nacre-ui'

export function InlineLinkTones() {
  const target = signal('')
  const open = (url: string) => target.set(url)
  const site = 'https://example.com/status'
  return (
    <View class="gap-3 items-start">
      <InlineLink testID="demo-link-brand" class={TEXT_SIZE.small} label="下载导入模板" href="https://example.com/template.xlsx" onOpen={open} />
      <InlineLink testID="demo-link-neutral" class={TEXT_SIZE.small} tone="neutral" label="example.com/status" href={site} onOpen={open} />
      <View class="h-7 px-3 rounded-lg bg-primary justify-center">
        <InlineLink testID="demo-link-inverse" class={TEXT_SIZE.small} surface="inverse" label="查看更新说明" href="https://example.com/changes" onOpen={open} />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{target()}</Text>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦入口；段落里的链接一个停一次 |
| Space / Return | 触发动作；链接用 Return 打开 |

## 无障碍

- InlineAction 默认读里面的字；要补充说明时给 accessibilityLabel，它要包含看得见的字。
- InlineLink 报 link 角色，读看得见的字，不读地址。
- 用键盘按完 InlineAction，它自己变灰时焦点先留着，走开以后才停不回来；它自己收走时给 returnFocus，写焦点交给谁。

## 该用 / 不该用

**该用**

- 不悬停也要看得出能点：加下划线、图标，或者用链接色
- 不能用时在旁边写原因

**不该用**

- 嵌套可点控件
- 给里面的文字写颜色类

## API

### InlineAction

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `accessibilityLabel` | `string` | — | 读屏名。不给就读里面的字；给的话要包含看得见的字，同一组里不要重名 |
| `label` | `string` | — | 旧写法，效果一样 已弃用，用 `accessibilityLabel` |
| `tooltip` | `string` | — | 悬停时的说明；键盘走到时，macOS 上不出，别的平台也出 |
| `tone` | `'neutral' \| 'quiet' \| 'brand'` | `'neutral'` | 字色，悬停加下划线，按下换一档。neutral 是正文色，quiet 是次要色，brand 是品牌链接色。 里面的文字不要再写颜色类：自己写了颜色的字，按下时不会跟着变 |
| `padded` | `boolean` | — | 默认左右各 6pt 点击区、向外挂出（文字与上下文字对齐）；整块自己排版时关闭 |
| `disabled` | `boolean` | — | 不能用：整体淡到 40%，按下没有反应；原因写在旁边 |
| `onPress` | `() => void` | — | 按下时调用 |
| `class` | `string` | — | 布局类；里面有图标时用它排成一行 |
| `testID` | `string` | — | 测试用的标识 |
| `viewRef` | `(node: ViewRef) => void` | — | 拿到这个按钮的节点，用来把焦点交给它 |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | 按完自己就收走的（删掉一行、清空、换层）：收走那一刻键盘焦点还在它上面，就交给这个，例如顶上来的那一行的删除钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点 |
| `children` | `JSX.Element` | — | 可按的内容：文字，可以带图标 |

\* 必填

### InlineLink

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — | 显示的文字；可短于完整地址 |
| `href` * | `string` | — | 完整目的地，由调用方打开；独立链接以此命名，macOS 段内链接读可见文字 |
| `onOpen` * | `(href: string) => void` | — | 按下时调用，参数是 `href`；在这里打开浏览器或应用里的页面 |
| `tone` | `'brand' \| 'neutral' \| 'inverse'` | `'brand'` | 字色。brand 是品牌链接色；次要资料用 neutral。都带下划线，悬停时字色换成正文色 （`'inverse'` 是旧写法，已弃用，改用 `surface="inverse"`，效果一样） |
| `surface` | `'default' \| 'inverse'` | `'default'` | 放在哪种底上。`inverse` 是主色底（`bg-primary`）：字用 `primary-foreground`，悬停时下划线加粗，按下时底色深一档 |
| `class` | `string` | — | 字号和布局类；颜色用 `tone`、`surface` 选 |
| `testID` | `string` | — | 测试用的标识 |

\* 必填

### LinkedText

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element` | — | 段落的内容：文字和 `InlineLink` 混着写 |
| `class` | `string` | — | 段落的字号、颜色和布局类 |
| `testID` | `string` | — | 测试用的标识 |

\* 必填
