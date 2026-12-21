# 通话表头 CallPanelHeader

> 来电、拨号浮层的表头：标题、热线或外显号码、可选的关闭等操作，沿用浮层表面，用分隔线和内容分开。

状态：experimental，组件：CallPanelHeader

## 引入

```tsx
import { CallPanelHeader } from 'nacre-ui/call'
```

## 来电与拨号表头

来电显示标题和热线，拨号面板可显示外显号码与关闭按钮。标题沿用弹框表面。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Icon, IconButton, TEXT_SIZE } from 'nacre-ui'
import { CallPanelHeader } from 'nacre-ui/call'

export function CallPanelHeaderExample() {
  const hotline = '香港热线'
  const dialer = signal(true)
  return (
    <View class="flex-row flex-wrap gap-3">
      <View class="w-64 rounded-lg border border-border bg-popover overflow-hidden">
        <CallPanelHeader testID="demo-incoming-header" title="来电呼入" meta={hotline}
          icon={(glyph) => <Icon name="phone" size={glyph.size} color={glyph.color} />} />
        <Text class={`px-4 py-3 ${TEXT_SIZE.body} text-popover-foreground`}>+852 5555 0123</Text>
      </View>
      <If when={dialer()} else={<Button size="sm" onPress={() => dialer.set(true)}>打开拨号盘</Button>}>
        <View class="w-64 rounded-lg border border-border bg-popover overflow-hidden">
          <CallPanelHeader testID="demo-dialer-header" title={hotline} subtitle="+852 5555 0100"
            actions={<IconButton icon="close" label="关闭" onPress={() => dialer.set(false)} />} />
        </View>
      </If>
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
| `title` * | `string` | — |  |
| `subtitle` | `string` | — |  |
| `meta` | `string` | — |  |
| `icon` | `IconRender` | — |  |
| `actions` | `JSX.Element` | — |  |
| `testID` | `string` | — |  |
| `subtitleTestID` | `string` | — |  |

\* 必填

## 相关

- 侧栏状态入口 SidebarStatusEntry（sidebar-status-entry）
- 工具栏按钮 ToolbarButton（toolbar-button）
- 浮层 Popover（popover）
