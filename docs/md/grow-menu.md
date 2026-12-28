# 账号菜单 GrowMenu

> 侧栏底部的账号或状态菜单。GrowMenu 放置菜单项与子菜单，GrowMenuFooter 是收起行。带状态、计时的入口用 GrowMenuTrigger，并与底行共用内容。

状态：experimental，组件：GrowMenu、GrowMenuFooter、GrowMenuTrigger、MenuMark

## 引入

```tsx
import { GrowMenu, GrowMenuFooter, GrowMenuTrigger, MenuMark } from 'nacre-ui'
```

## 用法

left / bottom / width 定面板在窗口里的位置与宽，底边对齐触发行；footer 与触发行同一个内容。

```tsx
import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Avatar, Button, GrowMenu, GrowMenuFooter } from 'nacre-ui'

export function GrowMenuUsage() {
  const open = signal(false)
  /** 键盘（Enter / Space）打开时菜单焦点落到第一行 */
  const byKeyboard = signal(false)
  let trigger: ViewRef | undefined
  return (
    <>
      <Button viewRef={(node) => (trigger = node)} variant="outline" pressed={open()} expanded={open()} onPress={(e) => {
        byKeyboard.set(e.clickCount === 0)
        open.set(!open())
      }}>
        打开账号菜单
      </Button>
      <GrowMenu
        testID="demo-grow"
        returnFocus={() => trigger}
        focusFirst={byKeyboard()}
        open={open()}
        onClose={() => open.set(false)}
        left={24}
        bottom={24}
        width={240}
        items={[
          { type: 'heading', label: '在线，4 个会话' },
          { label: '在线', presence: 'online', checked: true, onSelect: () => open.set(false) },
          { label: '小休', presence: 'break', onSelect: () => open.set(false) },
          { type: 'separator' },
          {
            label: '外观',
            icon: 'sun-moon',
            submenu: [
              { label: '跟随系统', checked: true, onSelect: () => {} },
              { label: '浅色', onSelect: () => {} },
              { label: '深色', onSelect: () => {} },
            ],
          },
          { label: '退出登录', icon: 'logout', destructive: true, onSelect: () => open.set(false) },
        ]}
        footer={
          <GrowMenuFooter
            leading={<Avatar name="智源" self size={28} />}
            title="智源"
            subtitle={['在线', '00:12:40']}
            onPress={() => open.set(false)}
          />
        }
      />
    </>
  )
}
```

## 示例

### 带在线状态或计时的触发行

GrowMenuTrigger 在入口和收起行显示同一份内容。label 提供按钮的读屏名；Tab 聚焦，空格或回车打开菜单。收起行保留 28pt 点击高度，焦点从左右内缩 6pt、上下内缩 4pt。

```tsx
import { signal, Text, View, windowSize } from 'nsh'
import type { ViewRef } from 'nsh'
import { GrowMenu, GrowMenuTrigger, Icon, PresenceDot, TEXT_SIZE, joinText } from 'nacre-ui'

export function GrowMenuTriggerUsage() {
  const open = signal(false)
  const byKeyboard = signal(false)
  const status = signal<'online' | 'break'>('online')
  const elapsed = signal('02:15')
  const online = () => '在线'
  const resting = () => '休息'
  const currentLabel = () => status() === 'online' ? online() : resting()
  const anchor = signal({ left: 0, bottom: 0, width: 240 })
  let trigger: ViewRef | undefined
  const label = () => joinText(['切换状态', currentLabel()])
  const body = () => <><PresenceDot kind={status()} label={currentLabel()} /><Text class={`${TEXT_SIZE.small} text-foreground`}>{currentLabel()}</Text><Text class={`${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>{elapsed()}</Text><Icon name="chevron-down" size={14} color="muted-foreground" /></>
  return <View>
    <GrowMenuTrigger testID="status-trigger" inset={14} label={label()} expanded={open()} viewRef={(node) => trigger = node} onPress={(e) => {
      byKeyboard.set(e.clickCount === 0)
      trigger?.measure().then((frame) => {
        if (!frame) return
        anchor.set({ left: frame.pagePosition.x - 1, bottom: windowSize().height - frame.pagePosition.y - frame.bounds.size.height - 1, width: 240 })
        open.set(true)
      })
    }}>{body()}</GrowMenuTrigger>
    <GrowMenu testID="status-panel" open={open()} onClose={() => open.set(false)} returnFocus={() => trigger} focusFirst={byKeyboard()} left={anchor().left} bottom={anchor().bottom} width={anchor().width}
      items={[{
        label: status() === 'online' ? resting() : online(),
        presence: status() === 'online' ? 'break' : 'online',
        onSelect: () => {
          status.set(status() === 'online' ? 'break' : 'online')
          elapsed.set('00:00')
        },
      }]}
      footer={<GrowMenuTrigger footer testID="status-close" label={label()} onPress={() => open.set(false)}>{body()}</GrowMenuTrigger>} />
  </View>
}
```

### 侧栏收起时

侧栏只剩图标时面板仍用菜单的宽（不跟着触发钮变窄）；MenuMark 负责行首的图标、状态点、色块或文字，示例里用 mark 显示语言，footer 的副行用 subtitleTone="warning" 提示连接中断。

```tsx
import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Avatar, Button, GrowMenu, GrowMenuFooter } from 'nacre-ui'

export function GrowMenuCollapsed() {
  const open = signal(false)
  /** 键盘（Enter / Space）打开时菜单焦点落到第一行 */
  const byKeyboard = signal(false)
  const lang = signal('zh-CN')
  let trigger: ViewRef | undefined
  const pick = (value: string) => {
    lang.set(value)
    open.set(false)
  }
  return (
    <>
      <Button viewRef={(node) => (trigger = node)} variant="outline" pressed={open()} expanded={open()} onPress={(e) => {
        byKeyboard.set(e.clickCount === 0)
        open.set(!open())
      }}>
        从收起的侧栏打开
      </Button>
      <GrowMenu
        returnFocus={() => trigger}
        focusFirst={byKeyboard()}
        open={open()}
        onClose={() => open.set(false)}
        left={24}
        bottom={24}
        width={240}
        items={[
          {
            label: '语言',
            icon: 'translate',
            submenu: [
              { label: '简体中文', mark: '简', checked: lang() === 'zh-CN', onSelect: () => pick('zh-CN') },
              { label: '繁體中文', mark: '繁', checked: lang() === 'zh-HK', onSelect: () => pick('zh-HK') },
              { label: 'English', mark: 'EN', checked: lang() === 'en', onSelect: () => pick('en') },
            ],
          },
          { type: 'separator' },
          { label: '退出登录', icon: 'logout', destructive: true, onSelect: () => open.set(false) },
        ]}
        footer={
          <GrowMenuFooter
            leading={<Avatar name="智源" self size={28} />}
            title="智源"
            subtitle="连接中断，正在重连…"
            subtitleTone="warning"
            onPress={() => open.set(false)}
          />
        }
      />
    </>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| ↑ ↓ | 依次经过可操作项和底部收起行，到头回绕，跳过禁用项；子菜单开着时在子菜单里走 |
| Home / End | 到首个可操作项 / 底部收起行 |
| Space / Return | 选中当前行；带子菜单的行在桌面上打开右侧子菜单并进第一项，手机上原地展开 |
| → / ← | → 打开右侧子菜单并进第一项；← 收起子菜单、焦点回父行（桌面） |
| Esc | 子菜单开着时只收子菜单、焦点回父行；否则收起整个菜单，焦点回到入口（returnFocus） |

## 无障碍

- MenuMark 绘制行首标记，菜单项提供读屏名称。
- 面板的 role 是 menu；勾选项读作 checked，带子菜单的行读作 expanded / collapsed；右侧子菜单也是 menu，读屏名是父行文字。
- GrowMenuFooter 是按钮，读屏名默认是 title，可用 accessibilityLabel 换掉。
- 一定要给 returnFocus：收起后键盘焦点回到入口（WCAG 2.4.3）。

## 该用 / 不该用

**该用**

- 关闭后焦点回到入口（returnFocus）
- 组标题显式写 heading；长说明（出错原因）也写成 heading，放不下会折行
- 同一时间只展开一个子菜单（组件已保证）
- 连着勾几项的开关项写 keepOpen，选了不收
- 暂时不能选的项写 disabledReason，原因在项名下面、放不下折行；打开应用外页面的项给 external

**不该用**

- 用于普通下拉（用 DropdownMenu）
- 在入口上方空间不足时使用（面板向上展开）

## API

### GrowMenu

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` * | `boolean` | — |  |
| `onClose` * | `() => void` | — |  |
| `items` * | `readonly GrowMenuEntry[]` | — |  |
| `footer` | `JSX.Element` | — | 面板底部那一行：与触发行同一个位置、同一个内容，按下收起（向上长时用；向下展开时不给） |
| `left` | `number` | — | 面板在窗口里的位置与宽度。向上长（侧栏底部的账号行）：给 left + bottom，底边对齐触发行； 向下展开（工具栏右侧的坐席入口，ADR 0028）：给 top + right，顶边落在触发器下方、右缘对齐触发器，子菜单改从面板左侧弹出 |
| `bottom` | `number` | — |  |
| `top` | `number` | — |  |
| `right` | `number` | — |  |
| `width` * | `number` | — |  |
| `testID` | `string` | — |  |
| `returnFocus` | `() => ViewRef \| undefined` | — | 收起后把键盘焦点交还的触发元素（WCAG 2.4.3：焦点回到触发点，与 DropdownMenu 一致） |
| `focusFirst` | `boolean` | — | 打开后把焦点放到第一个可用行（显示当前行）：键盘（Enter / Space，`PressEvent.clickCount === 0`）打开时给 true， 同 DropdownMenu；指针打开时不给，macOS 菜单不预先高亮（2026-11-27 组件交互复评：键盘打开后看不到当前行） |

\* 必填

### GrowMenuFooter

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `leading` * | `JSX.Element` | — | 行首：和触发行同一个头像 / 图标（28） |
| `title` * | `string` | — |  |
| `subtitle` | `PartedText` | — | 副行（状态与时长）；几段时传数组，段间画分隔圆点 |
| `subtitleTone` | `'muted' \| 'warning'` | — | 副行的语气：warning 是连接中断这类要注意的状态 |
| `onPress` * | `() => void` | — | 按下收起菜单 |
| `accessibilityLabel` | `string` | — |  |
| `testID` | `string` | — |  |

\* 必填

### GrowMenuTrigger

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — |  |
| `expanded` | `boolean` | — |  |
| `footer` | `boolean` | — | 菜单内的收起行，焦点提示左右各内缩 4pt、上下各 4pt。 |
| `inset` | `number` | — | 内容左内缩，触发行默认 4pt，菜单底行默认 12pt（行区内缩 4 + 行内边距 8）。原地展开时可传触发内容的实际偏移。 |
| `size` | `'sm' \| 'md' \| 'lg'` | — | sm 28 紧凑入口、md 32 侧栏行、lg 36（图标栏的格：菜单底行与 36 格同高同心） |
| `onPress` * | `(event: PressEvent) => void` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — | 自定义状态点、文字、计时和箭头；不额外包 Text |

\* 必填

### MenuMark

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `item` * | `MarkedItem` | — |  |

\* 必填

## 相关

- 下拉菜单 DropdownMenu（dropdown-menu）
- 侧栏 Sidebar（sidebar）
- 头像 Avatar（avatar）
