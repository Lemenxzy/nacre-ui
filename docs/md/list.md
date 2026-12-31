# 列表 List

> 选人、弹层列表、通知、搜索结果、管理列表这类竖排列表：ListRow 是列表行（默认桌面单行 36、双行 52，手机分别至少 48、64，或 content 放任意内容的复合行，可带行尾独立操作 actions），ListPreview 是记录列表复合行的标准内容（标题与时间、主题与状态、摘要、信息行），ListActionRow 是带行尾删除的紧凑行，都放在内缩容器 ListBox 里；SectionList 是带吸顶组头、可键盘浏览、滚到底追加的长列表（虚拟滚动）。

状态：stable，组件：ListRow、ListBox、ListPreview、SectionList、ListActionRow、ChoiceList、TouchAction、TouchGroup、TouchRow、ReorderArea、ReorderRow、ReorderHandle

## 引入

```tsx
import { ListRow, ListBox, ListPreview, SectionList, ListActionRow, ChoiceList, TouchAction, TouchGroup, TouchRow, ReorderArea, ReorderRow, ReorderHandle } from 'nacre-ui'
```

## 用法

ListBox 给 variant="framed" 就画 1pt 的边、圆角 14，行间 2；放在侧栏、浮层里不用给。ListRow 给 title，可点的行给 onPress。

```tsx
import { signal } from 'nsh'
import { ListBox, ListRow, TOUCH } from 'nacre-ui'

export function ListUsage() {
  const picked = signal('hk')
  const teams = [
    { id: 'hk', name: '香港团队' },
    { id: 'sg', name: '新加坡团队' },
    { id: 'vip', name: '高净值专线' },
  ]
  return (
    <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-60 max-w-full'}>
      {teams.map((team) => (
        <ListRow title={team.name} selected={picked() === team.id} onPress={() => picked.set(team.id)} />
      ))}
    </ListBox>
  )
}
```

## 示例

### 手机分组与行尾按钮

只读行里只让行尾的按钮响应点按。按钮打开面板时传 expanded，读屏会报开着没有。归档后行和按钮一起禁用。

```tsx
import { View, signal } from 'nsh'
import { Icon, Swap, TouchAction, TouchGroup, TouchRow, TouchSheet } from 'nacre-ui'

export function ListTouchActions() {
  const pinned = signal(false)
  const label = () => pinned() ? '取消收藏' : '收藏'
  const archived = () => '已归档'
  const choosing = signal(false)
  const queue = signal('hk')
  const queues = () => [{ value: 'hk', label: '香港队列' }, { value: 'sg', label: '新加坡队列' }]
  return <View><TouchGroup>
    <TouchRow label={label()} trailing={<TouchAction testID="demo-touch-action" accessibilityLabel={label()} onPress={() => pinned.update((v) => !v)}>
      {/* 开关类图标：开态换实心 + 品牌色，换态时弹一下（Swap toggle）；不只换颜色 */}
      <Swap value={pinned()} motion="toggle">
        <Icon name={pinned() ? 'star-filled' : 'star'} size={20} color={pinned() ? 'brand-text' : 'muted-foreground'} />
      </Swap>
    </TouchAction>} />
    <TouchRow label={queues().find((item) => item.value === queue())!.label} trailing={<TouchAction testID="demo-touch-choose" accessibilityLabel="换一个队列" expanded={choosing()} onPress={() => choosing.set(true)}>
      <Icon name="more" size={20} color="muted-foreground" />
    </TouchAction>} />
    <TouchRow disabled label={archived()} trailing={<TouchAction disabled accessibilityLabel={label()} onPress={() => {}}>
      <Icon name="star" size={20} color="muted-foreground" />
    </TouchAction>} />
  </TouchGroup>
    <TouchSheet testID="demo-touch-queues" open={choosing()} title="换一个队列" contentHeight={104} onClose={() => choosing.set(false)}>
      <TouchGroup><Each of={queues()} key={(item) => item.value}>
        {(item) => <TouchRow label={item().label} checked={item().value === queue()} onPress={() => { queue.set(item().value); choosing.set(false) }} />}
      </Each></TouchGroup>
    </TouchSheet>
  </View>
}
```

### 手机复合行

TouchRow 的 content 替换标题与说明那一列，放记录卡、小记、「字段名 + 值」这类自己排版的内容；上下各 12，行尾箭头与按下高亮照常。读屏名用 accessibilityLabel 给，不给就念内容里的文字。行被 LongPressMenu 这类包裹层包着时，外层带 touchSeparator() 画线并负责左缩进，行传 separatorByParent；直接放在 TouchGroup 里的行不传。

```tsx
import { Text, View, signal } from 'nsh'
import { TEXT_SIZE, TouchGroup, TouchRow } from 'nacre-ui'

export function ListTouchContent() {
  const opened = signal('')
  return <TouchGroup>
    <TouchRow
      testID="demo-touch-content"
      chevron
      onPress={() => opened.set('note')}
      content={
        <View testID="demo-touch-content-body" class="gap-1.5">
          <View class="flex-row items-center gap-2">
            <Text class={`flex-1 ${TEXT_SIZE.body} font-semibold text-foreground`}>已解决</Text>
            <Text class={`${TEXT_SIZE.small} text-text-tertiary tabular-nums`}>11-26 14:02</Text>
          </View>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>港股开户 / 资料补充</Text>
          <Text class={`${TEXT_SIZE.body} text-foreground`}>客户已补交住址证明，待复核。</Text>
        </View>
      }
    />
    <TouchRow
      testID="demo-touch-field"
      content={
        <View class="flex-row items-start gap-3">
          <Text class={`w-22 shrink-0 ${TEXT_SIZE.body} text-muted-foreground`}>联系电话</Text>
          <Text class={`flex-1 min-w-0 ${TEXT_SIZE.body} text-foreground tabular-nums`}>+852 9123 4567</Text>
        </View>
      }
    />
    <If when={opened()}>
      <Text testID="demo-touch-opened" class={`px-4 py-2 ${TEXT_SIZE.small} text-muted-foreground`}>已打开</Text>
    </If>
  </TouchGroup>
}
```

### 常驻的搜索选择列表

搜索只过滤候选，所选值由表单持有。single 即时单选，multiple 即时多选，tags 在勾选列表下提供可移除标签。禁选项不能选择或移除，删除钮读出对应选项名。

```tsx
import { View, signal } from 'nsh'
import { ChoiceList } from 'nacre-ui'

export function InlineChoices() {
  const selected = signal<string[]>([])
  const options = [
    { value: 'hk', label: '香港' },
    { value: 'sg', label: '新加坡' },
  ]
  return (
    <View class="w-60">
      <ChoiceList mode="tags" height={88} testID="demo-choices"
        options={options} value={selected()} onChange={(next) => selected.set(next)}
        placeholder="搜索地区"
        emptyText="没有匹配地区" />
    </View>
  )
}
```

### 选几个、选一个

能选几个的，勾选框和头像一起放 leading，没选的也画框。只能选一个的给 checked，选中的在行尾打勾，没选的给 false、位置照样留着。两种都另给 selected 铺底。状态、计数放 trailing，trailingWidth 固定宽、不挤文字；禁用行不可点。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, CheckMark, ListBox, ListRow, TEXT_SIZE } from 'nacre-ui'

const agents = () => [
  { id: 'a', name: '林嘉怡', busy: false },
  { id: 'b', name: '陈智源', busy: false },
  { id: 'c', name: 'Michael Wong', busy: false },
  { id: 'd', name: '周可欣', busy: true },
]

export function ListSelectable() {
  const AGENTS = agents()
  const picked = signal<string[]>(['a'])
  const lead = signal('b')
  const toggle = (id: string) => picked.update((list) => (list.includes(id) ? list.filter((v) => v !== id) : [...list, id]))
  const names = () => AGENTS.filter((agent) => picked().includes(agent.id)).map((agent) => agent.name)
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <ListBox variant="framed" class="w-70 max-w-full">
        {AGENTS.map((agent) => (
          <ListRow
            testID={`list-${agent.id}`}
            title={agent.name}
            leading={<View class="flex-row items-center gap-2"><CheckMark checked={picked().includes(agent.id)} /><Avatar name={agent.name} size={22} /></View>}
            selected={picked().includes(agent.id)}
            disabled={agent.busy}
            onPress={() => toggle(agent.id)}
            trailingWidth={44}
            trailing={agent.busy ? <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>已在</Text> : undefined}
          />
        ))}
      </ListBox>
      <ListBox variant="framed" class="w-70 max-w-full">
        {AGENTS.map((agent) => (
          <ListRow testID={`list-lead-${agent.id}`} title={agent.name} leading={<Avatar name={agent.name} size={22} />} selected={lead() === agent.id} checked={lead() === agent.id} onPress={() => lead.set(agent.id)} />
        ))}
      </ListBox>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`已选：${names().join('、') || '无'}`}</Text>
    </View>
  )
}
```

### 带行尾操作

ListActionRow：点行套用，行尾 IconButton 删除，两者互不触发；sm 28（默认）/ lg 36（旧名 md 仍可用）。删除一律用 trash，读屏名写上是哪一行（「删除 有效会话」）。

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, IconButton, joinText, ListActionRow, ListBox, TEXT_SIZE } from 'nacre-ui'

const remove = (name: string) => `删除 ${name}`

export function ListActionRows() {
  const all = [
    '有效会话',
    '本周差评',
    joinText(['港股开户', '未解决', '近 30 天', '二线']),
  ]
  const views = signal(all)
  const shared = '管理员共享的视图'
  const applied = signal('')
  // 删掉一行，键盘焦点交给顶上来的那一行的删除钮；删的是最后一行就交给上一行，全删完交给「恢复」
  const removers = new Map<string, ViewRef>()
  let restore: ViewRef | undefined
  const after = (index: number) => () => (views().length ? removers.get(views()[Math.min(index, views().length - 1)] ?? '') : restore)
  // 删掉的正好是已套用的视图：套用一并清掉，不留指向已删视图的状态
  const drop = (name: string) => {
    views.update((list) => list.filter((v) => v !== name))
    if (applied() === name) applied.set('')
  }
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <ListBox variant="framed" class="w-65 max-w-full">
        <Each of={views()} key={(name) => name}>
          {(name, index) => (
            <ListActionRow
              testID={`action-row-${name()}`}
              title={name()}
              selected={applied() === name()}
              onPress={() => applied.set(name())}
              action={<IconButton icon="trash" size="xs" label={remove(name())} testID={`action-row-delete-${name()}`} viewRef={(node) => removers.set(name(), node)} returnFocus={after(index())} onPress={() => drop(name())} />}
            />
          )}
        </Each>
        <ListActionRow title={shared} disabled onPress={() => {}} action={<IconButton icon="trash" size="xs" label={remove(shared)} disabled onPress={() => {}} />} />
      </ListBox>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`已套用：${applied() || '无'}`}</Text>
      <If when={views().length === 0}>
        <Button size="sm" testID="action-row-restore" viewRef={(node) => { restore = node }} returnFocus={() => removers.get(all[0] ?? '')} onPress={() => views.set(all)}>
          恢复
        </Button>
      </If>
    </View>
  )
}
```

### 两行与截断

有 subtitle 就是 52 的两行行；标题与副文案各自单行截断，标题悬停看全文。

手机：有 subtitle 就是两行行（手机至少 64）；标题与副文案各自单行截断。

```tsx
import { Avatar, joinText, ListBox, ListRow, TOUCH } from 'nacre-ui'

export function ListTwoLine() {
  return (
    <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-70 max-w-full'}>
      <ListRow title="林嘉怡" subtitle={joinText(['港股开户', '一线'])} leading={<Avatar name="林嘉怡" size={22} />} onPress={() => {}} />
      <ListRow
        title="Michael Wong（客服主管，负责港美股开户与资金问题的二线支持）"
        subtitle={joinText(['二线支持', '资金与出入金', '港股美股', '夜班'])}
        leading={<Avatar name="Michael Wong" size={22} />}
        onPress={() => {}}
      />
      <ListRow title="陈智源" leading={<Avatar name="陈智源" size={22} />} onPress={() => {}} />
    </ListBox>
  )
}
```

### 复合行

content 显示标题和摘要，leading 贴顶。自适应高度的行可把标签放在 footer，离正文 4，actions 和它的最后一行同在一条中线上。悬停或聚焦时正文保持原宽；操作浮在内容上时，ListPreview 的时间让开，不和按钮叠在一起。onContextMenu 接右键。

手机：content 放任意内容（标题 + 时间 + 两行摘要 + 标签），leading 贴顶；行尾操作在手机上常显，按下不触发行。

```tsx
import { Text, View, signal } from 'nsh'
import { IconBadge, IconButton, joinText, ListBox, ListPreview, ListRow, Tag, TEXT_SIZE, TOUCH } from 'nacre-ui'

const remove = (name: string) => `删除 ${name}`

const notices = () => [
  {
    id: 'n1',
    title: '港股开户流程更新',
    body: '自 12 月 1 日起，港股开户需要补充税务居民身份声明，请在会话中提醒客户上传。',
    at: '14:32',
    tag: '重要',
  },
  {
    id: 'n2',
    title: '今晚 22:00 系统维护',
    body: '维护期间会话会自动转入留言，预计 30 分钟。',
    at: '昨天',
  },
]

export function ListCompound() {
  const NOTICES = notices()
  const opened = signal('n1')
  const last = signal('')
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <ListBox variant="framed" class="w-85 max-w-full">
        {NOTICES.map((notice) => (
          <ListRow
            testID={`compound-${notice.id}`}
            accessibilityLabel={joinText([notice.title, notice.at, notice.tag, notice.body])}
            selected={opened() === notice.id}
            onPress={() => opened.set(notice.id)}
            onContextMenu={() => last.set(`右键：${notice.title}`)}
            leading={<IconBadge icon="bell" />}
            content={<ListPreview testID={`compound-body-${notice.id}`} title={notice.title} time={notice.at} excerpt={notice.body} />}
            footer={notice.tag ? <Tag variant="soft" tone="warning" label={notice.tag} /> : undefined}
            actions={<IconButton icon="trash" size="xs" label={remove(notice.title)} testID={`compound-delete-${notice.id}`} onPress={() => last.set(`删除：${notice.title}`)} />}
          />
        ))}
      </ListBox>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{last() || (TOUCH ? '点行尾按钮试试' : '悬停看操作，右键试试')}</Text>
    </View>
  )
}
```

### 预览行内容

ListPreview 放在 ListRow 的 content 里，按标题与时间、主题与状态、摘要、信息行排好，从上到下依次减重：标题 14 号 600，主题 13 号 500，摘要和信息行 12 号说明色。时间和标题同一条基线。字号、颜色、行高由组件定，页面只填字段。标记紧跟标题，时间悬停看完整时间；keyword 加亮标题、主题、摘要里的命中；信息行给文字或分段数组时画成圆点分隔的一行，也可放自己排的元素。每个单行至少 20 高、行间 4，配按内容撑高的列表。

```tsx
import { signal } from 'nsh'
import { joinText, ListBox, ListPreview, ListRow, Tag } from 'nacre-ui'

const tickets = () => [
  {
    id: 't1',
    customer: '林嘉怡',
    major: true,
    time: '15:41',
    full: '2026-12-17 15:41:08',
    subject: '出入金 / 出金异常 / 网银转账或电汇',
    status: { label: '处理中', tone: 'warning' as const },
    excerpt: '出金三天还没到账，银行说没有收到汇款，客户要求今天给出明确的到账时间，否则要投诉到监管。',
    details: ['T1224', '陈智源'],
  },
  {
    id: 't2',
    customer: '周可欣',
    major: false,
    time: '12:19',
    full: '2026-12-17 12:19:44',
    subject: '销户',
    status: { label: '未分配', tone: 'destructive' as const },
    excerpt: '出金后申请销户。',
    details: ['T1225'],
  },
]

export function ListPreviewInbox() {
  const TICKETS = tickets()
  const opened = signal('t1')
  const keyword = '出金'
  return (
    <ListBox variant="framed" class="w-90 max-w-full">
      {TICKETS.map((ticket) => (
        <ListRow
          testID={`preview-${ticket.id}`}
          accessibilityLabel={joinText([ticket.customer, ticket.major ? '重大' : '', ticket.time, ticket.subject, ticket.status.label, ticket.excerpt])}
          selected={opened() === ticket.id}
          onPress={() => opened.set(ticket.id)}
          content={
            <ListPreview
              testID={`preview-body-${ticket.id}`}
              title={ticket.customer}
              marks={ticket.major ? <Tag variant="level" size="md" tone="destructive" label="重大" /> : undefined}
              time={ticket.time}
              timeTooltip={ticket.full}
              subject={ticket.subject}
              status={<Tag variant="status" tone={ticket.status.tone} label={ticket.status.label} />}
              excerpt={ticket.excerpt}
              details={[ticket.details]}
              keyword={keyword}
            />
          }
        />
      ))}
    </ListBox>
  )
}
```

### 分组长列表

SectionList 给 items、renderRow 和 section：相邻两项的 section 不同就插一个 34 高的组头，滚过时吸在顶上、下沿投浅影，停在原位画分隔线，两者交叉淡化。layout="preview" 时行按内容撑高，行与行、组头与首行之间画分隔线，上下任一行悬停、选中或是键盘当前行时隐去（等高行用 dividers 打开），上一组末行到下一个组头文字 16、组头文字到本组首行 8；行首的头像（leading）左缘与组头文字对齐。行里给 footer 时，行尾操作排在最后一行右侧，不盖时间和正文。↑↓ 移动光标，⏎ 打开；opened 非空时 ↑↓ 直接换打开的那条，外面换了 opened 光标也跟过去。后台刷新以后，光标和焦点还在原来那条；记录没有 id 字段的给 rowKey，否则认不出。默认焦点在行上才接键（同页几个列表互不抢）；一页只有这一个主列表、右栏是它的详情时给 keyScope="page"。onLoadMore 与 hasMore 接滚到底自动追加；靠按钮翻页的列表把「加载更多」放进 footer，onMovePastEnd 接 ↓ 走过最后一条；上面有搜索框的，用 onMovePastStart 接 ↑ 走过第一条，把焦点还给它。行的 testID、tooltip 由 renderRow 给。

```tsx
import { View, signal } from 'nsh'
import { Avatar, joinText, ListPreview, LoadMore, openContextMenu, SectionList } from 'nacre-ui'
import type { SectionListHandle } from 'nacre-ui'

const sectionMessages = () => {
  const days = ['今天', '昨天', '12 月 18 日 周五', '12 月 17 日 周四']
  const names = ['林嘉怡', '陈智源', '周可欣']
  const subjects = ['出金三天还没到账', '想开通美股期权权限', '修改绑定手机号']
  return days.flatMap((day, d) =>
    Array.from({ length: 6 }, (_, i) => ({
      id: `m${d * 6 + i}`,
      day,
      name: names[(d + i) % 3],
      time: `${String(17 - i).padStart(2, '0')}:${String((i * 13) % 60).padStart(2, '0')}`,
      subject: subjects[i % 3],
    })),
  )
}

export function ListSections() {
  const ALL = sectionMessages()
  // 先给前三天，第四天留给「加载更多」：footer 里的按钮，或 ↓ 走过最后一条时取。
  // 全部取完按钮就收走了，键盘焦点交给新取来的第一条
  const FIRST = 18
  const shown = signal(FIRST)
  let list: SectionListHandle | undefined
  const MESSAGES = () => ALL.slice(0, shown())
  const opened = signal<number | null>(0)
  const more = () => {
    if (shown() >= ALL.length) return false
    shown.set(ALL.length)
    return true
  }
  return (
    <View class="w-90 max-w-full h-100 rounded-xl border border-border overflow-hidden">
      <SectionList
        testID="sections"
        handle={(handle) => { list = handle }}
        items={MESSAGES()}
        section={(m) => m.day}
        layout="preview"
        opened={opened()}
        onOpen={(_, index) => opened.set(index)}
        onMovePastEnd={() => {
          const next = shown()
          if (more()) opened.set(next)
        }}
        onContextMenu={(m, _, at) => void openContextMenu([{ label: '标为未读', icon: 'mail', onSelect: () => {} }], at)}
        renderRow={(m) => ({
          testID: `sections-${m.id}`,
          tooltip: m.time,
          accessibilityLabel: joinText([m.name, m.time, m.subject]),
          leading: <Avatar testID={`sections-avatar-${m.id}`} name={m.name} size={32} />,
          content: <ListPreview testID={`sections-body-${m.id}`} title={m.name} time={m.time} excerpt={m.subject} excerptLines={1} />,
        })}
        footer={
          <If when={shown() < ALL.length}>
            <View class="py-2 items-center">
              <LoadMore testID="sections-more" label="加载更多" returnFocus={() => ({ focus: () => list?.focus(FIRST) })} onLoad={() => more()} />
            </View>
          </If>
        }
      />
    </View>
  )
}
```

### 在分组列表里勾选

给了 checked 就是勾选模式：选中看 checked，不再看 opened，右键菜单也不出。onOpen 里切换勾选，框用 CheckMark 画在 leading。

```tsx
import { View, signal } from 'nsh'
import { CheckMark, joinText, ListPreview, SectionList } from 'nacre-ui'

const sectionMessages = () => {
  const days = ['今天', '昨天', '12 月 18 日 周五', '12 月 17 日 周四']
  const names = ['林嘉怡', '陈智源', '周可欣']
  const subjects = ['出金三天还没到账', '想开通美股期权权限', '修改绑定手机号']
  return days.flatMap((day, d) =>
    Array.from({ length: 6 }, (_, i) => ({
      id: `m${d * 6 + i}`,
      day,
      name: names[(d + i) % 3],
      time: `${String(17 - i).padStart(2, '0')}:${String((i * 13) % 60).padStart(2, '0')}`,
      subject: subjects[i % 3],
    })),
  )
}

export function ListSectionsChecked() {
  const rows = sectionMessages().slice(0, 12)
  const picked = signal<string[]>(['m0', 'm7'])
  const toggle = (id: string) => picked.set(picked().includes(id) ? picked().filter((value) => value !== id) : [...picked(), id])
  return (
    <View class="w-90 max-w-full h-80 rounded-xl border border-border overflow-hidden">
      <SectionList
        testID="sections-checked"
        items={rows}
        rowKey={(m) => m.id}
        section={(m) => m.day}
        layout="preview"
        checked={(m) => picked().includes(m.id)}
        onOpen={(m) => toggle(m.id)}
        renderRow={(m) => ({
          testID: `sections-checked-${m.id}`,
          accessibilityLabel: joinText([m.name, m.time, m.subject]),
          leading: <View class="h-5 justify-center"><CheckMark checked={picked().includes(m.id)} /></View>,
          content: <ListPreview title={m.name} time={m.time} excerpt={m.subject} excerptLines={1} />,
        })}
      />
    </View>
  )
}
```

### 选中与当前项

selected 是持久选中（selection 底，读「已选中」）；current 是临时高亮（读「当前项」）：默认 highlight 淡底，只做业务定位；建议列表里键盘移到的项是唯一的当前项指示，加 currentTone="strong"（menu-current 淡品牌底，与菜单当前行一致，不加内环）。这样的行没有悬停底，在 onPointerMove 里把 current 挪到指针指着的那行，同一时刻只亮一行；别用 onHoverChange，方向键把列表滚起来以后，停着不动的指针也会报悬停，当前项就被抢走了。size="md" 是 32 的紧凑行（默认 lg，按控件档位命名；旧名 sm 仍可用）。

手机：selected 是持久选中（selection 底，读「已选中」）；current 是临时高亮（highlight 淡底），只做业务定位。

```tsx
import { View, signal } from 'nsh'
import { ListBox, ListRow } from 'nacre-ui'

export function ListSelectedCurrent() {
  const items = ['您好，请问有什么可以帮您？', '请稍等，我帮您查询一下。', '感谢您的耐心等待。']
  const current = signal(1)
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <ListBox variant="framed" class="w-75 max-w-full">
        <ListRow testID="sc-selected" title="香港团队（已选中）" selected checked onPress={() => {}} />
      </ListBox>
      <ListBox variant="framed" class="w-75 max-w-full">
        {items.map((text, index) => (
          // 指针和方向键移的是同一行：指针停到哪行，当前项就跟到哪行
          <ListRow testID={`sc-current-${index}`} size="md" title={text} current={current() === index} currentTone="strong" onPointerMove={() => current.set(index)} onPress={() => current.set(index)} />
        ))}
      </ListBox>
    </View>
  )
}
```

### 管理列表

排序、改名、删除放 actions，revealActions="always" 一直显示；没有 onPress 的行不是按钮，也没有悬停底，只有操作可点。

```tsx
import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, IconButton, ListBox, ListRow, TOUCH } from 'nacre-ui'

const remove = (name: string) => `删除 ${name}`

export function ListManage() {
  const all = ['开户', '出入金', '交易']
  const names = signal(all)
  // 删掉一行，键盘焦点交给顶上来的那一行的删除钮；删的是最后一行就交给上一行，全删完交给「恢复」
  const removers = new Map<string, ViewRef>()
  let restore: ViewRef | undefined
  const after = (index: number) => () => (names().length ? removers.get(names()[Math.min(index, names().length - 1)] ?? '') : restore)
  const move = (index: number, offset: -1 | 1) =>
    names.update((list) => {
      const next = [...list]
      const [item] = next.splice(index, 1)
      next.splice(index + offset, 0, item as string)
      return next
    })
  return (
    <If
      when={names().length > 0}
      else={
        <Button size="sm" testID="manage-restore" viewRef={(node) => { restore = node }} returnFocus={() => removers.get(all[0] ?? '')} onPress={() => names.set(all)}>
          恢复
        </Button>
      }
    >
      <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-75 max-w-full'}>
        <Each of={names()} key={(name) => name}>
          {(name, index) => (
            <ListRow
              testID={`manage-${index()}`}
              size="md"
              title={name()}
              revealActions="always"
              actions={
                <>
                  <IconButton icon="chevron-up" size="xs" label={`上移 ${name()}`} testID={`manage-up-${index()}`} disabled={index() === 0} onPress={() => move(index(), -1)} />
                  <IconButton icon="chevron-down" size="xs" label={`下移 ${name()}`} disabled={index() === names().length - 1} onPress={() => move(index(), 1)} />
                  <IconButton icon="trash" size="xs" label={remove(name())} testID={`manage-delete-${index()}`} viewRef={(node) => removers.set(name(), node)} returnFocus={after(index())} onPress={() => names.update((list) => list.filter((v) => v !== name()))} />
                </>
              }
            />
          )}
        </Each>
      </ListBox>
    </If>
  )
}
```

### 拖动排序

createRowReorder 给 ids、label、onMove，松手后行滑到位再报 from 和 to，换位和保存由调用方做，换位要在 onMove 里当场生效。拖动时整行浮起来跟着指针，别的行实时让出落点：往下拖，浮起行的底边越过一行的中线它就让开，往上拖看顶边，松手落在同一处；从按下到松手，行有增减、换了顺序、换成另一条、不能排了、窗口失焦或按 Esc 都取消，只改行里的字不算；在列表外松手也不换位，按松手时列表的位置判，只差一点也算在外面。ReorderHandle 放 ListRow 的 handle，在行的最左边，一直显示，内容排在它右边；行的左边有别的抓取区时，用 createRowReorder 的 handle 往右让。能按住的范围是 24 × 24。enabled 为假时抓手整体变淡、拖不动、鼠标是箭头，提示写 reason。SectionList 直接给 reorder，换位时行不重建，序号这类随位置变的内容要按项查当前位置，不能用 renderRow 的 index；其他列表用 ReorderArea 包住滚动容器，每行包一个 ReorderRow；把 scrollRef、onScroll、scrollValue 接上才会在边缘自动滚动。抓手只有鼠标能用，一定要另给键盘和读屏能用的「上移」「下移」，和拖动落到同一个 onMove，如本例行尾的两个按钮。

手机：手机上不出抓手，用「上移」「下移」这类命令排序。

```tsx
import { View, signal } from 'nsh'
import { createRowReorder, IconButton, ListBox, ListRow, ReorderArea, ReorderHandle, ReorderRow, TOUCH } from 'nacre-ui'

export function ListReorder() {
  const queues = signal([
    { id: 'vip', name: '高净值专线' },
    { id: 'hk', name: '港股开户' },
    { id: 'option', name: '期权咨询' },
    { id: 'all', name: '全局队列' },
  ])
  const move = (from: number, to: number) =>
    queues.update((list) => {
      const next = [...list]
      next.splice(to, 0, ...next.splice(from, 1))
      return next
    })
  const reorder = createRowReorder({
    ids: () => queues().map((queue) => queue.id),
    enabled: () => true,
    label: () => '拖动调整顺序',
    preview: (index) => queues()[index]?.name ?? '',
    onMove: move,
  })
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-70 max-w-full rounded-xl border border-border'}`}>
      <ReorderArea testID="list-reorder" reorder={reorder}>
        <ListBox>
          <Each of={queues()} key={(queue) => queue.id}>
            {(queue, index) => (
              <ReorderRow reorder={reorder} index={index()}>
                <ListRow
                  title={queue().name}
                  handle={<ReorderHandle reorder={reorder} index={index()} testID={`list-reorder-handle-${index()}`} class="top-1.5" />}
                  // 抓手只有鼠标能用；键盘、读屏和手机用这两个按钮，落到同一个 move
                  revealActions="always"
                  actions={
                    // 手机上两个按钮各往外扩到 44，隔 20 才不叠（紧凑密度的按钮 24，各扩 10）
                    <View class={`flex-row items-center ${TOUCH ? 'gap-5' : 'gap-1'}`}>
                      <IconButton icon="chevron-up" size="xs" label={`上移 ${queue().name}`} testID={`list-reorder-up-${queue().id}`} disabled={index() === 0} onPress={() => move(index(), index() - 1)} />
                      <IconButton icon="chevron-down" size="xs" label={`下移 ${queue().name}`} testID={`list-reorder-down-${queue().id}`} disabled={index() === queues().length - 1} onPress={() => move(index(), index() + 1)} />
                    </View>
                  }
                />
              </ReorderRow>
            )}
          </Each>
        </ListBox>
      </ReorderArea>
    </View>
  )
}
```

### 禁用的复合行

disabled 时整行 40% 透明，不可点，不进 Tab 序列。

手机：disabled 时行内容降到 40%，不可点。

```tsx
import { Text } from 'nsh'
import { ListBox, ListRow, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function ListDisabledCompound() {
  return (
    <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-75 max-w-full'}>
      <ListRow
        testID="compound-disabled"
        accessibilityLabel="已归档的公告"
        disabled
        onPress={() => {}}
        content={<Text class={`${TEXT_SIZE.body} text-foreground`}>已归档的公告</Text>}
      />
    </ListBox>
  )
}
```

### 贴边行

需要铺到容器边缘时用 variant="flush"（旧写法 flush 仍可用）。行保留左右各 16 的内边距。调用方按需画分隔线。要在悬停行和选中行之间留白时，使用默认的内缩圆角行。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, joinText, ListRow, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function ListFlush() {
  const rows = [
    { id: 'p1', name: '林嘉怡', preview: '好的，我把资料补上', at: '14:32' },
    { id: 'p2', name: 'Michael Wong', preview: '请问港股开户需要多久？', at: '昨天' },
    { id: 'p3', name: '周可欣', preview: '收到，谢谢', at: '周一' },
  ]
  const opened = signal('p1')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-xl border border-border overflow-hidden'}`}>
      {rows.map((row, i) => (
        <View>
          <ListRow
            variant="flush"
            testID={`flush-${row.id}`}
            accessibilityLabel={joinText([row.name, row.at, row.preview])}
            height={64}
            selected={opened() === row.id}
            onPress={() => opened.set(row.id)}
            leading={<Avatar name={row.name} size={40} />}
            content={
              <View class="gap-0.5">
                <View class="h-5 flex-row items-center gap-1.5">
                  <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} font-semibold text-foreground`}>{row.name}</Text>
                  <Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{row.at}</Text>
                </View>
                <Text class={`truncate ${TEXT_SIZE.small} text-muted-foreground`}>{row.preview}</Text>
              </View>
            }
          />
          {i < rows.length - 1 ? <View class="h-px bg-border" /> : null}
        </View>
      ))}
    </View>
  )
}
```

### 固定行高

虚拟列表要行等高时给 height：不再按内容撑高，头像与内容垂直居中；onHoverChange 报悬停进出，content 里只在悬停时显现的次要提示用它。

手机：虚拟列表要行等高时给 height：不再按内容撑高，头像与内容垂直居中。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, joinText, ListBox, ListRow, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function ListFixedHeight() {
  const rows = [
    { id: 'f1', name: '林嘉怡', preview: '好的，我把资料补上', at: '14:32' },
    { id: 'f2', name: 'Michael Wong', preview: '请问港股开户需要多久？', at: '昨天' },
  ]
  const opened = signal('f1')
  const hovered = signal('')
  return (
    <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-75 max-w-full'}>
      {rows.map((row) => (
        <ListRow
          testID={`fixed-${row.id}`}
          accessibilityLabel={joinText([row.name, row.at, row.preview])}
          height={64}
          selected={opened() === row.id}
          onPress={() => opened.set(row.id)}
          onHoverChange={(on) => hovered.set(on ? row.id : hovered() === row.id ? '' : hovered())}
          leading={<Avatar name={row.name} size={40} />}
          content={
            <View class="gap-0.5">
              <View class="h-5 flex-row items-center gap-1.5">
                <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{row.name}</Text>
                <Text testID={`fixed-hint-${row.id}`} class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground`} classList={{ 'opacity-0': hovered() !== row.id }}>
                  悬停
                </Text>
                <Text class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{row.at}</Text>
              </View>
              <Text class={`truncate ${TEXT_SIZE.small} text-muted-foreground`}>{row.preview}</Text>
            </View>
          }
        />
      ))}
    </ListBox>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 在可点的行（以及行尾操作）之间移动。SectionList 整个只停一次：停在光标那一行，再按到它的行尾操作，然后走出列表 |
| Space / Return | 按下当前行 |
| Shift+F10 | 在聚焦的行上打开右键菜单（onContextMenu） |
| ↑ / ↓ | SectionList：移动光标（默认焦点在行上时；keyScope="page" 时整页）；有打开的行时直接换打开的那条 |
| Home / End | SectionList：光标到第一行 / 最后一行；有打开的行时直接打开那一行 |
| Return | SectionList：打开光标所在的行 |

## 无障碍

- 给了 onPress 的 ListRow 是 button，selected 读作已选中；没有 onPress 的行只是文字。
- ListRow 不给 accessibilityLabel 时读行内文字；ListActionRow 默认读标题。
- 行尾操作是独立的按钮，读屏名写上动作和是哪一行（「删除 有效会话」）：每行都叫「删除」，听不出删的是哪一个。
- 禁用行不进 Tab 序列，40% 透明。
- 排序抓手读 label 加行名，不能排时读原因加行名；它不进 Tab 序列，排序要另有键盘能用的命令。
- selected 读作「已选中」，current 读作「当前项」（aria-current），两者外观也不同：selection 底 / highlight 底（currentTone="strong" 时 menu-current 淡品牌底，不被 selected 盖住）。
- 行内操作各自有名称，Tab 在行之后依次进入。自定义复合行的读屏名包含标题、时间及可见摘要，保持与行内独立操作分开。
- SectionList 的组头是三级标题（header），读屏可按标题跳组；打开的行读作已选中，键盘光标所在的行读作当前项。
- 删掉一行，键盘焦点交给顶上来的那一行的删除钮，删的是最后一行就交给上一行；「加载更多」取完收走时，交给新取来的第一条。都用按钮的 returnFocus 写。

## 该用 / 不该用

**该用**

- 普通内缩行放在 ListBox 里，虚拟列表由单元格留出行外间距
- 按天分组、可能很长的记录列表用 SectionList，不在页面里自己拼组头、吸顶和键盘
- 记录列表的复合行用 ListPreview 排内容，不在页面里手写标题行和时间
- 长标题截断并悬停看全文
- 行尾状态用固定的 trailingWidth
- 行内的编辑、删除放 actions，不塞进 content

**不该用**

- 行内放多个主按钮
- 悬停改高度
- 在行上自己写 p-1 / mx-1 内缩
- 在 content 里放按钮（按钮套按钮）
- 给行传底色类：状态外观由 selected / current / disabled 决定

## API

### ListRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `string` | — | 标题模式：单行标题（与 content 二选一） |
| `subtitle` | `string` | — | 第二行（分组、说明）。默认双行桌面 52、手机至少 64，单行桌面 36、手机至少 48 |
| `content` | `JSX.Element` | — | 复合模式：任意内容（多行标题 + 摘要 + 标签），替代 title / subtitle；字色字号由内容自己定，底色、焦点环、按下态仍由行管。 直接写在属性里（`content={<ListPreview … />}`）：内容在行里建，读得到行的选中态（Highlight 的命中段在选中底上换色）； 先存进变量再传进来的元素已经建好，读不到 |
| `footer` | `JSX.Element` | — | 自适应高度的复合行底部信息，例如标签、快捷键，离上面的内容 4。行尾操作与它的最后一行并排，悬停和聚焦都不会改变上方正文的可用宽度 |
| `leading` | `JSX.Element` | — | 头像、状态点、图标。标题模式按整行垂直居中；复合模式（content）贴顶，和首行对齐 |
| `trailing` | `JSX.Element` | — | 计数、状态：固定宽的 lane，不随内容挤动文字；在主点击区之内。只能选一个的勾用 `checked` |
| `trailingWidth` | `number` | `16` | trailing 那条 lane 的宽 |
| `checked` | `boolean` | — | 只能选一个的列表：选中的那行给 true，行尾打勾（14，占 16 宽的一列，在 trailing 右边）；其余行给 false，这一列照样留着，换选时文字不挪。 要铺底再给 `selected`。能选几个的不用它，把 `CheckMark` 放进 leading |
| `actions` | `JSX.Element` | — | 独立操作（编辑、删除、排序）：一般是 `IconButton`，读屏名带上是哪一行（「删除 有效会话」）。渲染在主点击区之外、同一行的右端，按下不触发行的 onPress， 各自是 Tab 停靠点；默认悬停或行内有焦点时才显现（revealActions）。悬停才显现时浮在内容上、垫与行同色的底（底色取容器的 SurfaceToneContext），内容不让位、不重排； 常显（always、手机）时主点击区给它让出宽度，文字不钻到按钮底下。行禁用时它们不跟着变淡，要一起停用就各自给 `disabled` |
| `handle` | `JSX.Element` | — | 行首的排序抓手，放 `ReorderHandle`，外面包 `ReorderRow`：和 actions 一样在主点击区之外，按它不触发行；内容排在它右边 |
| `revealActions` | `'hover' \| 'always'` | `'hover'` | 桌面端操作何时显现：hover 是悬停或行内有焦点时，always 一直在；手机一直在 |
| `size` | `'lg' \| 'md' \| 'sm'` | `'lg'` | 按控件档位命名（component-standard §2）：lg 默认，标题模式桌面单行 36（随内容撑高，双行 52），手机至少 48 / 64； md 紧凑行定高，桌面 32、手机 44。 `'sm'` 是 md 的旧名（已弃用，改用 md），仍可用、效果相同；旧的 `'md'`（36）已改名 lg |
| `height` | `number` | — | 固定行高（用于虚拟列表的等高行）：不再按内容撑高、不加上下内边距，内容与 leading 垂直居中；显式给了就以它为准，任何 size 都一样 |
| `selected` | `boolean` | — | 持久选中（多选、当前打开的项）：铺一层淡底，颜色由 `selectedTone` 定，读屏念「已选中」 |
| `selectedTone` | `'neutral' \| 'accent'` | `'neutral'` | 选中底的颜色。neutral 灰的淡底；accent 主色的淡底，只给主栏里「现在打开的是哪一条」用（会话列表、邮件列表），一屏只有一处， 菜单、多选、表格的行不用 |
| `variant` | `'inset' \| 'flush'` | `'inset'` | inset 是圆角行，放在 ListBox 里；flush 整行贴边：无圆角，左右内边 16，行间分隔由调用方画， 不加左缘竖条（ADR 0035） |
| `flush` | `boolean` | — | 已弃用，改用 `variant="flush"`（component-standard §1：显示形态不用布尔值）；两个都给时以 variant 为准 |
| `current` | `boolean` | — | 临时高亮（业务定位、键盘在建议列表里移到的当前项）：读屏念「当前项」；样子看 currentTone |
| `currentTone` | `'subtle' \| 'strong'` | `'subtle'` | current 的样子。subtle：highlight 淡底，只做业务定位，和 selected 同时给时按 selected 画。 strong：menu-current 淡品牌底（不加内环，同菜单当前行），行是建议列表里唯一的键盘当前项指示时用（行不拿焦点、没有焦点环可依靠）； 不被 selected 盖住，标题与副文案换 menu-current-foreground，复合模式（content）里的文字与图标由调用方按 current 换成 menu-current-foreground。 同一时刻只亮一行：这样的行没有悬停底，在 onPointerMove 里把 current 挪到指针指着的那行 |
| `disabled` | `boolean` | — | 不能点：内容降到 40%，不进 Tab 序列；行尾的操作按它们自己的 disabled |
| `focusable` | `boolean` | — | 没有 onPress 也要进 Tab 序列时给 true；给了 onPress 默认就是停靠点 |
| `role` | `'button' \| 'link'` | `'button'` | 有 onPress 时的读屏角色：button，或 link（打开外部页面） |
| `onPress` | `() => void` | — | 点整行、在行上按空格或回车。不给就只是一行文字，没有悬停底 |
| `selectOnPress` | `boolean` | — | 已弃用，传不传都一样：按下底和选中底现在是同一层、同一个颜色，松手变成选中时不会闪（component-standard §3B） 已弃用，不用传 |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — | 右键 / Shift+F10：在 e.pagePosition 弹菜单；落在 actions 上的右键不会到这里 |
| `onHoverChange` | `(hovered: boolean) => void` | — | 悬停进出整行（含 actions）：content 里只在悬停时显现的次要控件用它；行尾独立操作直接放 actions |
| `onPointerMove` | `() => void` | — | 指针在行上真的移动时调用。滚动、换数据会把行挪到不动的指针下面，那时只报 onHoverChange，不报它： 让当前项跟着指针走的建议列表用它，方向键把列表滚起来以后，当前项不会被停着的指针抢走 |
| `onFocus` | `() => void` | — | 主点击区拿到键盘焦点 |
| `onBlur` | `() => void` | — | 主点击区失去键盘焦点 |
| `viewRef` | `(node: ViewRef) => void` | — | 主点击区的 ref（滚到可见、程序聚焦） |
| `tooltip` | `string` | — | 悬停提示（复合模式用；标题模式自动给标题提示） |
| `accessibilityLabel` | `string` | — | 读屏名；不给时读屏念行内文字 |
| `testID` | `string` | — | 给主点击区（按下、读屏、焦点都在它上面）；行尾的 trailing 是 `${testID}-trailing`，勾是 `${testID}-check` |
| `class` | `string` | — | 整行外层的布局类（外边距、flex），不改颜色 |

\* 必填

### ListBox

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `'plain' \| 'framed'` | `'plain'` | plain 不画框，放在侧栏、浮层、滚动区里；framed 画 1pt 的边，圆角和卡片一样，行和框的圆角同心 |
| `class` | `string` | — | 外层的布局类（宽、外边距） |
| `testID` | `string` | — | 外层的测试标识 |
| `children` | `JSX.Element` | — | 一组 ListRow 或 ListActionRow |

\* 必填

### ListPreview

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` * | `string` | — | 首行标题（客户、发件人、工单标题）：大一号正文 600，单行截断，截断时悬停看全文 |
| `marks` | `JSX.Element` | — | 标题后的标记（重大、无效、未读）：一般是 `Tag`，紧跟标题、不被挤掉 |
| `time` | `string` | — | 首行行尾的时间，调用方按分组格式化好（已按天分组时只写时分）。行尾操作浮出来时它淡掉，不和按钮叠在一起 |
| `timeTooltip` | `string` | — | 时间的悬停提示：完整日期时间 |
| `subject` | `string` | — | 第二行主题（分类、邮件主题）：正文字号 500、前景色，单行截断，截断时悬停看全文 |
| `status` | `JSX.Element` | — | 主题行行尾的状态：一般是 `Tag variant="dot"`；没有 subject 时自成一行，靠右 |
| `excerpt` | `string` | — | 摘要（诉求、留言正文）：小号宽松行高、说明色，最多 excerptLines 行，截断时悬停看全文 |
| `excerptLines` | `1 \| 2` | `2` | 摘要最多几行 |
| `details` | `readonly ListPreviewDetail[]` | — | 末尾的信息行，一项一行：文字或分段数组画成圆点分隔的一行小字（说明色、等宽数字，悬停看全文）；元素原样放进一行 |
| `keyword` | `string` | — | 搜索关键词：标题、主题、摘要里命中的部分加亮 |
| `testID` | `string` | — | 子部件：`-title` `-time` `-subject` `-excerpt` `-detail-<i>`（从 0 起；文字信息行的文字是 `-detail-<i>-text`，圆点同 SeparatedText） |
| `class` | `string` | — | 根节点的布局逃生口（宽、外边距、flex），不改颜色 |

\* 必填

### SectionList

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly T[]` | — | 全部数据，按显示顺序。追加下一批时保留原来的对象，已经画出来的行不重画 |
| `rowKey` | `(item: T) => string \| number` | — | 一条记录的标识：换了数据以后，当前行凭它找到原来那条，焦点也留在那一行。 不给时用记录的 id 字段；没有 id 字段的要给，否则后台一刷新就没有当前行了 |
| `renderRow` * | `(item: T, index: number) => SectionListRow` | — | 一项画成一行；滚到附近才调用 |
| `section` | `(item: T) => string \| undefined` | — | 相邻两项值不同就插一个吸顶组头（按天分组：今天 / 昨天 / 12 月 14 日 周日）；不给就不分组 |
| `layout` | `'fixed' \| 'preview'` | `'fixed'` | `fixed` 是等高行，左右内缩 8；`preview` 是按内容撑高的预览行（ListPreview），左右内缩 12、画行间分隔线 |
| `dividers` | `boolean` | — | 行间分隔线（组头与首行之间也有一条）；上下任一行悬停、选中或是键盘当前行时隐去。preview 默认画，fixed 默认不画 |
| `rowHeight` | `number` | `72` | 行本体高；上下各留 2 的行间隔。preview 布局只用它估算滚动位置 |
| `active` | `Signal<number \| null>` | — | 键盘光标（↑↓ 移动的那一行），可与表格视图共用一份；opened 变了光标也跟过去。`keyScope` 是 focus 时，焦点离开列表就不画它的淡底，位置还记着 |
| `opened` | `number \| null` | — | 正打开（右栏正显示）的那一行：selected 底；非空时 ↑↓ 换行也换打开的那条 |
| `checked` | `(item: T, index: number) => boolean` | — | 勾选模式：给了就用它决定 selected，不再看 opened，右键菜单也不出 |
| `onOpen` | `(item: T, index: number, enter: boolean) => void` | — | 单击、⏎（enter 为 true），以及 opened 非空时 ↑↓ 换行 |
| `onContextMenu` | `(item: T, index: number, at: { x: number; y: number }) => void` | — | 右键或 Shift+F10，`at` 是弹菜单的位置（窗口坐标）；勾选模式下不出 |
| `onLoadMore` | `() => void` | — | 滚到底附近，或键盘光标、打开的行走到离末尾 20 行以内时（hasMore 为 true）调用 |
| `hasMore` | `boolean` | — | 后面还有没有；没有就不再调 `onLoadMore` |
| `onMovePastStart` | `() => void` | — | ↑ 已在第一行还往上按：上面有搜索框的，在这里把焦点交还给它 |
| `onMovePastEnd` | `() => void` | — | ↓ 已在最后一行还往下按：不自动追加、靠「加载更多」翻页的列表在这里取下一页，回来后把 opened 换到新页第一条 |
| `footer` | `JSX.Element` | — | 列表末尾跟着滚动的内容：「加载更多」、加载下一页的骨架、失败重试 |
| `hidden` | `boolean` | — | 列表收起看不见：不跟着 opened 滚动；展开时滚到打开的那条 |
| `keyboard` | `boolean` | `true` | false 时不接 ↑↓ ⏎ Home End（例如被抽屉盖住）；弹出菜单、窗口不在前台时也不接 |
| `keyScope` | `'focus' \| 'page'` | `'focus'` | ↑↓ ⏎ Home End 在哪儿生效。`focus`：焦点在列表的行上才接，同页放几个列表互不抢键； `page`：整页只要不在编辑文字就接，给一页只有这一个主列表、右栏是它的详情的场景（记录页、邮件） |
| `selectOnPress` | `boolean` | — | 已弃用，传不传都一样：按下底和选中底是同一个颜色，换行时不会闪（同 `ListRow`） 已弃用，不用传 |
| `handle` | `(handle: SectionListHandle) => void` | — | 拿到几个动作：滚到某一行、把焦点给某一行、回到顶部 |
| `reorder` | `RowReorder` | — | 行首出抓手，拖动换位置（createRowReorder）。换位时行不重建：renderRow 收到的 index 是建行时的，会变的内容（序号）自己按项查当前位置。只用于 preview 布局、不分组的列表；抓手是 `${testID}-handle-${index}` |
| `testID` | `string` | — | 行 `${testID}-row-${index}`、组头 `${testID}-section-${label}`、正吸顶的组头 `${testID}-pinned-section`、行上方的分隔线 `${testID}-divider-${index}`、滚动区 `${testID}-scroll` |
| `class` | `string` | — | 滚动区的布局类 |

\* 必填

### ListActionRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` * | `string` | — | 标题，单行；放不下时截断，悬停看全文 |
| `onPress` * | `() => void` | — | 点整行、在行上按空格或回车（行尾操作除外） |
| `action` * | `JSX.Element` | — | 行尾的独立操作（删除、移除）：一般是 `IconButton size="xs"`，读屏名带上是哪一行（「删除 有效会话」）；和行本体并排，不套在行按钮里 |
| `size` | `'sm' \| 'lg' \| 'md'` | `'sm'` | 按控件档位命名（component-standard §2）：sm 28、12pt（浮层里的紧凑列表，默认）；lg 36、13pt（同 ListRow 单行）。 `'md'` 是 lg 的旧名（已弃用，改用 lg），仍可用、效果相同 |
| `selected` | `boolean` | — | 现在用着的这一项：铺 selected-tint 底，读屏念「已选中」 |
| `disabled` | `boolean` | — | 不能点：标题降到 40%，不进 Tab 序列；行尾操作按它自己的 disabled |
| `accessibilityLabel` | `string` | — | 读屏名；不给时读标题 |
| `testID` | `string` | — | 给行本体（按下、读屏、焦点都在它上面） |
| `class` | `string` | — | 整行外层的布局类，不改颜色 |

\* 必填

### ChoiceList

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` * | `readonly ChoiceListOption[]` | — | 候选，按给的顺序排 |
| `value` * | `readonly string[]` | — | 已选的值，由调用方保管；单选也用数组，最多一个 |
| `onChange` * | `(value: string[]) => void` | — | 点一项、移除一个标签时调用，拿到新的整组值 |
| `mode` | `'single' \| 'multiple' \| 'tags'` | `'single'` | single：点一行就换成它。multiple：逐行增减，左边有勾选框。tags：每行一个勾选框，已选的在下面排成能移除的标签 |
| `fallbackNames` | `Readonly<Record<string, string>>` | — | 已选、但不在 options 里的值叫什么（离职的坐席），键是 value；都没有时显示 value |
| `placeholder` * | `string` | — | 搜索框里的灰字，写搜什么（「搜索坐席」） |
| `accessibilityLabel` | `string` | — | 搜索框的读屏名。不给时读外面 `Field` 的标签，都没有就是「搜索」（placeholder 不算名字） |
| `emptyText` * | `string` | — | 一项都没有、搜不到时显示的一句话 |
| `loading` | `boolean` | — | 候选还没取回来：画几行灰条，读屏报忙；已经有候选时照常显示 |
| `loadingText` | `string` | — | 旧名，改用 `loading`；给了非空的字就当成正在加载，只念给读屏听。两个都给时以 loading 为准。 |
| `disabledText` | `string` | — | 不能选的行在行尾写的原因（「已在列表」），两三个字；tags 模式不显示 |
| `heading` | `string` | — | 搜索框和列表之间的一行小字（「全部坐席」） |
| `invalid` | `boolean` | — | 没选对：外框换红色。怎么改写在外面 `Field` 的 error 里；不传时跟着那个字段，有 error 就红 |
| `height` | `number` | `220` | 列表的高（pt），不算搜索框和标签 |
| `limit` | `number` | — | 最多列几项，多的靠搜索找；不给就全列 |
| `class` | `string` | — | 布局类（宽、外边距、flex） |
| `testID` | `string` | — | 测试用的标识，挂在最外层；带描边的那层是 `${testID}-frame`，搜索框是 `${testID}-search`，行是 `${testID}-item-值`，tags 模式是 `${testID}-option-值`、`${testID}-tag-值`，灰条是 `${testID}-loading` |

\* 必填

### TouchAction

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `accessibilityLabel` | `string` | — | 读屏名，必须给；图形里已经有文字时写同一句 |
| `label` | `string` | — | 已弃用，用 `accessibilityLabel`：这个名字看不见，只给读屏 |
| `onPress` * | `() => void` | — | 点按时调用 |
| `testID` | `string` | — | 点击区根节点的 testID |
| `disabled` | `boolean` | — | 不可点：图形变淡到 40%，读屏报禁用 |
| `expanded` | `boolean` | — | 它打开的面板开着没有，报给读屏；不控制展开的不给 |
| `class` | `string` | — | 外层（48 点击区）在父级里的布局，如撑满所在行（`flex-1 min-w-0`）；不改底色与按下态 |
| `contentClass` | `string` | `'px-1 items-center justify-center'` | 内层（按下底包住的图形）的排法，给了就替换默认的 `px-1 items-center justify-center`：头像加两行字的标题区写 `self-stretch flex-row items-center gap-2 px-1` |
| `children` * | `JSX.Element` | — | 图标、文字或头像 |

\* 必填

### TouchGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `PartedText` | — | 组标题；几段时传数组（「小记」「3 条」），段间画分隔圆点 |
| `hint` | `string` | — | 组下面的说明，一两句 |
| `variant` | `'inset' \| 'plain'` | `'inset'；在 TouchSheet 里是 'plain'，直接铺在面板材质上` | inset 是左右内缩的圆角块（iOS inset grouped）；plain 通栏，不内缩、不要圆角 |
| `plain` | `boolean` | — | 已弃用，改用 `variant="plain"`（component-standard §1：显示形态不用布尔值）；两个都给时以 variant 为准 |
| `children` | `JSX.Element` | — | 一组 TouchRow |
| `testID` | `string` | — | 根节点的测试标识；圆角块是 `${testID}-body` |
| `class` | `string` | — | 根节点的布局类（外边距、宽），不改颜色 |

\* 必填

### TouchRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` | `string` | — | 给整行（按下、读屏、焦点都在它上面）；能选几个的行，左边的方框是 `${testID}-box` |
| `class` | `string` | — | 根节点的布局类，不改颜色。行自己画分隔线时，根节点是包着行的那一层 |
| `label` | `string` | — | 标题；给了 content 时可省 |
| `description` | `string` | — | 标题下面的说明或所属路径。长文字换行，整行随内容增高。 |
| `leading` | `JSX.Element` | — | 行首（色点、图标），宽度由调用方给 |
| `detail` | `string` | — | 行尾的说明文字（当前值、接待量），灰字；与标题同字号（iOS 设置页惯例，同 TouchValueRow 的值） |
| `detailTone` | `'neutral' \| 'warning' \| 'destructive'` | `'neutral'` | 行尾说明文字的颜色，只表达状态：warning 是快满、已满，destructive 是失败、逾期 |
| `detailClass` | `string` | — | 已弃用，改用 `detailTone`（component-standard §1：`class` 不改颜色） |
| `trailing` | `JSX.Element` | — | 行尾自定义内容（开关） |
| `checked` | `boolean` | — | 选没选中。单选行选中的在行尾打勾；复选行（`checkRole="checkbox"`）左边是方框，没选的也画 |
| `checkRole` | `'checkbox' \| 'radio'` | `'radio'` | 能选一个还是几个：radio 行尾打勾，checkbox 左边放方框。读屏也按它念单选或复选 |
| `chevron` | `boolean` | — | 进入下一级：右侧箭头 |
| `destructive` | `boolean` | — | 危险操作（退出登录、删除）：标题用危险色、居中 |
| `disabled` | `boolean` | — | 不能点：内容降到 40%，卡片底不变淡 |
| `onPress` | `() => void` | — | 点整行。不给就只是一行信息 |
| `onLongPress` | `() => void` | — | 长按（LongPressMenu 的 children 写成函数时拿到的 openMenu）：行自己接点按，外层收不到长按，要交给行 |
| `pressedByParent` | `boolean` | — | 点按由外层接（MenuTrigger 加 `group` 和 `touchSeparator()`）：分隔线由外层画，按下高亮跟外层走，仍铺满整宽 |
| `content` | `JSX.Element` | — | 复合内容，替换标题与说明那一列（记录卡、小记、字段名 + 值）：上下各 12，宽度占满，行首、行尾、箭头照常。 内容自己排版，字号走 TEXT_SIZE；读屏名用 accessibilityLabel 给，不给就念内容里的文字。 |
| `accessibilityLabel` | `string` | — | 读屏名；不给时念标题和说明 |
| `separatorByParent` | `boolean` | — | 分隔线与左缩进由外层负责：行被 LongPressMenu 这类包裹层包着时，外层带 `touchSeparator()` 画线并吃掉左 16，行不再画线。 行被包住后永远是包裹层的唯一子元素，自己画的线会被 `last:pb-0` 吃掉，所以必须交给外层。直接放在 TouchGroup 里的行不要传。 |

\* 必填

### ReorderArea

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `reorder` * | `RowReorder` | — | createRowReorder 返回的那一份，和里面的抓手用同一个 |
| `testID` | `string` | — | 测试用的标识，挂在外层 |
| `class` | `string` | — | 外层的布局类，如 `flex-1 min-h-0` |
| `children` | `JSX.Element` | — | 滚动容器，里面是能拖的行 |

\* 必填

### ReorderRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `reorder` * | `RowReorder` | — | createRowReorder 返回的那一份，和外层的 ReorderArea 用同一个 |
| `index` * | `number` | — | 这一行现在排第几，从 0 起；换位以后要跟着变 |
| `class` | `string` | — | 外层的布局类 |
| `children` | `JSX.Element` | — | 一行：ListRow，和画在行间的分隔线 |

\* 必填

### ReorderHandle

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `reorder` * | `RowReorder` | — | createRowReorder 返回的那一份，和外层的 ReorderArea 用同一个 |
| `index` * | `number` | — | 这一行现在排第几，从 0 起；换位以后要跟着变 |
| `class` | `string` | — | 抓手离行顶的距离，和首行文字对齐，如 `top-2`；抓手高 24。横向位置在 createRowReorder 的 handle |
| `testID` | `string` | — | 测试用的标识，挂在抓手上 |

\* 必填

## 相关

- 筛选栏与条件 FilterBar / FilterChip（filter）
- 查询表格 QueryTable（table）
- 展开收起 Disclosure（disclosure）
- 滚动区 ScrollArea（scroll-area）
