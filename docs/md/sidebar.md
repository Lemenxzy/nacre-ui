# 侧栏 Sidebar

> 应用的导航（ADR 0029）。Sidebar 有四种样子：default 是内容卡里的一栏，宽 224；collapsed 是同一栏收成一列图标，宽 48；hidden 是整栏收起；rail 是应用的全局图标栏，宽 64，坐在窗口底色上。SidebarGroup 分组，可以开合；SidebarItem 是导航项，高 32、图标 16，也可以不带图标；SidebarAccount 是最底下的账号入口。

状态：stable，组件：Sidebar、SidebarGroup、SidebarItem、SidebarAccount、FocusRegion

## 引入

```tsx
import { Sidebar, SidebarGroup, SidebarItem, SidebarAccount, FocusRegion } from 'nacre-ui'
```

## 用法

正在看的那一页给 selected：铺中性底，图标和字提到前景色，字重不变。计数放 trailing，收起后变成图标角上的圆点。侧栏自己不画底也不画边，放进定高的容器里，右边的分隔线由外面画。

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
    <View class="h-60 rounded-r-xl border border-border overflow-hidden">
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

应用的全局导航用 variant="rail"，里面的组和项跟着变，不用逐个写。每格能点的是 36，悬停和选中的底是居中的 32。图标 20，当前页优先用实心版。名字在右侧的悬停提示里。未读是 6 的圆点，条数写在读屏名里。

```tsx
import { View, signal } from 'nsh'
import { Badge, Sidebar, SidebarGroup, SidebarItem, SidebarSeparator } from 'nacre-ui'

const pages = () => [
  { key: 'dashboard', icon: 'dashboard', label: '工作看板' },
  { key: 'chat', icon: 'chat', label: '会话' },
  { key: 'history', icon: 'history', label: '会话记录' },
] as const

export function SidebarRail() {
  const current = signal('chat')
  return (
    <View class="h-60 flex-row rounded-r-xl border border-border overflow-hidden bg-sidebar">
      <Sidebar variant="rail">
        <SidebarGroup>
          {pages().map((page) => (
            <SidebarItem
              testID={`demo-rail-${page.key}`}
              icon={page.icon}
              label={page.label}
              selected={current() === page.key}
              trailing={page.key === 'chat' ? <Badge testID="demo-rail-badge" count={3} accessibilityLabel="3 条未读" /> : undefined}
              onPress={() => current.set(page.key)}
            />
          ))}
          <SidebarSeparator />
          <SidebarItem icon="settings" label="设置" selected={current() === 'settings'} onPress={() => current.set('settings')} />
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

### 可折叠分组

collapsible 让组标题变成开合按钮。open 和 onOpenChange 一起给就由外面管，都不给自己记。按钮的读屏名用 expandLabel、collapseLabel。侧栏收成图标时，组里的项全部显示。

```tsx
import { View, signal } from 'nsh'
import { Sidebar, SidebarGroup, SidebarItem } from 'nacre-ui'

export function SidebarGroups() {
  const current = signal('profile')
  const settingsOpen = signal(true)
  return (
    <View class="h-70 rounded-r-xl border border-border overflow-hidden">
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

### 带子页的分组

组给了 icon，标题就画成和导航项一样的一行；里面的项写 nested，挂在点线导轨下面，当前页的圆点是实心的。

```tsx
import { View, signal } from 'nsh'
import { Sidebar, SidebarGroup, SidebarItem } from 'nacre-ui'

export function SidebarNested() {
  const current = signal('members')
  return (
    <View class="h-60 rounded-r-xl border border-border overflow-hidden">
      <Sidebar>
        <SidebarGroup title="团队管理" icon="users" collapsible>
          <SidebarItem nested icon="user" label="成员" selected={current() === 'members'} onPress={() => current.set('members')} />
          <SidebarItem nested icon="user" label="技能组" selected={current() === 'skills'} onPress={() => current.set('skills')} />
          <SidebarItem nested icon="user" label="排班" selected={current() === 'shifts'} onPress={() => current.set('shifts')} />
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

### 收成图标

variant 在 default 和 collapsed 之间换。切换前先调 animateLayout('spatial')，右边的内容跟着让位。内容一直按展开的宽排，只裁切，不重新排版。页头的收起按钮左右内缩 10，和下面的图标在一条竖线上。

```tsx
import { View, signal } from 'nsh'
import { IconButton, Sidebar, SidebarGroup, SidebarItem, animateLayout } from 'nacre-ui'

export function SidebarCollapsible() {
  const current = signal('profile')
  const collapsed = signal(false)
  const label = () => (collapsed() ? '展开导航' : '收起导航')
  return (
    <View class="h-70 flex-row rounded-r-xl border border-border overflow-hidden">
      <Sidebar
        testID="demo-collapsible"
        variant={collapsed() ? 'collapsed' : 'default'}
        header={
          <View class="h-12 px-2.5 flex-row items-center">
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
        <SidebarGroup title="账号">
          <SidebarItem testID="demo-collapsible-profile" icon="user" label="个人资料" selected={current() === 'profile'} onPress={() => current.set('profile')} />
        </SidebarGroup>
        <SidebarGroup title="通知">
          <SidebarItem testID="demo-collapsible-system" icon="bell" label="系统通知" selected={current() === 'system'} onPress={() => current.set('system')} />
          <SidebarItem testID="demo-collapsible-sound" icon="volume" label="声音提醒" selected={current() === 'sound'} onPress={() => current.set('sound')} />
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

variant="hidden" 把宽收到 0，Tab 和读屏都进不去；再打开时滚动位置和分组开合都还在。里面的组和项不用改。开合按钮放在栏外，右边那条线跟着去掉，免得贴着边多出一条。

```tsx
import { View, signal } from 'nsh'
import { IconButton, Sidebar, SidebarGroup, SidebarItem, animateLayout } from 'nacre-ui'

export function SidebarHidden() {
  const current = signal('general')
  const hidden = signal(false)
  return (
    <View class="h-60 flex-row rounded-xl border border-border overflow-hidden">
      <Sidebar testID="demo-hidden" width={180} variant={hidden() ? 'hidden' : 'default'}>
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

### 底部的账号入口

SidebarAccount 放在侧栏最底下：头像带状态点，名字下面写状态和时长。按下从这一行原地长出账号菜单，菜单底行压在原来的位置上，头像、名字不挪。菜单的位置和宽按这一行量，侧栏放在哪都对。

```tsx
import { View, signal } from 'nsh'
import { Avatar, PresenceDot, Sidebar, SidebarAccount } from 'nacre-ui'

export function SidebarAccountMenu() {
  const open = signal(false)
  const away = signal(false)
  const name = () => '林嘉怡'
  const presence = () => (away() ? '挂起' : '在线')
  return (
    <View class="h-40 rounded-r-xl border border-border overflow-hidden">
      <Sidebar>
        <View class="flex-1" />
        <SidebarAccount
          testID="demo-account"
          menuTestID="demo-account-menu"
          closeTestID="demo-account-close"
          accessibilityLabel="林嘉怡，账号操作"
          tooltip={name()}
          avatar={() => <Avatar name={name()} self size={24} badge={<PresenceDot variant="overlay" size="sm" kind={away() ? 'offline' : 'online'} accessibilityLabel={presence()} />} />}
          name={name()}
          status={away() ? [presence(), '不接新会话'] : [presence(), '01:24:08']}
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

行尾有补充的字（所属的页名）时，用 accessibilityLabel 把它一起读出来；不给时读 label。

```tsx
import { Text, View } from 'nsh'
import { Sidebar, SidebarGroup, SidebarItem, TEXT_SIZE } from 'nacre-ui'

export function SidebarResultLabel() {
  return (
    <View class="h-20 rounded-r-xl border border-border overflow-hidden">
      <Sidebar testID="sidebar-result">
        <SidebarGroup>
          <SidebarItem
            testID="sidebar-result-nickname"
            icon="user"
            label="昵称"
            accessibilityLabel="昵称，个人资料"
            trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>个人资料</Text>}
            selected={false}
            onPress={() => {}}
          />
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

### F6 在区域之间走

导航和正文各套一个 FocusRegion，写上先后 order。entry 返回一个把焦点送过去的函数：导航落在当前页那一项，正文落在回复按钮。现在没有可落的地方就返回 null，F6 跳过它。

```tsx
import { View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, FocusRegion, Sidebar, SidebarGroup, SidebarItem } from 'nacre-ui'

const pages = () => [
  { key: 'dashboard', icon: 'dashboard', label: '工作看板' },
  { key: 'chat', icon: 'chat', label: '会话' },
  { key: 'history', icon: 'history', label: '会话记录' },
] as const

export function SidebarFocusRegions() {
  const current = signal('chat')
  const items = new Map<string, ViewRef>()
  let reply: ViewRef | undefined
  return (
    <View class="h-60 flex-row rounded-r-xl border border-border overflow-hidden">
      <FocusRegion id="demo-nav" order={4.1} class="h-full" entry={() => () => items.get(current())?.focus()}>
        <Sidebar>
          <SidebarGroup>
            {pages().map((page) => (
              <SidebarItem testID={`demo-region-${page.key}`} icon={page.icon} label={page.label} buttonRef={(node) => items.set(page.key, node)} selected={current() === page.key} onPress={() => current.set(page.key)} />
            ))}
          </SidebarGroup>
        </Sidebar>
      </FocusRegion>
      <View class="w-px bg-border" />
      <FocusRegion id="demo-body" order={4.2} class="flex-1 p-4 items-start" entry={() => () => reply?.focus()}>
        <Button testID="demo-region-reply" variant="secondary" viewRef={(node) => { reply = node }} onPress={() => {}}>回复</Button>
      </FocusRegion>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 一组导航项只停一次，停在当前页那一项；再按 Tab 走出这一组。可开合的组标题、状态入口、账号入口各自停一次。 |
| ↑ ↓ / Home / End | 在导航项之间走，到头停住，跳过收起的分组。默认只移动焦点，回车才打开；给了 arrowActivates，走到哪一项就打开哪一项。 |
| Space / Return | 打开导航项；开合分组；打开账号菜单。 |
| → | 给了 onEnterContent 时，进入这一项对应的正文。 |
| F6 / Shift+F6 | 在页面的 FocusRegion 之间前后循环。区域可以套区域，按最里面那个算。 |
| ↑ ↓ / Home / End（菜单） | 账号菜单开着时在菜单项之间走，到头回绕。 |
| Esc | 收起账号菜单，焦点回到账号入口。 |

## 无障碍

- SidebarItem 是按钮，读屏名取 accessibilityLabel，不给取 label。当前页读作「当前页」；当弹层触发器的项只报展开没有，不算当前页。
- 收成图标后 label 同时是悬停提示。
- 可开合的组标题是按钮，读作展开或收起，名字用 expandLabel、collapseLabel。
- SidebarAccount 的 accessibilityLabel 必填，要带上看得见的名字（「林嘉怡，账号操作」）；菜单的角色是 menu。

## 该用 / 不该用

**该用**

- 当前页用 selected
- 侧栏放进定高的容器里
- 收成图标前后只换 Sidebar 的 variant，组和项不用再写一遍
- 页面里有大表格时，开合一次切换到位（120fps，FINDINGS 125）

**不该用**

- 给当前页的字加粗（宽度会跳）
- 在侧栏里放业务内容或筛选
- 当弹层触发器的项给 selected

## API

### Sidebar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `SidebarVariant` | `'default'` | 侧栏的样子，里面的组、项、账号入口都跟着变。 `default`、`collapsed`、`hidden` 可以来回换，换之前先调 `animateLayout('spatial')`，右边的内容会跟着让位；`rail` 定了就不再换 |
| `rail` | `boolean` | — | 已弃用，用 `variant="rail"`；两个都给时以 `variant` 为准 |
| `collapsed` | `boolean` | — | 已弃用，用 `variant="collapsed"`；两个都给时以 `variant` 为准 |
| `collapsedAs` | `'icons' \| 'hidden'` | — | 已弃用，整栏收起用 `variant="hidden"`；只在给了 `collapsed` 时有用 |
| `width` | `number` | `224` | 展开时的宽。图标栏和收起时宽度固定，不看它 |
| `header` | `JSX.Element` | — | 顶部的一段（标题、搜索）。不给时第一项离顶 8 |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | — | 根节点的 testID；里面定宽的内容层是 `${testID}-card` |
| `children` | `JSX.Element` | — | `SidebarGroup`、`SidebarItem`，最底下放 `SidebarAccount` |

\* 必填

### SidebarGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `string` | — | 组标题。收成图标时不显示 |
| `icon` | `IconName` | — | 给了图标，组标题画成和导航项一样的一行，子页（`SidebarItem` 的 `nested`）挂在它下面的点线导轨上；不给是 12 号的分组小标题 |
| `variant` | `SidebarPartVariant` | — | 不给就跟着外面的 `Sidebar`。`collapsed` 不显示组标题，组内项照常显示 |
| `collapsed` | `boolean` | — | 已弃用，用 `variant="collapsed"`，或者不写、跟着外面的 `Sidebar` |
| `end` | `boolean` | — | 这一组靠侧栏底部（通知、设置、账号），上面空出来的高度留给它之前的组 |
| `slide` | `boolean` | — | 已弃用，传不传都一样：换页时选中底都直接换到新的一项，不滑也不淡入淡出 已弃用，不用传 |
| `collapsible` | `boolean` | — | 组标题可以点开、收起。标题自己单独占一个 Tab 停靠点 |
| `open` | `boolean` | — | 受控的开合，和 `onOpenChange` 一起用；不给就自己记 |
| `defaultOpen` | `boolean` | `true` | 不受控时一开始是不是展开 |
| `onOpenChange` | `(open: boolean) => void` | — | 点组标题时报新的开合 |
| `expandLabel` | `string` | — | 收着时组标题按钮的读屏名和提示（「展开个人设置」）；不给用 `title` |
| `collapseLabel` | `string` | — | 开着时组标题按钮的读屏名和提示（「收起个人设置」）；不给用 `title` |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | — | 根节点的 testID；可开合的组标题是 `${testID}-toggle` |
| `children` | `JSX.Element` | — | `SidebarItem`、`SidebarSeparator` 和状态入口 |

\* 必填

### SidebarItem

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` | `IconName` | — | 图标。图标栏里的当前页优先用实心版。不给就是纯文字行：字与不带图标的组标题左缘对齐，用在没有图标的二级导航里 |
| `label` * | `string` | — | 名字。收成图标后放进悬停提示 |
| `shortLabel` | `string` | — | 纯文字行在侧栏收成一列图标时显示的一两个字；不给取 `label` 的第一个字。完整名字在悬停提示里 |
| `selected` | `boolean` | — | 正在看的这一页：铺中性底，读屏念「当前页」。只当弹层触发器的项不传 |
| `active` | `boolean` | — | 已弃用，用 `selected`；两个都给时以 `selected` 为准 |
| `expanded` | `boolean` | — | 当弹层触发器时，弹层开着没有：开着时按下的底一直亮着，读屏念展开。它不是当前页，不要同时给 `selected` |
| `variant` | `SidebarPartVariant` | — | 不给就跟着外面的 `Sidebar`。`collapsed` 只剩图标 |
| `collapsed` | `boolean` | — | 已弃用，用 `variant="collapsed"`，或者不写、跟着外面的 `Sidebar` |
| `accessibilityLabel` | `string` | — | 读屏名，行尾还有别的字时把它一起写上（「昵称，个人资料」）；不给用 `label` |
| `trailing` | `JSX.Element` | — | 行尾的计数、小字或外链标记；收成图标时叠在图标右上角，计数变成圆点。标记读屏读不到，含义要一起写进 `accessibilityLabel` |
| `size` | `'sm' \| 'md' \| 'lg' \| 'default'` | `'md'` | 行高：sm 28、md 32、lg 48，手机 44、48、56。图标栏里固定 36。`default` 是 md 的旧名 |
| `onPress` | `() => void` | — | 按下打开这一页。放进 `Popover` 当触发器时，在这里改它的 `open`，鼠标和回车都从这里走 |
| `arrowActivates` | `boolean` | — | ↑↓ 走到这一项就打开它，像访达的侧栏；不给时只移动焦点，回车才打开。 打开要拉数据的页面别开：按住方向键扫过会连发请求 |
| `onEnterContent` | `() => void` | — | 焦点在这一项时按 → 进入它对应的正文；不给就不接管 → |
| `tabOut` | `{ next?: () => void; previous?: () => void }` | — | 指定 Tab、Shift+Tab 从这一组出去后落到哪；不给时按画面顺序走到下一个、上一个控件 |
| `navGroup` | `string` | — | ↑↓ 在哪些项之间走：名字相同的算一组，也只占一个 Tab 停靠点。默认同一个 `Sidebar` 里的都算一组 |
| `nested` | `boolean` | — | 挂在带图标的可折叠组下面的子页：不画图标，左边导轨上一个圆点，当前页实心 |
| `buttonRef` | `(node: ViewRef) => void` | — | 拿到这一项的按钮，用代码把焦点送过来时用 |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | — | 按钮的 testID；选中底是 `${testID}-selection`，名字那层是 `${testID}-label` |

\* 必填

### SidebarAccount

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `avatar` * | `(inMenu: boolean) => JSX.Element` | — | 头像，带状态点。`inMenu` 为真时画在菜单底行：用 24 的头像，不再挂 testID（两份会同时在） |
| `name` * | `string` | — | 名字 |
| `status` * | `PartedText` | — | 名字下面一行：状态与时长，几段时传数组，段间画分隔圆点；连接断了写原因 |
| `statusTone` | `'neutral' \| 'warning' \| 'muted'` | `'neutral'` | 那一行的语气，`warning` 是连接中断这类要留意的。`muted` 是 neutral 的旧名 |
| `variant` | `SidebarPartVariant` | — | 不给就跟着外面的 `Sidebar`。`collapsed` 收成一颗圆头像 |
| `collapsed` | `boolean` | — | 已弃用，用 `variant="collapsed"`，或者不写、跟着外面的 `Sidebar` |
| `width` | `number` | — | 已弃用，不用给：菜单的宽按这一行量 |
| `rail` | `boolean` | — | 已弃用，不用给：跟着外面的 `Sidebar` |
| `open` * | `boolean` | — | 账号菜单开着没有 |
| `onPress` * | `() => void` | — | 按下这一行：打开菜单 |
| `onClose` * | `() => void` | — | 收起菜单：选了一项、点外面、按 Esc、点底行 |
| `items` * | `readonly GrowMenuEntry[]` | — | 菜单的内容，写法同 `GrowMenu` 的 `items` |
| `accessibilityLabel` * | `string` | — | 读屏名，要带上看得见的名字（「林嘉怡，账号操作」）；这一行和菜单底行共用 |
| `tooltip` | `string` | — | 收成圆头像时的悬停提示；展开着不显示，名字就在旁边 |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | — | 触发行的 testID |
| `menuTestID` | `string` | — | 菜单面板的 testID |
| `closeTestID` | `string` | — | 菜单底行的 testID |
| `statusTestID` | `string` | — | 状态那一行字的 testID |

\* 必填

### FocusRegion

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `id` * | `string` | — | 区域的名字，同时显示着的区域之间不能重名；保活隐藏的页面里可以有同名的 |
| `order` * | `number` | — | F6 走到它的先后，小的在前；可以写小数，插在两个区域中间 |
| `entry` * | `FocusEntry` | — | 按 F6 进来时焦点落在哪：返回一个把焦点送过去的函数（当前页的导航项、选中的分段）；现在没有可落的地方就返回 null，F6 跳过它 |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | — | 根节点的 testID |
| `children` * | `JSX.Element` | — | 这个区域的内容 |

\* 必填

## 相关

- 侧栏状态入口 SidebarStatusEntry（sidebar-status-entry）
- 账号菜单 GrowMenu（grow-menu）
- 头像 Avatar（avatar）
- 徽标 Badge（badge）
