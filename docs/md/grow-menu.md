# 账号菜单 GrowMenu

> 侧栏底部的账号或状态菜单。GrowMenu 放置菜单项与子菜单，GrowMenuFooter 是收起行。带状态、计时的入口用 GrowMenuTrigger，并与底行共用内容。

状态：experimental，组件：GrowMenu、GrowMenuFooter、GrowMenuTrigger、MenuMark

## 引入

```tsx
import { GrowMenu, GrowMenuFooter, GrowMenuTrigger, MenuMark } from 'nacre-ui'
```

## 用法

left、bottom、width 定面板在窗口里的位置和宽，底边对齐触发行；footer 与触发行同一个内容。菜单里有一项带图标或状态点时，别的项也留出同宽的位，文字从同一条竖线起。放不下的长文案截断，指针停上去看全文。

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
          { label: '培训，要组长先批准', presence: 'offline', disabled: true },
          { type: 'separator' },
          { label: '把当前会话转给香港热线的值班同事…', icon: 'users', onSelect: () => open.set(false) },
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

GrowMenuTrigger 在入口和收起行显示同一份内容，收起行写 variant="footer"。accessibilityLabel 是按钮的读屏名，要带上看得见的字和计时；Tab 聚焦，空格或回车打开菜单。收起行和入口一样高，悬停、焦点的底四边各内缩 4。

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
  const label = () => joinText(['切换状态', `${currentLabel()} ${elapsed()}`])
  const body = () => <><PresenceDot kind={status()} /><Text class={`${TEXT_SIZE.small} text-foreground`}>{currentLabel()}</Text><Text class={`${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>{elapsed()}</Text><Icon name="chevron-down" size={14} color="muted-foreground" /></>
  return <View>
    <GrowMenuTrigger testID="status-trigger" inset={14} accessibilityLabel={label()} expanded={open()} viewRef={(node) => trigger = node} onPress={(e) => {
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
      footer={<GrowMenuTrigger variant="footer" testID="status-close" accessibilityLabel={label()} onPress={() => open.set(false)}>{body()}</GrowMenuTrigger>} />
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
| Tab | 先停到底部收起行，再按一次收起菜单。单独停到收起行时画焦点环；方向键走到它时和菜单行一样只铺底 |
| Space / Return | 选中当前行；带子菜单的行在桌面上打开右侧子菜单并进第一项，手机上原地展开 |
| → / ← | → 打开右侧子菜单并进第一项；← 收起子菜单、焦点回父行（桌面） |
| Esc | 子菜单开着时只收子菜单、焦点回父行；否则收起整个菜单，焦点回到入口（returnFocus） |

## 无障碍

- MenuMark 绘制行首标记，菜单项提供读屏名称。
- 面板的 role 是 menu；勾选项读作 checked，带子菜单的行读作 expanded / collapsed；右侧子菜单也是 menu，读屏名是父行文字。
- GrowMenuFooter 是按钮，读屏名默认是 title 加下面那一行，可用 accessibilityLabel 换掉。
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
| `open` * | `boolean` | — | 菜单开着没有 |
| `onClose` * | `() => void` | — | 收起菜单：选了一项、点外面、按 Esc 或 Tab |
| `items` * | `readonly GrowMenuEntry[]` | — | 菜单的内容。带 `submenu` 的在桌面从右侧弹出，手机上原地展开；组标题写 `type: 'heading'`，分隔线写 `type: 'separator'` |
| `footer` | `JSX.Element` | — | 面板底部那一行，用 `GrowMenuFooter` 或 `GrowMenuTrigger` 的 `variant="footer"`：和触发行同位同内容，按下收起。向下展开时不给 |
| `left` | `number` | — | 面板左缘离窗口左边的距离。向上长时和 `bottom` 一起给，底边对齐触发行 |
| `bottom` | `number` | — | 面板底边离窗口底的距离 |
| `top` | `number` | — | 面板顶边离窗口顶的距离。向下展开时和 `right` 一起给，子菜单改从左侧弹出 |
| `right` | `number` | — | 面板右缘离窗口右边的距离 |
| `width` * | `number` | — | 面板的宽 |
| `testID` | `string` | — | 面板的 testID；内容区是 `${testID}-content`，滚动区是 `${testID}-scroll`，侧边子菜单是 `${testID}-submenu` |
| `returnFocus` | `() => ViewRef \| undefined` | — | 收起后把键盘焦点还给谁，一般是触发行（WCAG 2.4.3）。点外面收起的，点的是输入框就归它，点的是空白处才还（窗口的根要有 `OverlayScope` 才分得出）；它已经滚出画面就不还，免得页面跟着滚回去。 收起时焦点早就在外面别处的，留在那里 |
| `focusFirst` | `boolean` | `false` | 打开后把焦点放到第一个能选的行上。键盘打开时（`PressEvent.clickCount === 0`）给 true；指针打开时不给，菜单先不亮哪一行 |

\* 必填

### GrowMenuFooter

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `leading` * | `JSX.Element` | — | 行首，和触发行同一个头像或图标，28 以内；中心和上面各行的图标在同一条竖线上 |
| `title` * | `string` | — | 名字 |
| `subtitle` | `PartedText` | — | 名字下面一行（状态与时长）；几段时传数组，段间画分隔圆点 |
| `subtitleTone` | `'neutral' \| 'warning' \| 'muted'` | `'neutral'` | 那一行的语气，`warning` 是连接中断这类要留意的。`muted` 是 neutral 的旧名 |
| `onPress` * | `() => void` | — | 按下：收起菜单 |
| `accessibilityLabel` | `string` | — | 读屏名，要带上看得见的名字；不给用 `title` 和下面那一行 |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | — | 整行的 testID；悬停和焦点的那块底是 `${testID}-feedback` |

\* 必填

### GrowMenuTrigger

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `accessibilityLabel` | `string` | — | 读屏名，必须给；要带上看得见的字（「切换状态，在线」） |
| `label` | `string` | — | 已弃用，用 `accessibilityLabel`：这个名字看不见，只给读屏 |
| `expanded` | `boolean` | — | 它打开的菜单开着没有：开着时按下的底一直亮着 |
| `variant` | `'default' \| 'footer'` | `'default'` | `footer` 是放在 `GrowMenu` 底部的收起行：左内缩 12，不带自己的圆角底，焦点提示四边内缩 4 |
| `footer` | `boolean` | — | 已弃用，用 `variant="footer"` |
| `inset` | `number` | — | 内容的左内缩。触发行默认 4，收起行默认 12；原地展开时传触发内容的实际偏移，打开时字不挪位 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'sm'` | sm 28 紧凑的入口、md 32 侧栏行、lg 36 图标栏的格；手机上都是 44 |
| `disabled` | `boolean` | — | 按不动：整行变淡，读屏报不可用 |
| `onPress` * | `(event: PressEvent) => void` | — | 按下。`event.clickCount === 0` 是键盘按的，这时给菜单 `focusFirst` |
| `viewRef` | `(node: ViewRef) => void` | — | 拿到触发行：量位置、收起后归还焦点 |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | — | 触发行的 testID；`variant="footer"` 时那块底是 `${testID}-feedback` |
| `children` | `JSX.Element` | — | 状态点、文字、计时和箭头，横向排开；触发行和收起行给同一份 |

\* 必填

### MenuMark

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `item` * | `MarkedItem` | — | 菜单项：按 `presence`、`icon`、`swatch`、`mark` 画标识，`checked`、`destructive` 决定颜色 |

\* 必填

## 相关

- 下拉菜单 DropdownMenu（dropdown-menu）
- 侧栏 Sidebar（sidebar）
- 头像 Avatar（avatar）
