# 侧栏状态入口 SidebarStatusEntry

> 侧栏里带状态的入口（电话）。展开时和导航项同形，高 32，行尾是状态文字和一个常驻操作；收起时只剩图标，右下角叠状态点。按下从原地长出 GrowMenu。

状态：experimental，组件：SidebarStatusEntry

## 引入

```tsx
import { SidebarStatusEntry } from 'nacre-ui'
```

## 用法

label 是看得见的名字，accessibilityLabel 把当前状态一起读出来。trailing 写状态（离线、香港热线和在线、出错原因），action 放一个常驻操作，用 IconButton 的 xs，它在按钮外面，单独接指针和焦点。给了 menu 就像账号行一样原地长出菜单，菜单底行压在这一行上，字不挪位；选了不收的开关项写 keepOpen。

```tsx
import { View, signal } from 'nsh'
import { IconButton, PresenceDot, SeparatedText, SidebarStatusEntry, TEXT_SIZE, joinText } from 'nacre-ui'

const phone = () => '电话'

const online = () => '在线'

const line = () => '香港热线'

export function SidebarStatusEntryUsage() {
  const open = signal(false)
  const connected = signal(false)
  const status = () => (connected() ? [line(), online()] : ['离线'])
  return (
    <View class="w-60 p-0.75 rounded-xl border border-border">
      <SidebarStatusEntry
        testID="sidebar-status"
        label={phone()}
        accessibilityLabel={joinText([phone(), ...status()])}
        icon="headset"
        trailing={() => <SeparatedText class={`truncate ${TEXT_SIZE.small} text-muted-foreground`} parts={status()} />}
        overlay={(inMenu) => <If when={connected()}><PresenceDot variant="overlay" size="sm" kind="online" accessibilityLabel={joinText(status())} testID={inMenu ? undefined : 'sidebar-status-dot'} /></If>}
        action={<IconButton testID="sidebar-status-action" size="xs" surface="chrome" icon="phone" label="拨号" onPress={() => {}} />}
        onPress={() => open.set(true)}
        menu={{
          open: open(),
          onClose: () => open.set(false),
          testID: 'sidebar-status-menu',
          closeTestID: 'sidebar-status-close',
          items: [
            { label: line(), checked: connected(), keepOpen: true, onSelect: () => connected.set(!connected()) },
            { type: 'separator' },
            { label: '拨号…', shortcut: '⌃⌘N', disabled: !connected(), onSelect: () => {} },
          ],
        }}
      />
    </View>
  )
}
```

## 示例

### 侧栏收起时

放在 Sidebar 里会自己跟着收起，单独摆时写 variant="collapsed"。只剩图标和右下角的状态点，状态点用 PresenceDot 的 size="sm"；菜单仍按 240 宽长出。通话中给 tone="success"，计时写进 accessibilityLabel，也就是悬停提示。

```tsx
import { Text, View, signal } from 'nsh'
import { PresenceDot, SidebarStatusEntry, TEXT_SIZE, joinText } from 'nacre-ui'

const phone = () => '电话'

const online = () => '在线'

const line = () => '香港热线'

export function SidebarStatusEntryCollapsed() {
  const open = signal(false)
  const status = () => '小休'
  const call = () => '通话中 02:31'
  return (
    <View class="flex-row gap-3 p-0.75 rounded-xl border border-border">
      <SidebarStatusEntry
        testID="sidebar-status-collapsed"
        variant="collapsed"
        label={phone()}
        accessibilityLabel={joinText([phone(), status()])}
        icon="headset"
        trailing={() => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{status()}</Text>}
        overlay={(inMenu) => <PresenceDot variant="overlay" size="sm" kind="break" accessibilityLabel={status()} testID={inMenu ? undefined : 'sidebar-status-collapsed-dot'} />}
        onPress={() => open.set(true)}
        menu={{ open: open(), onClose: () => open.set(false), items: [{ label: line(), checked: true, keepOpen: true, onSelect: () => {} }] }}
      />
      <SidebarStatusEntry
        testID="sidebar-status-call"
        variant="collapsed"
        tone="success"
        label={phone()}
        accessibilityLabel={joinText([phone(), call()])}
        icon="headset"
        overlay={<PresenceDot variant="overlay" size="sm" kind="online" />}
        onPress={() => {}}
      />
    </View>
  )
}
```

### 来电和要马上处理的

variant="ringing" 铺成功色的淡底，用在有来电时；variant="solid" 铺主色实底，用在必须马上处理的入口，一个侧栏里最多一个。两种都只剩图标。

```tsx
import { View } from 'nsh'
import { SidebarStatusEntry, joinText } from 'nacre-ui'

const phone = () => '电话'

export function SidebarStatusEntryUrgent() {
  return (
    <View class="flex-row gap-3 p-0.75 rounded-xl border border-border">
      <SidebarStatusEntry testID="sidebar-status-ringing" variant="ringing" label={phone()} accessibilityLabel={joinText([phone(), '来电'])} icon="phone" onPress={() => {}} />
      <SidebarStatusEntry testID="sidebar-status-solid" variant="solid" label={phone()} accessibilityLabel={joinText([phone(), '来电'])} icon="phone" onPress={() => {}} />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 停在入口上；行尾操作是下一个停靠点。 |
| Space / Return | 打开菜单，没有 menu 时触发 onPress。 |
| ↑ ↓ / Home / End（菜单） | 在能选的项和底部收起行之间走；End 直接到收起行。 |
| Esc | 收起菜单，焦点回到入口。 |

## 无障碍

- 读作按钮，名字取 accessibilityLabel，不给取 label；开着读作展开。
- 行尾操作是独立的按钮，有自己的读屏名，不套在入口里。
- 状态点给 accessibilityLabel；菜单底行的那一份不再挂 testID。

## 该用 / 不该用

**该用**

- 出错的状态在行尾用 warning-text
- 开关项写 keepOpen，选了不收
- 收起时状态点用 size="sm"，只压住图标的一个角

**不该用**

- 在行里再套能点的控件（用 action）
- 用计时代替收起时的图标（放不进格子，也认不出是电话）

## API

### SidebarStatusEntry

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — | 看得见的名字（「电话」）。只剩图标时不显示 |
| `accessibilityLabel` | `string` | — | 读屏名，带上当前状态（「电话，香港热线，在线」，用 `joinText` 连）；只剩图标时也是悬停提示。不给用 `label` |
| `title` | `string` | — | 已弃用，名字用 `label`，读屏名用 `accessibilityLabel`；给了 `title` 时它是看得见的名字，`label` 当读屏名 |
| `icon` * | `IconName` | — | 行首的图标 |
| `variant` | `'default' \| 'collapsed' \| 'ringing' \| 'solid'` | `'default'` | 不给就跟着外面的 `Sidebar`。后三种都只剩图标： `collapsed` 是收起的样子；`ringing` 有来电，铺成功色的淡底；`solid` 要人马上处理，铺主色实底 |
| `collapsed` | `boolean` | — | 已弃用，用 `variant="collapsed"`，或者不写、跟着外面的 `Sidebar` |
| `tone` | `'neutral' \| 'success' \| 'default' \| 'connected' \| 'ringing' \| 'inverse'` | `'neutral'` | 图标的颜色，`success` 是通话已接通。旧值 `default` 同 neutral、`connected` 同 success，`inverse`、`ringing` 同 `variant` 的 solid、ringing |
| `expanded` | `boolean` | — | 它打开的浮层开着没有（菜单以外的，例如收起时的通话条）；菜单的开合由 `menu.open` 报 |
| `disabled` | `boolean` | — | 按不动：整行变淡，读屏报不可用；原因写在 `trailing` 里 |
| `trailing` | `(inMenu: boolean) => JSX.Element` | — | 行尾的状态文字或计时，只在展开时显示，不能点。`inMenu` 为真时画在菜单底行，不要再挂 testID |
| `action` | `JSX.Element` | — | 行尾常驻的一个操作（`IconButton` 的 xs），自己单独接指针和焦点；只在展开时显示，菜单开着时被盖住 |
| `leading` | `JSX.Element` | — | 已弃用，收起时放图标加状态点，计时写进 `accessibilityLabel`。还在用时，放不进格子就退回图标 |
| `overlay` | `JSX.Element \| ((inMenu: boolean) => JSX.Element)` | — | 图标右下角的状态点，用 `PresenceDot` 的 `variant="overlay" size="sm"`。`inMenu` 为真时画在菜单底行，不要再挂 testID |
| `onPress` | `() => void` | — | 按下入口。放进 `Popover` 当触发器时，在这里改它的 `open`，鼠标和回车都从这里走 |
| `menu` | `SidebarStatusEntryMenu` | — | 按下从这一行原地长出的菜单 |
| `viewRef` | `(node: ViewRef) => void` | — | 拿到入口的按钮：给别的浮层当锚点，或用代码把焦点送过来 |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | — | 入口按钮的 testID；那一块底是 `${testID}-surface` |

\* 必填

## 相关

- 侧栏 Sidebar（sidebar）
- 账号菜单 GrowMenu（grow-menu）
