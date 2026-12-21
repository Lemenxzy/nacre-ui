# 侧栏状态入口 SidebarStatusEntry

> 侧栏里带状态的入口（电话）：展开时与导航项同形的 36 高一行，行尾是状态文字与一个常驻操作；收起时 36 见方图标叠状态点。按下原地长出 GrowMenu。

状态：experimental，组件：SidebarStatusEntry

## 引入

```tsx
import { SidebarStatusEntry } from 'nacre-ui'
```

## 用法

trailing 写状态（离线 / 香港热线，在线 / 出错原因），action 放一个 IconButton xs 的常驻操作（在按钮之外，不嵌套）；menu 给了就像账号行一样原地长出菜单，勾选项写 keepOpen 选了不收。

```tsx
import { View, signal } from 'nsh'
import { IconButton, PresenceDot, SidebarStatusEntry, TEXT_SIZE, SeparatedText, joinText } from 'nacre-ui'

export function SidebarStatusEntryUsage() {
  const open = signal(false)
  const online = signal(false)
  const title = () => '电话'
  const statusParts = () => (online() ? ['香港热线', '在线'] : ['离线'])
  return (
    <View class="w-60 p-2 rounded-xl border border-border">
      <SidebarStatusEntry
        testID="sidebar-status"
        title={title()}
        label={joinText([title(), ...statusParts()])}
        icon="headset"
        collapsed={false}
        trailing={() => <SeparatedText class={`truncate ${TEXT_SIZE.small} text-muted-foreground`} parts={statusParts()} />}
        overlay={(inMenu) => <If when={online()}><PresenceDot ring kind="online" label={joinText(statusParts())} testID={inMenu ? undefined : 'sidebar-status-dot'} /></If>}
        action={<IconButton testID="sidebar-status-action" size="xs" surface="chrome" icon="phone" label="拨号" onPress={() => {}} />}
        onPress={() => open.set(true)}
        menu={{
          open: open(),
          onClose: () => open.set(false),
          testID: 'sidebar-status-menu',
          closeTestID: 'sidebar-status-close',
          items: [
            { label: '香港热线', checked: online(), keepOpen: true, onSelect: () => online.set(!online()) },
            { type: 'separator' },
            { label: '拨号…', shortcut: '⌃⌘N', disabled: !online(), onSelect: () => {} },
          ],
        }}
      />
    </View>
  )
}
```

## 示例

### 侧栏收起时

只剩图标，overlay 状态点压在右下角（同头像状态点）；菜单仍按 240 宽长出。leading 用计时代替图标（通话中），这时一般不给 menu、由 onPress 打开浮层。

```tsx
import { Text, View, signal } from 'nsh'
import { PresenceDot, SidebarStatusEntry, TEXT_SIZE, joinText } from 'nacre-ui'

export function SidebarStatusEntryCollapsed() {
  const open = signal(false)
  const title = () => '电话'
  const status = () => '小休'
  return (
    <View class="flex-row gap-3 p-2 rounded-xl border border-border">
      <SidebarStatusEntry
        testID="sidebar-status-collapsed"
        title={title()}
        label={joinText([title(), status()])}
        icon="headset"
        collapsed
        trailing={() => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{status()}</Text>}
        overlay={() => <PresenceDot ring kind="break" label={status()} />}
        onPress={() => open.set(true)}
        menu={{ open: open(), onClose: () => open.set(false), items: [{ label: '香港热线', checked: true, keepOpen: true, onSelect: () => {} }] }}
      />
      <SidebarStatusEntry
        title={title()}
        label={joinText(['电话', '通话中 02:31'])}
        icon="headset"
        collapsed
        leading={<Text class={`${TEXT_SIZE.caption} tabular-nums text-sidebar-foreground`}>02:31</Text>}
        onPress={() => {}}
      />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| ↑ / ↓ / Home / End | 在可用项和底部收起行之间移动；End 可直接抵达收起行。 |
| Tab | 聚焦入口；行尾操作是下一个停靠点 |
| Space / Return | 打开菜单（或触发 onPress） |
| Esc | 收起菜单，焦点回到入口 |

## 无障碍

- label 必填，读作按钮，写上当前状态；展开态读作 expanded。
- 行尾操作是独立按钮，自带读屏名，不嵌在入口里。
- 状态点给 label，菜单底行的那份不挂 testID。

## 该用 / 不该用

**该用**

- 外观与侧栏导航项、账号行一致：窗口材质上平铺，不画卡片
- 出错状态用 warning-text 的行尾文字
- 勾选开关项写 keepOpen

**不该用**

- 在行里嵌套可点控件（用 action）
- 为状态铺彩色实底

## API

### SidebarStatusEntry

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — |  |
| `icon` * | `IconName` | — |  |
| `expanded` | `boolean` | — |  |
| `tone` | `'default' \| 'inverse' \| 'connected' \| 'ringing'` | — | 接通时图标用成功色，振铃时同时淡染背景。inverse 适用于强调入口。 |
| `overlay` | `JSX.Element \| ((inMenu: boolean) => JSX.Element)` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |
| `testID` | `string` | — |  |
| `title` | `string` | — | 展开时行里的可见标题（「电话」） |
| `collapsed` | `boolean` | — | 侧栏收成图标栏：只剩 32 见方的图标 + 状态点 |
| `trailing` | `(inMenu: boolean) => JSX.Element` | — | 行尾状态（展开时显示、不可点）：状态文字、计时。`inMenu` 为真时画在菜单底行，不要再挂 testID |
| `action` | `JSX.Element` | — | 行尾常驻操作（IconButton xs）：在按钮之外，不嵌套可点控件；只在展开时显示，菜单开着时被面板盖住 |
| `leading` | `JSX.Element` | — | 收起时代替图标的内容（通话计时），居中放在 32 见方里 |
| `onPress` | `() => void` | — |  |
| `menu` | `SidebarStatusEntryMenu` | — | 按下原地长出的菜单（GrowMenu，同 SidebarAccount）：底行压在这一行上，同位同内容 |

\* 必填

## 相关

- 侧栏 Sidebar（sidebar）
- 账号菜单 GrowMenu（grow-menu）
