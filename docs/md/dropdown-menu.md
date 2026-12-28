# 下拉菜单 DropdownMenu

> DropdownMenu 提供从按钮打开、选完收起的动作菜单。长按或右键可使用同一组动作。需要把菜单行嵌入已有 Popover，或在多次勾选后才关闭时，使用实验性 MenuContent。

状态：stable，组件：DropdownMenu、MenuContent、LongPressMenu、ContextMenuHost

## 引入

```tsx
import { DropdownMenu, MenuContent, LongPressMenu, ContextMenuHost } from 'nacre-ui'
```

## 用法

最常见的是表格行尾、卡片角上的「更多」：IconButton 触发，开着时收起它的悬停提示（tooltip={open() ? null : undefined}）。

```tsx
import { signal, Text, View } from 'nsh'
import { DropdownMenu, IconButton, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function DropdownMenuUsage() {
  const last = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        align="start"
        trigger={(open) => <IconButton icon="more" label="行操作" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} />}
        items={() => [
          { label: '查看', onSelect: () => last.set('查看') },
          { label: '分配…', onSelect: () => last.set('分配') },
          { label: '复制链接', onSelect: () => last.set('复制链接') },
          { label: '归档', onSelect: () => last.set('归档') },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`上次操作：${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

## 示例

### 菜单项

heading 组标题、icon 图标、shortcut 行尾快捷键、checked 勾选、disabled 禁用、separator 分隔线、destructive 危险项（放最后）。

手机：手机上菜单行 44 高、不显示 shortcut；图标、勾选、禁用、分隔线与危险项同桌面。

```tsx
import { signal, Text, View } from 'nsh'
import { Button, DropdownMenu, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function DropdownMenuEntries() {
  const last = signal('')
  const pinned = signal(true)
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        align="start"
        trigger={(open) => (
          <Button variant="outline" icon="more" trailingIcon="chevron-down" expanded={open()} pressed={open()} tooltip={open() ? null : undefined}>
            操作
          </Button>
        )}
        items={() => [
          { type: 'heading', label: '会话' },
          { label: '复制链接', icon: 'copy', shortcut: '⌘C', onSelect: () => last.set('复制链接') },
          { label: '导出…', icon: 'export', shortcut: '⇧⌘E', onSelect: () => last.set('导出') },
          { label: '置顶', checked: pinned(), onSelect: () => pinned.update((v) => !v) },
          { label: '转接（无权限）', icon: 'reply', disabled: true },
          { type: 'separator' },
          { label: '删除会话', icon: 'trash', destructive: true, onSelect: () => last.set('删除') },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`选了：${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### 不能选的原因与外链

disabledReason 写在项名下面，长了折行、不跟着项名变淡，只在这一项不能选时出现。external 在行尾画外链图标，用在点了会打开应用外页面的项上，行首图标照常用；这一项有快捷键时，外链图标在快捷键右边。两者都会读给读屏。MenuContent 的项没有这两个字段。

手机：手机上没有悬停，原因同样写在项名下面。

```tsx
import { signal, Text, View } from 'nsh'
import { Button, DropdownMenu, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function DropdownMenuReason() {
  const last = signal('')
  const name = '使用指南'
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        testID="demo-reason-menu"
        align="start"
        trigger={(open) => (
          <Button testID="demo-reason-trigger" variant="outline" trailingIcon="chevron-down" expanded={open()} pressed={open()}>
            看板操作
          </Button>
        )}
        items={() => [
          { label: '推送', icon: 'send', disabled: true, disabledReason: '没有推送权限', onSelect: () => {} },
          { label: '编辑', icon: 'pencil', disabled: true, disabledReason: '张敏正在编辑，等保存后才能修改', onSelect: () => {} },
          { type: 'separator' },
          { label: name, icon: 'file', external: true, onSelect: () => last.set(name) },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`选了：${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### 子菜单

submenu：从行旁弹出一级子菜单，行尾是右箭头，父行本身不可选；放不下时换到另一侧。当前值在子菜单里时父行也给 checked，两级都打勾。暂时没有可选项时给 disabled，父行淡出、保留箭头、不展开。只嵌一级，再深改用对话框或独立页面。

手机：手机上点父行在原面板里换成子菜单的项。

```tsx
import { signal, Text, View } from 'nsh'
import { Button, DropdownMenu, TEXT_SIZE } from 'nacre-ui'

export function DropdownMenuSubmenu() {
  const preview = signal(true)
  const sort = signal('time')
  const SORTS = [
    { value: 'time', label: () => '时间' },
    { value: 'name', label: () => '名称' },
    { value: 'size', label: () => '大小' },
  ]
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        testID="view-menu"
        align="start"
        trigger={(open) => (
          <Button variant="outline" trailingIcon="chevron-down" expanded={open()} pressed={open()}>
            视图
          </Button>
        )}
        items={() => [
          { label: '显示预览', checked: preview(), onSelect: () => preview.update((v) => !v) },
          {
            label: '排序方式',
            checked: true,
            submenu: SORTS.map((option) => ({ label: option.label(), checked: sort() === option.value, onSelect: () => sort.set(option.value) })),
          },
          { label: '分组方式（列表视图可用）', disabled: true, submenu: [] },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`排序：${SORTS.find((option) => option.value === sort())?.label() ?? ''}`}</Text>
    </View>
  )
}
```

### 条件项

items 每次打开时取值；按权限出现的项写成 `cond && { … }`，假值自动跳过。给了菜单 `testID` 时，项的 id 默认是 `${testID}-item-${序号}`，中间少一项，后面的序号都会变；会增减的菜单在每一项上写 `testID`，别的项增减时它不变（MenuContent 同样）。

```tsx
import { signal, Text, View } from 'nsh'
import { Button, DropdownMenu, Switch, TEXT_SIZE } from 'nacre-ui'

export function DropdownMenuConditional() {
  const canTransfer = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <DropdownMenu
        testID="demo-conditional-menu"
        align="start"
        trigger={(open) => (
          <Button testID="demo-conditional-trigger" variant="outline" trailingIcon="chevron-down" expanded={open()} pressed={open()}>
            会话操作
          </Button>
        )}
        items={() => [
          { testID: 'demo-conditional-follow', label: '标记为待跟进', icon: 'star', onSelect: () => {} },
          canTransfer() && { testID: 'demo-conditional-transfer', label: '转接给其他坐席…', icon: 'reply', onSelect: () => {} },
          { type: 'separator' },
          { testID: 'demo-conditional-end', label: '结束会话', icon: 'close', destructive: true, onSelect: () => {} },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>有转接权限</Text>
      <Switch testID="demo-conditional-switch" checked={canTransfer()} onChange={(next) => canTransfer.set(next)} accessibilityLabel="有转接权限" />
    </View>
  )
}
```

### 长按菜单

LongPressMenu：手机上长按内容弹菜单（触控端的右键菜单），整屏压暗、按住的内容原地留亮，菜单贴着它弹出；菜单项与 DropdownMenu 同一份 MenuEntry。整屏都是内容的地方（聊天消息）给 variant="inverse"：不压暗，菜单反色。桌面原样渲染内容，菜单走右键。内容里有自己接点按的视图时，children 写成函数，把 openMenu 交给那个视图的 onLongPress。

手机：长按卡片弹出菜单，点蒙层收起；点按仍交给内容自己。

```tsx
import { signal, Text, View } from 'nsh'
import { LongPressMenu, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function DropdownMenuLongPress() {
  const last = signal('')
  return (
    <View class="gap-2">
      <LongPressMenu
        testID="long-press-demo"
        items={() => [
          { label: '复制', icon: 'copy', onSelect: () => last.set('复制') },
          { label: '删除', icon: 'trash', destructive: true, onSelect: () => last.set('删除') },
        ]}
      >
        <View class="w-64 px-4 py-3 rounded-xl bg-card border border-border">
          <Text class={`${TEXT_SIZE.body} text-foreground`}>长按这张卡片</Text>
        </View>
      </LongPressMenu>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`上次操作：${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### 右键菜单

openContextMenu(items, e.pagePosition)：右键位置弹出，同 DropdownMenu 的面、行、快捷键列与键盘；左上角贴着指针往右下展开，放不下翻到另一侧。右键里的「删除」用 confirmAt(e.pagePosition, …) 在原处弹气泡确认，不弹系统确认框（ADR 0033）；「…」下拉菜单里的「删除」用 confirmNear(触发钮的 ViewRef, …)，气泡挂在触发钮下方。

手机：手机没有右键：长按用 LongPressMenu。

```tsx
import { signal, Text, View } from 'nsh'
import { confirmAt, openContextMenu, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function ContextMenuUsage() {
  const last = signal('')
  return (
    <View class="gap-2">
      <View
        testID="demo-context-target"
        class="w-64 px-4 py-3 rounded-xl bg-card border border-border"
        onContextMenu={(e) => {
          const at = e.pagePosition
          void openContextMenu(
            [
              { label: '复制会话编号', icon: 'copy', shortcut: '⌘C', onSelect: () => last.set('copy') },
              { label: '标记为待办', icon: 'clipboard-list', onSelect: () => last.set('todo') },
              { type: 'separator' },
              {
                label: '删除…',
                icon: 'trash',
                destructive: true,
                onSelect: () => {
                  void confirmAt(at, { title: '确认删除此会话吗？' }).then((ok) => last.set(ok ? 'deleted' : 'kept'))
                },
              },
            ],
            at,
          )
        }}
      >
        <Text class={`${TEXT_SIZE.body} text-foreground`}>在这张卡片上右键</Text>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`上次操作：${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### 每个窗口挂一次 ContextMenuHost

ContextMenuHost 画右键菜单和随后的确认，和 ToastHost 一样挂在窗口的根上。单窗口应用挂一次就够；多窗口应用在每个窗口的 OverlayScope 里各挂一次，菜单弹在指针所在的窗口，窗口没挂时弹在主窗口。

```tsx
import { signal, Text, View } from 'nsh'
import { ContextMenuHost, openContextMenu, OverlayScope, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function ContextMenuHostUsage() {
  const last = signal('')
  return (
    <OverlayScope class="self-stretch gap-2">
      <View
        testID="demo-host-target"
        class="w-64 px-4 py-3 rounded-xl bg-card border border-border"
        onContextMenu={(e) =>
          void openContextMenu(
            [
              { label: '复制工单号', icon: 'copy', onSelect: () => last.set('复制工单号') },
              { label: '在新窗口打开', icon: 'external-link', onSelect: () => last.set('在新窗口打开') },
            ],
            e.pagePosition,
          )
        }
      >
        <Text class={`${TEXT_SIZE.body} text-foreground`}>这一块当作一个窗口，在这里右键</Text>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`上次操作：${last() || EMPTY_VALUE}`}</Text>
      <ContextMenuHost />
    </OverlayScope>
  )
}
```

### 显示当前值的菜单

selectLike：触发器显示当前值、选中写回（顶栏在线状态），按下拉对齐铁规摆——浮层左沿贴触发器左沿，选项从菜单左边排（不为对齐值加缩进）；右边放不下先收窄，收不动改右沿对齐。触发器写成函数、里面是一枚 Button：它按最长的可选项留宽，换值时宽度不变；只支持 Button 的 xs–lg 尺寸、非 inline、非 accent；inline / accent 开发期提示并退回 align。按钮行尾是上下箭头（trailingIcon="chevrons-up-down"）时按字段式摆：按钮至少是菜单的宽，浮层与它同宽，行尾勾对着箭头。纯动作菜单不给。

手机：selectLike 只在桌面生效：手机上是锚在触发器旁的触控菜单，行高 44；testID 照常生效。

```tsx
import { signal } from 'nsh'
import { Button, DropdownMenu, PresenceDot } from 'nacre-ui'
import type { PresenceKind } from 'nacre-ui'

const PRESENCES: readonly { value: string; kind: PresenceKind; label: () => string }[] = [
  { value: 'online', kind: 'online', label: () => '在线' },
  { value: 'break', kind: 'break', label: () => '小休' },
  { value: 'offline', kind: 'offline', label: () => '挂起' },
]

export function DropdownMenuValue() {
  const value = signal('break')
  const current = () => PRESENCES.find((p) => p.value === value()) ?? PRESENCES[0]
  return (
    <DropdownMenu
      testID="demo-dropdown-value"
      selectLike
      items={() => [
        { type: 'heading', label: '接待状态' },
        ...PRESENCES.map((p) => ({ label: p.label(), leading: <PresenceDot kind={p.kind} />, checked: value() === p.value, onSelect: () => value.set(p.value) })),
      ]}
      trigger={(open) => (
        <Button
          variant="ghost"
          pressed={open()}
          expanded={open()}
          icon={() => <PresenceDot kind={current().kind} />}
          trailingIcon="chevron-down"
          accessibilityLabel={`接待状态：${current().label()}`}
        >
          {current().label()}
        </Button>
      )}
    />
  )
}
```

### 很长的菜单

项多到放不下时，菜单在里面滚动，还能往下滚的那一边淡出；打开时已勾选的一项滚到眼前，方向键走到的行跟着滚进来。文字放不下的行省略，悬停看全文。DropdownMenu、MenuContent 和右键菜单都这样。

手机：菜单不超出安全区，行在里面滚动；进了子菜单，返回行不跟着滚。长按卡片打开的是同一份菜单。

```tsx
import { signal, Text, View } from 'nsh'
import { Button, DropdownMenu, IconButton, LongPressMenu, MenuContent, openContextMenu, Popover, TEXT_SIZE, TOUCH } from 'nacre-ui'

const QUEUES: readonly (() => string)[] = [
  () => '开户咨询',
  () => '身份核验',
  () => '跨境汇款到账时间查询（含节假日顺延与中转行扣费说明）',
  () => '入金',
  () => '出金',
  () => '换汇',
  () => '股票',
  () => '基金',
  () => '期权',
  () => '债券',
  () => '新股',
  () => '融资',
  () => '行情',
  () => '结单',
  () => '税务',
  () => '活动',
  () => '登录',
  () => '故障',
  () => '投诉',
  () => '其他',
]

export function DropdownMenuLong() {
  const open = signal(false)
  const queue = signal('16')
  const items = () => QUEUES.map((label, i) => ({ label: label(), checked: queue() === String(i), onSelect: () => queue.set(String(i)) }))
  const target = () => (
    <View class="w-64 px-4 py-3 rounded-xl bg-card border border-border">
      <Text class={`${TEXT_SIZE.body} text-foreground`}>{TOUCH ? '长按转接到队列' : '右键转接到队列'}</Text>
    </View>
  )
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-3">
        <DropdownMenu
          testID="demo-long-dropdown"
          align="start"
          items={items}
          trigger={(shown) => (
            <Button testID="demo-long-dropdown-trigger" variant="outline" trailingIcon="chevron-down" expanded={shown()} pressed={shown()}>
              转接到队列
            </Button>
          )}
        />
        <Popover
          open={open()}
          onOpenChange={(next) => open.set(next)}
          flush
          trigger={({ open: shown, ref }) => (
            <IconButton testID="demo-long-content-trigger" icon="list" label="选择队列" pressed={shown()} expanded={shown()} tooltip={shown() ? null : undefined} viewRef={ref} />
          )}
        >
          <MenuContent
            testID="demo-long-content"
            width={220}
            value={queue()}
            entries={QUEUES.map((label, i) => ({ label: label(), value: String(i) }))}
            onSelect={(item) => item.value && queue.set(item.value)}
            onClose={() => open.set(false)}
          />
        </Popover>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`当前队列：${QUEUES[Number(queue())]()}`}</Text>
      </View>
      {TOUCH
        ? <LongPressMenu testID="demo-long-press" items={items}>{target()}</LongPressMenu>
        : <View testID="demo-long-context" onContextMenu={(e) => void openContextMenu(items(), e.pagePosition)}>{target()}</View>}
    </View>
  )
}
```

### 悬停展开

openOnHover：指针停在触发器上 150ms 也展开，用在表格行尾这类密集的「更多」。

手机：手机没有悬停：openOnHover 不起作用，点按触发器展开；菜单行 44 高，不显示快捷键。

```tsx
import { DropdownMenu, IconButton } from 'nacre-ui'

export function DropdownMenuHover() {
  return (
    <DropdownMenu
      openOnHover
      align="start"
      trigger={(open) => <IconButton icon="more" label="更多操作" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} />}
      items={() => [
        { label: '查看详情', icon: 'eye', onSelect: () => {} },
        { label: '复制工单号', icon: 'copy', onSelect: () => {} },
        { label: '完结', icon: 'check', onSelect: () => {} },
      ]}
    />
  )
}
```

### 嵌入已有浮层的菜单行

放进 Popover（flush：MenuContent 自带内缩）。onClose 把 Popover 的 open 设成 false，焦点由 Popover 交回触发器。项可带图标、快捷键、禁用、危险态；组标题显式写 type: "heading"。

```tsx
import { signal, Text, View } from 'nsh'
import { IconButton, MenuContent, Popover, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function MenuContentUsage() {
  const open = signal(false)
  const last = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <Popover
        open={open()}
        onOpenChange={(next) => open.set(next)}
        flush
        trigger={({ open, ref }) => (
          <IconButton testID="demo-menuc-trigger" icon="more" label="更多操作" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
        )}
      >
        <MenuContent
          testID="demo-menuc"
          width={220}
          onClose={() => open.set(false)}
          onSelect={(item) => last.set(item.label ?? '')}
          entries={[
            { type: 'heading', label: '会话' },
            { label: '标记待处理', icon: 'history', shortcut: '⌘P' },
            { label: '转接…', icon: 'reply' },
            { label: '导出记录…（无权限）', icon: 'download', disabled: true },
            { type: 'separator' },
            { testID: 'demo-menuc-end', label: '结束会话', icon: 'close', destructive: true },
          ]}
        />
      </Popover>
      <Text testID="demo-menuc-last" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`上次选择：${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### 勾选项，选了不收

closeOnSelect={false}：选一项只换勾，菜单留着，可以连着试；Esc、点外面、再点触发器才收起。勾在行尾，行首是图标或色点（swatch）。

手机：closeOnSelect={false}：选一项只换勾，菜单留着，可以连着选；点外面或再点触发器才收起。

```tsx
import { signal, token } from 'nsh'
import { IconButton, MenuContent, Popover } from 'nacre-ui'

const APPEARANCES = [
  { value: 'system', icon: 'monitor', label: () => '跟随系统' },
  { value: 'light', icon: 'sun', label: () => '浅色' },
  { value: 'dark', icon: 'moon', label: () => '深色' },
] as const

export function MenuContentCheckable() {
  const open = signal(false)
  const appearance = signal<string>('system')
  const skin = signal<string>('teal')
  const icon = () => APPEARANCES.find((a) => a.value === appearance())?.icon ?? 'monitor'
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => open.set(next)}
      align="start"
      flush
      trigger={({ open, ref }) => (
        <IconButton testID="demo-menuc-theme-trigger" icon={icon()} label="外观" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
      )}
    >
      <MenuContent
        testID="demo-menuc-theme"
        width={220}
        closeOnSelect={false}
        entries={[
          ...APPEARANCES.map((a) => ({ label: a.label(), icon: a.icon, checked: appearance() === a.value, onSelect: () => appearance.set(a.value) })),
          { type: 'separator' },
          { type: 'heading', label: '主题色' },
          { label: '青', swatch: '#00a3a3', checked: skin() === 'teal', onSelect: () => skin.set('teal') },
          { label: '中性', swatch: token('foreground') as string, checked: skin() === 'neutral', onSelect: () => skin.set('neutral') },
        ]}
      />
    </Popover>
  )
}
```

### 按值打勾

项给 value，MenuContent 给 value（多选给数组）：命中的打勾。默认选完收起。

```tsx
import { signal } from 'nsh'
import { IconButton, MenuContent, Popover } from 'nacre-ui'

export function MenuContentValue() {
  const open = signal(false)
  const sort = signal('latest')
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => open.set(next)}
      align="start"
      flush
      trigger={({ open, ref }) => (
        <IconButton testID="demo-menuc-sort-trigger" icon="filter" label="排序" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
      )}
    >
      <MenuContent
        testID="demo-menuc-sort"
        width={200}
        value={sort()}
        onSelect={(item) => item.value && sort.set(item.value)}
        onClose={() => open.set(false)}
        entries={[
          { label: '最新消息在前', value: 'latest' },
          { label: '等待最久在前', value: 'waiting' },
          { label: '未读在前', value: 'unread' },
        ]}
      />
    </Popover>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Space / Return | 在触发器上展开；在菜单项上选中。DropdownMenu 随后收起，MenuContent 可用 closeOnSelect={false} 保持展开 |
| ↑ ↓ | 在可选的项之间移动（跳过组标题、分隔线与禁用项） |
| → / ← | 打开子菜单、焦点进第一项 / 收起子菜单、焦点回父行 |
| Home / End | 到第一项 / 最后一项 |
| 字母键 | 跳到以该字母开头的项 |
| Esc | 子菜单开着时先收子菜单，再按一次收起整个菜单，焦点回到触发器 |

## 无障碍

- 触发器传 expanded，读屏会说「已展开 / 已收起」；只有图标的触发器用 IconButton，label 写动作（「行操作」）。
- MenuContent 在浮层内用方向键移动，输入首字母可跳到匹配项。可勾选项使用 menuitemcheckbox 角色，读屏会报告 checked 状态。
- 勾选项读作 checked，不能打勾的动作不报勾选状态；没有 onSelect 的普通项读作禁用。
- 组标题必须显式写 type: 'heading'，读屏与键盘都跳过它。

## 该用 / 不该用

**该用**

- 危险项标红（destructive）放最后，前面加分隔线
- 还要再选、再确认的动作在名字后面加「…」（「转接…」「删除…」）
- 暂时不能选的项写 disabledReason，不把原因拼进 label；一直用不上的干脆不出现
- 组标题显式写 heading
- 快捷键写在 shortcut，不拼进 label
- 自绘菜单行从库入口引入 MENU_CURRENT_ROW，行内文字配 MENU_CURRENT_TEXT

**不该用**

- 表单里的选值字段用它（用 SelectMenu / Select；顶栏状态这类显示当前值、选中写回、菜单里还有摘要或动作的，用 selectLike）
- 右键菜单用系统 Menu.popup（用 openContextMenu，同一套面与行）
- 只有一两项时还收进菜单（直接放按钮）

## API

### DropdownMenu

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `trigger` * | `JSX.Element \| ((open: () => boolean) => JSX.Element)` | — | 触发器（一般是一枚 IconButton），按下开合。写成函数时拿到「菜单开着吗」：开着时把触发器的悬停提示收起 （NSH 不会替你收，提示会压在菜单第一行上，FINDINGS 49）。只调用一次，open 是读值函数，不会因开合重建触发器 |
| `items` * | `() => readonly DropdownEntry[]` | — | 菜单项，每次打开时取值；`{ type: 'separator' }` 是分隔线，`{ type: 'heading' }` 是组标题；没有 onSelect 的普通项是禁用行 |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | — | 弹层落在触发器哪一侧，默认下 |
| `align` | `'start' \| 'center' \| 'end'` | — | 与触发器对齐，默认 end：这类菜单多在窗口右侧，靠右不出界；触发器在左边时给 start |
| `offset` | `number` | — | 菜单离触发器多远，默认 4（手机 6） |
| `openOnHover` | `boolean` | — | 指针停在触发器上 150ms 也展开（表格行尾「更多」）；悬停开着时再点触发器不收起 |
| `selectLike` | `boolean` | — | 触发器显示当前值、选中写回这个值（顶栏在线状态）时给，让菜单按钮表现得像选择框：按下拉对齐铁规摆——浮层左沿贴触发器左沿，选项从菜单左边排（不为对齐值加缩进）； 浮层按内容定宽（不窄于触发器），不为贴住触发器把选项收窄截断：右边放不下整宽就改右沿对齐（dropdownFit.ts），这时 align 不再起作用。 触发器写成函数、里面是一枚 Button（它报上自己的位置与宽，并按最长的可选项留宽；字段式按钮的行尾勾对着上下箭头）。纯动作菜单（更多、导出）不给。 只承诺 Button 的 xs–lg 尺寸、非 inline、非 accent；inline / accent 开发期提示并退回 align。 只在桌面生效：触控端是锚在触发器旁的触控菜单，行高 44 |
| `valueFontSize` | `number` | `13` | 触发器里当前值的字号，按它估最长可选项的宽来给触发器留宽（selectLike 时，只在桌面生效）。触发器文字不是 13 号时给（TitleSelect 的 panel 档 16） |
| `testID` | `string` | — | 菜单行是 `${testID}-item-${n}`（只数可选的行），行区是 `${testID}-list`；触控端同名 |

\* 必填

### MenuContent

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `entries` * | `readonly MenuContentEntry[]` | — | 项：普通项、组标题、分隔线、勾选项 |
| `onSelect` | `(item: MenuContentItem) => void` | — | 选了一项（项自己的 `onSelect` 先跑） |
| `closeOnSelect` | `boolean` | — | 选完要不要收起，默认 true：选完调 `onClose`。外观、主题色这类「连着试几个」的菜单传 false，选了只换勾、菜单留着， Esc、点外面、再点触发器才收起（由外面的 Popover 负责） |
| `onClose` | `() => void` | — | 选完收起（`closeOnSelect` 为 true 时）：一般是把外面 Popover 的 `open` 设成 false，焦点由 Popover 交回触发器 |
| `value` | `string \| readonly string[]` | — | 勾选值：单选给一个值，多选给数组；项的 `value` 命中就打勾 |
| `width` | `number` | — | 宽度（pt）；不给时随外面的面 |
| `testID` | `string` | — | 菜单的 testID；行是 `${testID}-item-${序号}`，项自己写了 `testID` 就用它（序号按 entries 里滤掉假值后的位置数，分隔线、组标题也占号） |
| `accessibilityLabel` | `string` | — | 读屏对这个菜单的称呼 |

\* 必填

### LongPressMenu

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `() => readonly DropdownEntry[]` | — | 菜单项，每次长按时取值；全是假值（没有可选项）时长按不响应 |
| `class` | `string` | — | 外层的布局类：依赖兄弟顺序的样式（`border-b last:border-b-0` 这类分隔线）写在这里，不写在 children 上 |
| `testID` | `string` | — | 包着内容的那一层的 testID；菜单是 `touch-menu`，菜单外面点了收起的那层是 `touch-menu-scrim` |
| `placement` | `'top' \| 'bottom'` | `'bottom'` | 菜单落在内容哪一侧，默认下（放不下换到上） |
| `variant` | `'dimmed' \| 'inverse'` | `'dimmed'` | 外观： `dimmed` 压暗内容以外的屏幕，菜单是玻璃面； `inverse` 不压暗，菜单反色（浅色模式深底白字、深色模式浅底黑字），用在聊天消息这类整屏都是内容的地方，靠反色和背景拉开。 两种都是点外面收起 |
| `scrim` | `boolean` | `true` | 已弃用，用 `variant`：`scrim={false} inverse` 就是 `variant="inverse"` |
| `inverse` | `boolean` | — | 已弃用，用 `variant="inverse"` |
| `anchor` | `() => ViewRef \| undefined` | — | 留亮与定位的锚点：默认是整个内容；给了就按这个视图量位置（聊天消息只亮气泡，不亮整行留白，iOS 上下文菜单的样子）。 长按仍由外层整块接，锚点只决定亮哪一块、菜单贴着谁 |
| `anchorRadius` | `number \| CornerRadii` | — | 留亮那块的圆角（压暗层在它四角绕开），默认 0；气泡这类四角不一的给四个角（nacre-ui/chat 的 bubbleRadii） |
| `anchorDecor` | `() => JSX.Element \| undefined` | — | 叠在蒙层上、与锚点同位同大的装饰（伸出锚点框外、本该一起亮的部分，如角标），长按时取值 |
| `align` | `'start' \| 'end'` | `'start'` | 菜单与锚点哪条竖边对齐，默认 start（左沿）；右侧的内容（我方消息）给 end |
| `children` * | `JSX.Element \| ((openMenu: () => void) => JSX.Element)` | — | 内容。内容里有自己接点按的视图（行点了进详情）时写成函数，把拿到的 `openMenu` 交给那个视图的 `onLongPress`： 长按只派给最里层接按压的视图，外层收不到；交给它后长按归菜单，松手也不再算一次点按 |

\* 必填

### ContextMenuHost

没有属性。

## 相关

- 选择 Select（select）
- 浮层 Popover（popover）
- 账号菜单 GrowMenu（grow-menu）
- 图标钮 IconButton（icon-button）
- 按钮 Button（button）
