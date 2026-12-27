# 侧栏 Sidebar

> 应用主导航（ADR 0028，macOS 26）：Sidebar 是浮起的侧栏卡（离窗口左、上、下各 8，展开 224 / 收起成 48 的图标栏；给了 onResize 才可拖宽），SidebarGroup 分组、可折叠（给 icon 时子页挂在点线导轨下），SidebarItem 是导航项（行高 32、图标 16，可以不带图标，当前项中性底 + 500 字重）。SidebarAccount 是侧栏卡底部的账号入口（头像 24、中心与导航图标同一竖线）。

状态：stable，组件：Sidebar、SidebarGroup、SidebarItem、SidebarAccount、FocusRegion

## 引入

```tsx
import { Sidebar, SidebarGroup, SidebarItem, SidebarAccount, FocusRegion } from 'nacre-ui'
```

## 用法

当前页用 selected（中性底 + 500 字重，图标仍是 muted）；计数放 trailing（收起后叠在图标右上角）。侧栏卡是 sidebar 底 + 内描边发丝环，不加投影。

```tsx
import { View, signal } from 'nsh'
import { Badge, Sidebar, SidebarGroup, SidebarItem } from 'nacre-ui'

const pages = () => [
  { key: 'dashboard', icon: 'dashboard', label: '工作看板' },
  { key: 'chat', icon: 'chat', label: '会话' },
  { key: 'history', icon: 'history', label: '会话记录' },
] as const

export function SidebarUsage() {
  const current = signal('chat')
  return (
    <View class="h-60 rounded-xl border border-border overflow-hidden">
      <Sidebar>
        <SidebarGroup title="工作台">
          {pages().map((page) => (
            <SidebarItem
              icon={page.icon}
              label={page.label}
              selected={current() === page.key}
              trailing={page.key === 'chat' ? <Badge count={3} /> : undefined}
              onPress={() => current.set(page.key)}
            />
          ))}
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

## 示例

### 图标栏

桌面主导航用 rail，项和组传 collapsed。栏宽 64pt，每格可点区域 36pt，悬停与选中底 32pt。常用图标按 20pt 画布调整轮廓，当前页优先使用实心版。名称在右侧悬停提示里。未读点为 6pt，完整条数保留在读屏名里。

```tsx
import { View, signal } from 'nsh'
import { Badge, Sidebar, SidebarGroup, SidebarItem } from 'nacre-ui'

const pages = () => [
  { key: 'dashboard', icon: 'dashboard', label: '工作看板' },
  { key: 'chat', icon: 'chat', label: '会话' },
  { key: 'history', icon: 'history', label: '会话记录' },
] as const

export function SidebarRail() {
  const current = signal('chat')
  return (
    <View class="h-60 flex-row rounded-xl border border-border overflow-hidden bg-sidebar">
      <Sidebar rail>
        <SidebarGroup collapsed>
          {pages().map((page) => (
            <SidebarItem
              testID={`demo-rail-${page.key}`}
              icon={page.icon}
              label={page.label}
              collapsed
              selected={current() === page.key}
              trailing={page.key === 'chat' ? <Badge testID="demo-rail-badge" count={3} label="3 条未读" /> : undefined}
              onPress={() => current.set(page.key)}
            />
          ))}
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

### 可折叠分组

collapsible 让组标题变成开合按钮；open / onOpenChange 受控，开合按钮的读屏名由 expandLabel / collapseLabel 给。侧栏收起时组内项全部显示。

```tsx
import { View, signal } from 'nsh'
import { Sidebar, SidebarGroup, SidebarItem } from 'nacre-ui'

export function SidebarGroups() {
  const current = signal('profile')
  const settingsOpen = signal(true)
  return (
    <View class="h-70 rounded-xl border border-border overflow-hidden">
      <Sidebar>
        <SidebarGroup title="工作台">
          <SidebarItem icon="chat" label="会话" selected={current() === 'chat'} onPress={() => current.set('chat')} />
        </SidebarGroup>
        <SidebarGroup
          title="个人设置"
          collapsible
          open={settingsOpen()}
          onOpenChange={(open) => settingsOpen.set(open)}
          expandLabel="展开个人设置"
          collapseLabel="收起个人设置"
        >
          <SidebarItem icon="user" label="信息设置" selected={current() === 'profile'} onPress={() => current.set('profile')} />
          <SidebarItem icon="bell" label="通知设置" selected={current() === 'notify'} onPress={() => current.set('notify')} />
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

### 收成图标

collapsed：卡内导航栏收成 48 宽一列图标，组标题收起、名字淡出、悬停提示里给名字；内容固定按展开宽排，只裁切不重排。组与项同样给 collapsed；开合前调 animateLayout('spatial')，右边的内容跟着让位（Panelo sidebars-1、设置页）。

```tsx
import { View, signal } from 'nsh'
import { IconButton, Sidebar, SidebarGroup, SidebarItem, animateLayout } from 'nacre-ui'

export function SidebarCollapsible() {
  const current = signal('profile')
  const collapsed = signal(false)
  const label = () => (collapsed() ? '展开导航' : '收起导航')
  return (
    <View class="h-70 flex-row rounded-xl border border-border overflow-hidden">
      <Sidebar
        testID="demo-collapsible"
        collapsed={collapsed()}
        header={
          <View class="h-12 px-2 flex-row items-center">
            <IconButton
              testID="demo-collapsible-toggle"
              icon="sidebar-left"
              label={label()}
              expanded={!collapsed()}
              onPress={() => {
                animateLayout('spatial')
                collapsed.set(!collapsed())
              }}
            />
          </View>
        }
      >
        <SidebarGroup title="账号" collapsed={collapsed()}>
          <SidebarItem testID="demo-collapsible-profile" icon="user" label="个人资料" collapsed={collapsed()} selected={current() === 'profile'} onPress={() => current.set('profile')} />
        </SidebarGroup>
        <SidebarGroup title="通知" collapsed={collapsed()}>
          <SidebarItem testID="demo-collapsible-system" icon="bell" label="系统通知" collapsed={collapsed()} selected={current() === 'system'} onPress={() => current.set('system')} />
          <SidebarItem testID="demo-collapsible-sound" icon="volume" label="声音提醒" collapsed={collapsed()} selected={current() === 'sound'} onPress={() => current.set('sound')} />
        </SidebarGroup>
      </Sidebar>
      <View class="w-px bg-border" />
      <View class="flex-1" />
    </View>
  )
}
```

### 纯文字行

不给 icon 就是纯文字行，文字与组标题左缘对齐，适合页面多、没有图标的二级导航。行尾用 trailing 放数量或外链标记，含义用 accessibilityLabel 一起读出来。分组开合由 open / onOpenChange 控制，调用方可以把它存下来。侧栏收成一列图标时，这些行显示名字的第一个字，可用 shortLabel 指定。

```tsx
import { View, signal } from 'nsh'
import { Badge, Icon, Sidebar, SidebarGroup, SidebarItem, joinText } from 'nacre-ui'

export function SidebarTextRows() {
  const current = signal('members')
  const teamOpen = signal(true)
  const external = () => '在网页中打开'
  return (
    <View class="h-70 flex-row rounded-xl border border-border overflow-hidden">
      <Sidebar width={180}>
        <SidebarGroup
          title="团队"
          collapsible
          open={teamOpen()}
          onOpenChange={(open) => teamOpen.set(open)}
          expandLabel="展开团队"
          collapseLabel="收起团队"
        >
          <SidebarItem label="成员" selected={current() === 'members'} onPress={() => current.set('members')} />
          <SidebarItem
            label="待审核"
            accessibilityLabel={joinText(['待审核', '12'])}
            trailing={<Badge variant="plain" tone="neutral" count={12} />}
            selected={current() === 'review'}
            onPress={() => current.set('review')}
          />
        </SidebarGroup>
        <SidebarGroup title="其他">
          <SidebarItem
            label="操作记录"
            accessibilityLabel={joinText(['操作记录', external()])}
            trailing={<Icon name="external-link" size={12} color="muted-foreground" />}
            onPress={() => {}}
          />
        </SidebarGroup>
      </Sidebar>
      <View class="w-px bg-border" />
      <View class="flex-1" />
    </View>
  )
}
```

### 整栏收起

collapsedAs="hidden"：收起时宽度到 0，Tab 和读屏都进不去，展开后滚动位置和分组开合都还在。组与项不要给 collapsed；开合按钮放在栏外；右边那条线跟着去掉，免得贴着边多出一条。

```tsx
import { View, signal } from 'nsh'
import { IconButton, Sidebar, SidebarGroup, SidebarItem, animateLayout } from 'nacre-ui'

export function SidebarHidden() {
  const current = signal('general')
  const hidden = signal(false)
  return (
    <View class="h-60 flex-row rounded-xl border border-border overflow-hidden">
      <Sidebar testID="demo-hidden" width={180} collapsed={hidden()} collapsedAs="hidden">
        <SidebarGroup title="设置">
          <SidebarItem label="通用" selected={current() === 'general'} onPress={() => current.set('general')} />
          <SidebarItem label="快捷键" selected={current() === 'shortcuts'} onPress={() => current.set('shortcuts')} />
        </SidebarGroup>
      </Sidebar>
      <View class="flex-1 p-2" classList={{ 'border-l border-border': !hidden() }}>
        <IconButton
          testID="demo-hidden-toggle"
          icon="sidebar-left"
          label={hidden() ? '展开导航' : '收起导航'}
          expanded={!hidden()}
          onPress={() => {
            animateLayout('spatial')
            hidden.set(!hidden())
          }}
        />
      </View>
    </View>
  )
}
```

### 侧栏底部账号入口

SidebarAccount 放在侧栏卡最底部：头像带在线状态，名字下一行写状态与时长；按下从这一行原地向上长出账号菜单，底行与触发行同位同内容。

```tsx
import { View, signal } from 'nsh'
import { Avatar, PresenceDot, SIDEBAR_WIDTH, Sidebar, SidebarAccount } from 'nacre-ui'

export function SidebarAccountMenu() {
  const open = signal(false)
  const away = signal(false)
  return (
    <View class="h-40 rounded-xl border border-border overflow-hidden">
      <Sidebar>
        <View class="flex-1" />
        {/* 账号菜单按侧栏贴窗口左下定位：放在应用侧栏的最底部 */}
        <SidebarAccount
          testID="demo-account"
          menuTestID="demo-account-menu"
          closeTestID="demo-account-close"
          accessibilityLabel="账号操作"
          tooltip="林嘉怡"
          avatar={() => <Avatar name="林嘉怡" self size={24} badge={<PresenceDot ring kind={away() ? 'offline' : 'online'} label={away() ? '挂起' : '在线'} />} />}
          name="林嘉怡"
          status={away() ? ['挂起', '不接新会话'] : ['在线', '01:24:08']}
          collapsed={false}
          width={SIDEBAR_WIDTH}
          open={open()}
          onPress={() => open.set(true)}
          onClose={() => open.set(false)}
          items={[
            { label: '在线', presence: 'online', checked: !away(), onSelect: () => away.set(false) },
            { label: '挂起', presence: 'offline', checked: away(), onSelect: () => away.set(true) },
            { type: 'separator' },
            { label: '退出登录', icon: 'logout', destructive: true, onSelect: () => {} },
          ]}
        />
      </Sidebar>
    </View>
  )
}
```

### 单独给读屏名

行尾有补充信息（所属页名）时，用 accessibilityLabel 把它一起读出来；不给时读 label。

```tsx
import { Text } from 'nsh'
import { Sidebar, SidebarGroup, SidebarItem, TEXT_SIZE } from 'nacre-ui'

export function SidebarResultLabel() {
  return (
    <Sidebar testID="sidebar-result">
      <SidebarGroup>
        <SidebarItem testID="sidebar-result-nickname" icon="user" label="昵称" accessibilityLabel="昵称，个人资料" trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>个人资料</Text>} selected={false} onPress={() => {}} />
      </SidebarGroup>
    </Sidebar>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| F6 / Shift+F6 | 在页面的 FocusRegion 之间前后循环。每个区域有唯一 id 和顺序 order，entry 返回聚焦当前导航项的函数，例如 entry={() => item ? () => item.focus() : null}。空区域返回 null，键盘自动跳过。 |
| Tab | 在导航项、可折叠组标题、账号入口之间移动 |
| Space / Return | 打开导航项；切换分组开合；打开账号菜单 |
| ↑ ↓ / Home / End | 焦点在导航项上时，按显示顺序走到上 / 下一项、首尾（到头停住，跳过折叠分组）；arrowActivates 时直接打开那一项（画廊），否则只移焦点、回车才打开。焦点不在侧栏时方向键不归侧栏 |
| →（画廊） | 进入所选页的正文。正文入口按 ← 回当前导航项，组件页再按 → 操作首个示例。进入页签、输入框或菜单后，方向键只操作该控件。 |
| ↑ ↓ / Home / End（菜单） | 账号菜单开着时在菜单项之间移动，到头回绕 |
| Esc | 收起账号菜单，焦点回到账号入口 |

## 无障碍

- SidebarItem 是 button，读屏名取 label；当前项（selected）报 aria-current="page"（读作当前页），不报已选中；作弹层触发器时只报 expanded，不算当前页。收起成图标后 label 同时是悬停提示。
- 可折叠的组标题是 button，展开态读作 expanded，读屏名取 expandLabel / collapseLabel（库不带文案）。
- SidebarAccount 的 accessibilityLabel 必填（「账号操作」），入口读作 expanded / collapsed；菜单是 role="menu"。
- 拖宽条的读屏名由 resizeLabel 给。

## 该用 / 不该用

**该用**

- 当前项用 selected（中性底 + 500 字重）
- 收起后每项有提示（label 自动当 tooltip）
- 页面里有大表格时开合一次切换到位（120fps，FINDINGS 125）

**不该用**

- 当前项加粗（宽度会跳）
- 在侧栏里放业务内容或筛选
- 组标题和导航项混用不同尺寸

## API

### Sidebar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `rail` | `boolean` | — | 图标栏：宽 64 的一列图标直接坐在窗口底色上，没有展开态——名字在悬停提示里（弹在图标右侧）。 应用的全局导航用它（ADR 0029，Panelo dashboard-pages-16）；里面的项、组、坐席入口给 `collapsed` |
| `width` | `number` | — | 卡内导航栏的宽（不是图标栏时），默认 224 |
| `collapsed` | `boolean` | — | 卡内导航栏收成一列图标（宽 48，Panelo sidebars-1）：里面的组与项同样给 `collapsed`，名字淡出、悬停提示里给名字。 收起 / 展开由调用方在改状态前 `animateLayout('spatial')`，侧栏右边的内容跟着让位；导航内容固定为展开宽、不随宽度重排 |
| `collapsedAs` | `'icons' \| 'hidden'` | `'icons'` | 收起成什么样：icons 是 48 宽的一列图标；hidden 整栏收到 0 宽，Tab 和读屏都进不去，适合全是文字行的二级导航。 hidden 时里面的组与项不要给 `collapsed`，展开后滚动位置、分组开合都还在；打开它的按钮放在栏外 |
| `header` | `JSX.Element` | — | 卡内导航栏顶部的一段（标题、搜索），由调用方给 |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

### SidebarGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `string` | — |  |
| `icon` | `IconName` | — | 给了图标：组标题画成和侧栏项一样的一行（图标 + 名字 + 箭头），子页（SidebarItem nested）挂在图标竖中线上的虚线导轨下（Panelo dashboard-pages-12）；不给是 12 号的分组小标题 |
| `collapsed` | `boolean` | — | 侧栏收成图标栏：不显示组标题，组内项照常显示 |
| `end` | `boolean` | — | 这一组靠侧栏底部（图标栏下面那组：电话、通知、设置、坐席头像），上面空出来的高度留给它之前的组 |
| `slide` | `boolean` | — | 当前项的选中底在组内的项之间滑（默认）；false：直接落位，没有任何过渡（切页频繁的导航，或不是并列导航页的一组） |
| `collapsible` | `boolean` | — | 组标题可点开合（网页版导航面板的分支） |
| `open` | `boolean` | — | 受控开合；不给就用内部状态，默认展开 |
| `defaultOpen` | `boolean` | `true` |  |
| `onOpenChange` | `(open: boolean) => void` | — |  |
| `expandLabel` | `string` | — | 开合按钮的无障碍名与 tooltip，由调用方给文案（库不碰 i18n） |
| `collapseLabel` | `string` | — |  |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

### SidebarItem

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` | `IconName` | — | 不给就是纯文字行：文字与不带图标的组标题左缘对齐（二级导航里没有图标的叶子） |
| `label` * | `string` | — |  |
| `shortLabel` | `string` | — | 纯文字行在侧栏收成一列图标时显示的一两个字，默认取 label 的第一个字；完整名字在悬停提示里 |
| `selected` | `boolean` | — | 当前项（导航里正在看的这一页）：中性底 + 500 字重，读屏报 current=page。不参与选中的项（弹层触发器）不传 |
| `active` | `boolean` | — | 已弃用，改用 selected（component-standard §1：当前项一律叫 selected，不用 active）；两者都给时以 selected 为准。 |
| `expanded` | `boolean` | — | 作为弹层触发器时的展开态：按下底常亮，读屏报 expanded；不是当前页，不要同时给 selected |
| `collapsed` | `boolean` | — |  |
| `accessibilityLabel` | `string` | — | 读屏名；不给时用 label |
| `trailing` | `JSX.Element` | — | 行尾的计数、在线点或外链标记；收起时叠在图标右上角。图标标记读屏读不到，含义要一起写进 accessibilityLabel |
| `size` | `'sm' \| 'default' \| 'lg'` | `'default'` | sm / default / lg：桌面 28 / 32 / 48，手机 44 / 48 / 56 |
| `onPress` | `() => void` | — |  |
| `arrowActivates` | `boolean` | — | ↑↓ 走到这一项时直接打开它（onPress），像 Finder 侧栏；不给时只移动焦点，回车才打开。 打开要拉数据的导航（会话页、看板）别开：按住方向键扫过会连发请求 |
| `onEnterContent` | `() => void` | — | 双栏浏览：焦点在这一项时按 →，进入它对应的正文；没给时不接管 → |
| `tabOut` | `{ next?: () => void; previous?: () => void }` | — | 整组只算一个 Tab 停点：焦点在任一项上时 Tab 交给 next、Shift+Tab 交给 previous，不再逐项走完。 NSH 没有 tabIndex=-1（FINDINGS 76），各项仍可聚焦，这里在键盘层面做成 roving 的效果。 |
| `navGroup` | `string` | — | 方向键在哪一组项之间走（同一个侧栏的项给同一个名字），默认 `sidebar` |
| `nested` | `boolean` | — | 挂在 SidebarGroup（给了 icon 的可折叠组）下面的子页：不画图标，左侧导轨上挂一个圆点，当前页实心（Panelo dashboard-pages-12） |
| `buttonRef` | `(node: ViewRef) => void` | — | 拿到这一项的按钮（焦点区域的入口：F6 进侧栏时落在当前页那一项） |
| `testID` | `string` | — |  |

\* 必填

### SidebarAccount

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `avatar` * | `(inMenu: boolean) => JSX.Element` | — | 头像（含状态点）：卡内侧栏与菜单底行 24，图标栏（rail）的触发钮里 28；`inMenu` 为真时画在菜单底行，状态点不要再挂 testID（同一时刻会有两份） |
| `name` * | `string` | — |  |
| `status` * | `PartedText` | — | 名字下一行：状态与时长（几段时传数组，段间画分隔圆点），或连接中断的提示 |
| `statusTone` | `'muted' \| 'warning'` | — |  |
| `collapsed` * | `boolean` | — |  |
| `width` * | `number` | — | 侧栏展开宽：展开时账号菜单与侧栏同宽 |
| `rail` | `boolean` | — | 放在图标栏（Sidebar rail）里：菜单的落点按图标栏的几何算（左内边 12、下内边 12） |
| `open` * | `boolean` | — | 账号菜单开着 |
| `onPress` * | `() => void` | — |  |
| `onClose` * | `() => void` | — |  |
| `items` * | `readonly GrowMenuEntry[]` | — |  |
| `accessibilityLabel` * | `string` | — | 读屏名（「账号操作」），触发行与菜单底行共用 |
| `tooltip` | `string` | — | 收起成 36 圆钮时的悬停提示；展开时不显示（名字就在旁边） |
| `testID` | `string` | — |  |
| `menuTestID` | `string` | — |  |
| `closeTestID` | `string` | — | 菜单底行 |
| `statusTestID` | `string` | — | 状态那一行文字 |

\* 必填

### FocusRegion

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `id` * | `string` | — | 区域的身份（同一时刻激活的区域里唯一；保活隐藏的页面可以有同名的） |
| `order` * | `number` | — | F6 的先后（小的在前） |
| `entry` * | `FocusEntry` | — | 进区域时焦点落在哪（当前页的导航项、选中的分段、第一个示例的页签） |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |
| `children` * | `JSX.Element` | — |  |

\* 必填

## 相关

- 账号菜单 GrowMenu（grow-menu）
- 头像 Avatar（avatar）
- 徽标 Badge（badge）
