# 通话表头 CallPanelHeader

> 来电、拨号浮层的表头：标题、热线或外显号码、可选的关闭等操作，沿用浮层表面，用分隔线和内容分开。

状态：experimental，组件：CallPanelHeader

## 引入

```tsx
import { CallPanelHeader } from 'nacre-ui/call'
```

## 来电与拨号表头

来电显示标题和热线，拨号面板显示外显号码与关闭按钮。表头沿用弹框表面，图标直接给图标名。

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, IconButton, TEXT_SIZE, TOUCH, TextField } from 'nacre-ui'
import { CallPanelHeader } from 'nacre-ui/call'

const Panel = (props: { children: JSX.Element }) => <View class={`${TOUCH ? 'w-full' : 'w-64'} rounded-xl border border-border bg-popover overflow-hidden`}>{props.children}</View>

const Caller = () => (
  <View class="px-4 py-3 gap-0.5">
    <Text class={`${TEXT_SIZE.body} font-medium text-popover-foreground`}>林嘉怡</Text>
    <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>+852 5555 0123</Text>
  </View>
)

const hotline = () => '香港热线'

const closeLabel = () => '关闭'

export function CallPanelHeaderExample() {
  const ringing = signal(true)
  const dialer = signal(true)
  const number = signal('')
  let ring: ViewRef | undefined
  let dial: ViewRef | undefined
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <If when={ringing()} else={<Button size="sm" testID="demo-incoming-again" viewRef={(node) => (ring = node)} onPress={() => ringing.set(true)}>再来一通</Button>}>
        <Panel>
          <CallPanelHeader testID="demo-incoming-header" title="来电呼入" meta={hotline()} icon="phone-incoming" returnFocus={() => ring}
            actions={<IconButton icon="chevron-down" label="先收起" testID="demo-incoming-hide" onPress={() => ringing.set(false)} />} />
          <Caller />
        </Panel>
      </If>
      <If when={dialer()} else={<Button size="sm" testID="demo-dialer-again" viewRef={(node) => (dial = node)} onPress={() => dialer.set(true)}>打开拨号盘</Button>}>
        <Panel>
          <CallPanelHeader testID="demo-dialer-header" title={hotline()} subtitle="+852 5555 0100" returnFocus={() => dial}
            actions={<IconButton icon="close" label={closeLabel()} testID="demo-dialer-close" onPress={() => dialer.set(false)} />} />
          <View class="px-4 py-3 flex-row items-center gap-2">
            <TextField class="flex-1" accessibilityLabel="要拨的号码" placeholder="输入号码" value={number()} onChange={(value) => number.set(value)} />
            <Button size="sm" variant="primary" icon="phone" disabled={!number()} onPress={() => number.set('')}>呼叫</Button>
          </View>
        </Panel>
      </If>
    </View>
  )
}
```

## 示例

### 只有标题，和很长的字

没有操作时高 40，有操作时高 48。热线名、号码太长时各自省略，悬停看全文；行尾的热线名最多占六成，标题总看得见。

```tsx
import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { IconButton, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { CallPanelHeader } from 'nacre-ui/call'

const Panel = (props: { children: JSX.Element }) => <View class={`${TOUCH ? 'w-full' : 'w-64'} rounded-xl border border-border bg-popover overflow-hidden`}>{props.children}</View>

const Caller = () => (
  <View class="px-4 py-3 gap-0.5">
    <Text class={`${TEXT_SIZE.body} font-medium text-popover-foreground`}>林嘉怡</Text>
    <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>+852 5555 0123</Text>
  </View>
)

const hotline = () => '香港热线'

const closeLabel = () => '关闭'

export function CallPanelHeaderText() {
  const long = () => '香港新客开户与入金咨询热线'
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <Panel>
        <CallPanelHeader testID="demo-plain-header" title="正在呼叫" />
        <Caller />
      </Panel>
      <Panel>
        <CallPanelHeader testID="demo-long-header" title="来电呼入" meta={long()} icon="phone-incoming" />
        <Caller />
      </Panel>
      <Panel>
        <CallPanelHeader title={long()} subtitle="外显号码 +852 5555 0100 转 8021，仅工作日可回拨"
          actions={<IconButton icon="close" label={closeLabel()} />} />
        <Caller />
      </Panel>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 移动到表头里的操作 |

## 无障碍

- 标题与热线是文字，读屏照读。
- 关闭等操作各有自己的名称。
- 用键盘收起面板以后，焦点交给 returnFocus：打开面板的那颗按钮。

## 该用 / 不该用

**该用**

- 业务负责拨号、接听、挂断和计时
- 有操作时放进 actions，表头自动加高到 48

**不该用**

- 给弹框表头铺整块品牌色

## API

### CallPanelHeader

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` * | `string` | — | 表头的标题：来电状态，或拨号用的热线 |
| `subtitle` | `string` | — | 标题下面一行小字：外显号码 |
| `meta` | `string` | — | 行尾的小字：来电打的是哪条热线。最多占表头的六成，长了自己省略 |
| `icon` | `IconName \| IconRender` | — | 标题前的图标，14，成功色。给图标名；应用自己的 SVG 传函数，按收到的大小和颜色画 |
| `actions` | `JSX.Element` | — | 行尾的操作（关闭、收起）。给了表头就从 40 加高到 48 |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | 用键盘按了表头里的操作、面板跟着收起时，焦点交给谁：打开面板的那颗按钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起 |
| `testID` | `string` | — | 表头根节点的标识 |
| `subtitleTestID` | `string` | — | 小字那一行的标识 |
| `class` | `string` | — | 只放布局：外边距、伸缩 |

\* 必填

## 相关

- 侧栏状态入口 SidebarStatusEntry（sidebar-status-entry）
- 工具栏按钮 ToolbarButton（toolbar-button）
- 浮层 Popover（popover）
