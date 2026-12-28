# 列表 List

> 选人、弹层列表、通知、搜索结果、管理列表这类竖排列表：ListRow 是列表行（默认桌面单行 36、双行 52，手机分别至少 48、64，或 content 放任意内容的复合行，可带行尾独立操作 actions），ListPreview 是记录列表复合行的标准内容（标题与时间、主题与状态、摘要、信息行），ListActionRow 是带行尾删除的紧凑行，都放在内缩容器 ListBox 里；SectionList 是带吸顶组头、可键盘浏览、滚到底追加的长列表（虚拟滚动）。

状态：stable，组件：ListRow、ListBox、ListPreview、SectionList、ListActionRow、ChoiceList、TouchAction、TouchGroup、TouchRow

## 引入

```tsx
import { ListRow, ListBox, ListPreview, SectionList, ListActionRow, ChoiceList, TouchAction, TouchGroup, TouchRow } from 'nacre-ui'
```

## 用法

ListBox 内缩 6、行间 2；ListRow 给 title，可点的行给 onPress。

```tsx
import { View, signal } from 'nsh'
import { ListBox, ListRow, TOUCH } from 'nacre-ui'

export function ListUsage() {
  const picked = signal('hk')
  const teams = [
    { id: 'hk', name: '香港团队' },
    { id: 'sg', name: '新加坡团队' },
    { id: 'vip', name: '高净值专线' },
  ]
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-60 max-w-full rounded-xl border border-border'}`}>
      <ListBox>
        {teams.map((team) => (
          <ListRow title={team.name} selected={picked() === team.id} onPress={() => picked.set(team.id)} />
        ))}
      </ListBox>
    </View>
  )
}
```

## 示例

### 手机分组与行尾按钮

只读行里只让收藏按钮响应点按。归档后行和按钮一起禁用。

```tsx
import { signal } from 'nsh'
import { Icon, Swap, TouchAction, TouchGroup, TouchRow } from 'nacre-ui'

export function ListTouchActions() {
  const pinned = signal(false)
  const label = () => pinned() ? '取消收藏' : '收藏'
  const archived = () => '已归档'
  return <TouchGroup>
    <TouchRow label={label()} trailing={<TouchAction testID="demo-touch-action" label={label()} onPress={() => pinned.update((v) => !v)}>
      {/* 开关类图标：开态换实心 + 品牌色，换态时弹一下（Swap toggle）；不只换颜色 */}
      <Swap value={pinned()} motion="toggle">
        <Icon name={pinned() ? 'star-filled' : 'star'} size={22} color={pinned() ? 'brand-text' : 'muted-foreground'} />
      </Swap>
    </TouchAction>} />
    <TouchRow disabled label={archived()} trailing={<TouchAction disabled label={label()} onPress={() => {}}>
      <Icon name="star" size={22} color="muted-foreground" />
    </TouchAction>} />
  </TouchGroup>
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

### 多选与禁用

选中用 selected（底色 + 行尾勾）；头像放 leading，行尾放 trailing，trailingWidth 固定宽、不挤文字；禁用行不可点。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, Icon, ListBox, ListRow, TEXT_SIZE } from 'nacre-ui'

const agents = () => [
  { id: 'a', name: '林嘉怡', busy: false },
  { id: 'b', name: '陈智源', busy: false },
  { id: 'c', name: 'Michael Wong', busy: false },
  { id: 'd', name: '周可欣', busy: true },
]

export function ListSelectable() {
  const AGENTS = agents()
  const picked = signal<string[]>(['a'])
  const toggle = (id: string) => picked.update((list) => (list.includes(id) ? list.filter((v) => v !== id) : [...list, id]))
  const names = () => AGENTS.filter((agent) => picked().includes(agent.id)).map((agent) => agent.name)
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <View class="w-70 max-w-full rounded-xl border border-border">
        <ListBox>
          {AGENTS.map((agent) => (
            <ListRow
              testID={`list-${agent.id}`}
              title={agent.name}
              leading={<Avatar name={agent.name} size={22} />}
              selected={picked().includes(agent.id)}
              disabled={agent.busy}
              onPress={() => toggle(agent.id)}
              trailingWidth={agent.busy ? 44 : 16}
              trailing={agent.busy ? <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>已在</Text> : picked().includes(agent.id) ? <Icon name="check" size={14} color="selection-indicator" /> : undefined}
            />
          ))}
        </ListBox>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`已选：${names().join('、') || '无'}`}</Text>
    </View>
  )
}
```

### 带行尾操作

ListActionRow：点行套用，行尾 IconButton 删除，两者互不触发；sm 28（默认）/ lg 36（旧名 md 仍可用）。

```tsx
import { Text, View, signal } from 'nsh'
import { IconButton, ListActionRow, ListBox, TEXT_SIZE, joinText } from 'nacre-ui'

export function ListActionRows() {
  const views = signal([
    '有效会话',
    '本周差评',
    joinText(['港股开户', '未解决', '近 30 天', '二线']),
  ])
  const applied = signal('')
  // 删掉的正好是已套用的视图：套用一并清掉，不留指向已删视图的状态
  const remove = (name: string) => {
    views.update((list) => list.filter((v) => v !== name))
    if (applied() === name) applied.set('')
  }
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <View class="w-65 max-w-full rounded-xl border border-border">
        <ListBox>
          <Each of={views()} key={(name) => name}>
            {(name) => (
              <ListActionRow
                testID={`action-row-${name()}`}
                title={name()}
                selected={applied() === name()}
                onPress={() => applied.set(name())}
                action={<IconButton icon="close" size="xs" label="删除" testID={`action-row-delete-${name()}`} onPress={() => remove(name())} />}
              />
            )}
          </Each>
          <ListActionRow title="管理员共享的视图" disabled onPress={() => {}} action={<IconButton icon="close" size="xs" label="删除" disabled onPress={() => {}} />} />
        </ListBox>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`已套用：${applied() || '无'}`}</Text>
    </View>
  )
}
```

### 两行与截断

有 subtitle 就是 52 的两行行；标题与副文案各自单行截断，标题悬停看全文。

手机：有 subtitle 就是两行行（手机至少 64）；标题与副文案各自单行截断。

```tsx
import { View } from 'nsh'
import { Avatar, ListBox, ListRow, TOUCH, joinText } from 'nacre-ui'

export function ListTwoLine() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-70 max-w-full rounded-xl border border-border'}`}>
      <ListBox>
        <ListRow title="林嘉怡" subtitle={joinText(['港股开户', '一线'])} leading={<Avatar name="林嘉怡" size={22} />} onPress={() => {}} />
        <ListRow
          title="Michael Wong（客服主管，负责港美股开户与资金问题的二线支持）"
          subtitle={joinText(['二线支持', '资金与出入金', '港股美股', '夜班'])}
          leading={<Avatar name="Michael Wong" size={22} />}
          onPress={() => {}}
        />
        <ListRow title="陈智源" leading={<Avatar name="陈智源" size={22} />} onPress={() => {}} />
      </ListBox>
    </View>
  )
}
```

### 复合行

content 显示标题和摘要，leading 贴顶。自适应高度的行可把标签放在 footer，让 actions 在下方独立操作。悬停或聚焦时正文保持原宽。onContextMenu 接右键。

手机：content 放任意内容（标题 + 时间 + 两行摘要 + 标签），leading 贴顶；行尾操作在手机上常显，按下不触发行。

```tsx
import { Text, View, signal } from 'nsh'
import { Icon, IconButton, ListBox, ListPreview, ListRow, Tag, TEXT_SIZE, TOUCH, joinText } from 'nacre-ui'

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
      <View class="w-85 max-w-full rounded-xl border border-border">
        <ListBox>
          {NOTICES.map((notice) => (
            <ListRow
              testID={`compound-${notice.id}`}
              accessibilityLabel={joinText([notice.title, notice.at, notice.tag, notice.body])}
              selected={opened() === notice.id}
              onPress={() => opened.set(notice.id)}
              onContextMenu={() => last.set(`右键：${notice.title}`)}
              leading={
                <View class="w-8 h-8 rounded-lg items-center justify-center bg-muted">
                  <Icon name="bell" size={16} color="muted-foreground" />
                </View>
              }
              content={<ListPreview testID={`compound-body-${notice.id}`} title={notice.title} time={notice.at} excerpt={notice.body} />}
              footer={notice.tag ? <Tag variant="soft" tone="warning" label={notice.tag} /> : undefined}
              actions={<IconButton icon="trash" size="xs" label="删除" testID={`compound-delete-${notice.id}`} onPress={() => last.set(`删除：${notice.title}`)} />}
            />
          ))}
        </ListBox>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{last() || (TOUCH ? '点行尾按钮试试' : '悬停看操作，右键试试')}</Text>
    </View>
  )
}
```

### 预览行内容

ListPreview 放在 ListRow 的 content 里，按标题与时间、主题与状态、摘要、信息行排好，从上到下依次减重：标题 14 号 600，主题 13 号 500，摘要和信息行 12 号说明色。字号、颜色、行高由组件定，页面只填字段。标记紧跟标题，时间悬停看完整时间；keyword 加亮标题、主题、摘要里的命中；信息行给文字或分段数组时画成圆点分隔的一行，也可放自己排的元素。每个单行至少 20 高、行间 4，配按内容撑高的列表。

```tsx
import { View, signal } from 'nsh'
import { ListBox, ListPreview, ListRow, Tag, joinText } from 'nacre-ui'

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
    <View class="w-90 max-w-full rounded-xl border border-border">
      <ListBox>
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
                marks={ticket.major ? <Tag size="md" tone="destructive" label="重大" /> : undefined}
                time={ticket.time}
                timeTooltip={ticket.full}
                subject={ticket.subject}
                status={<Tag variant="dot" tone={ticket.status.tone} label={ticket.status.label} />}
                excerpt={ticket.excerpt}
                details={[ticket.details]}
                keyword={keyword}
              />
            }
          />
        ))}
      </ListBox>
    </View>
  )
}
```

### 分组长列表

SectionList 给 items、renderRow 和 section：相邻两项的 section 不同就插一个 40 高的组头，滚过时吸在顶上、下沿投浅影，停在原位画分隔线，两者交叉淡化。layout="preview" 时行按内容撑高，行与行、组头与首行之间画分隔线，上下任一行悬停、选中或是键盘当前行时隐去（等高行用 dividers 打开），组尾多留 12，组头离自己这组近；行首的头像（leading）左缘与组头文字对齐。行里给 footer 时，行尾操作排在最后一行右侧，不盖时间和正文。↑↓ 移动光标，⏎ 打开；opened 非空时 ↑↓ 直接换打开的那条，外面换了 opened 光标也跟过去。默认焦点在行上才接键（同页几个列表互不抢）；一页只有这一个主列表、右栏是它的详情时给 keyScope="page"。onLoadMore 与 hasMore 接滚到底自动追加；靠按钮翻页的列表把「加载更多」放进 footer，onMovePastEnd 接 ↓ 走过最后一条。行的 testID、tooltip 由 renderRow 给。

```tsx
import { View, signal } from 'nsh'
import { Avatar, ListPreview, LoadMore, SectionList, joinText, openContextMenu } from 'nacre-ui'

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
  // 先给前三天，第四天留给「加载更多」：footer 里的按钮，或 ↓ 走过最后一条时取
  const shown = signal(18)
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
        items={MESSAGES()}
        section={(m) => m.day}
        layout="preview"
        opened={opened()}
        onOpen={(_, index) => opened.set(index)}
        onMovePastEnd={() => {
          const next = shown()
          if (more()) opened.set(next)
        }}
        selectOnPress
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
              <LoadMore testID="sections-more" label="加载更多" onLoad={() => more()} />
            </View>
          </If>
        }
      />
    </View>
  )
}
```

### 选中与当前项

selected 是持久选中（selection 底，读「已选中」）；current 是临时高亮（读「当前项」）：默认 highlight 淡底，只做业务定位；建议列表里键盘移到的项是唯一的当前项指示，加 currentTone="strong"（menu-current 淡品牌底，与菜单当前行一致，不加内环）。size="md" 是 32 的紧凑行（默认 lg，按控件档位命名；旧名 sm 仍可用）。

手机：selected 是持久选中（selection 底，读「已选中」）；current 是临时高亮（highlight 淡底），只做业务定位。

```tsx
import { View, signal } from 'nsh'
import { Icon, ListBox, ListRow } from 'nacre-ui'

export function ListSelectedCurrent() {
  const items = ['您好，请问有什么可以帮您？', '请稍等，我帮您查询一下。', '感谢您的耐心等待。']
  const current = signal(1)
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <View class="w-75 max-w-full rounded-xl border border-border">
        <ListBox>
          <ListRow testID="sc-selected" title="香港团队（已选中）" selected onPress={() => {}} trailing={<Icon name="check" size={14} color="selection-indicator" />} />
        </ListBox>
      </View>
      <View class="w-75 max-w-full rounded-xl border border-border">
        <ListBox>
          {items.map((text, index) => (
            <ListRow testID={`sc-current-${index}`} size="md" title={text} current={current() === index} currentTone="strong" onPress={() => current.set(index)} />
          ))}
        </ListBox>
      </View>
    </View>
  )
}
```

### 管理列表

排序、改名、删除放 actions，revealActions="always" 一直显示；没有 onPress 的行不是按钮，只有操作可点。

```tsx
import { View, signal } from 'nsh'
import { IconButton, ListBox, ListRow, TOUCH } from 'nacre-ui'

export function ListManage() {
  const names = signal(['开户', '出入金', '交易'])
  const move = (index: number, offset: -1 | 1) =>
    names.update((list) => {
      const next = [...list]
      const [item] = next.splice(index, 1)
      next.splice(index + offset, 0, item as string)
      return next
    })
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-75 max-w-full rounded-xl border border-border'}`}>
      <ListBox>
        <Each of={names()} key={(name) => name}>
          {(name, index) => (
            <ListRow
              testID={`manage-${index()}`}
              size="md"
              title={name()}
              revealActions="always"
              actions={
                <>
                  <IconButton icon="chevron-up" size="xs" label="上移" testID={`manage-up-${index()}`} disabled={index() === 0} onPress={() => move(index(), -1)} />
                  <IconButton icon="chevron-down" size="xs" label="下移" disabled={index() === names().length - 1} onPress={() => move(index(), 1)} />
                  <IconButton icon="trash" size="xs" label="删除" onPress={() => names.update((list) => list.filter((v) => v !== name()))} />
                </>
              }
            />
          )}
        </Each>
      </ListBox>
    </View>
  )
}
```

### 禁用的复合行

disabled 时整行 40% 透明，不可点，不进 Tab 序列。

手机：disabled 时行内容降到 40%，不可点。

```tsx
import { Text, View } from 'nsh'
import { ListBox, ListRow, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function ListDisabledCompound() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-75 max-w-full rounded-xl border border-border'}`}>
      <ListBox>
        <ListRow
          testID="compound-disabled"
          accessibilityLabel="已归档的公告"
          disabled
          onPress={() => {}}
          content={<Text class={`${TEXT_SIZE.body} text-foreground`}>已归档的公告</Text>}
        />
      </ListBox>
    </View>
  )
}
```

### 贴边行

需要铺到容器边缘时使用 flush。行保留左右各 16 的内边距，选中底使用 row-selected。调用方按需画分隔线。要在悬停行和选中行之间留白时，使用默认的内缩圆角行。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, ListRow, TEXT_SIZE, TOUCH, joinText } from 'nacre-ui'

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
            flush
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
import { Avatar, ListBox, ListRow, TEXT_SIZE, TOUCH, joinText } from 'nacre-ui'

export function ListFixedHeight() {
  const rows = [
    { id: 'f1', name: '林嘉怡', preview: '好的，我把资料补上', at: '14:32' },
    { id: 'f2', name: 'Michael Wong', preview: '请问港股开户需要多久？', at: '昨天' },
  ]
  const opened = signal('f1')
  const hovered = signal('')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-75 max-w-full rounded-xl border border-border'}`}>
      <ListBox>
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
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 在可点的行（以及行尾操作）之间移动 |
| Space / Return | 按下当前行 |
| Shift+F10 | 在聚焦的行上打开右键菜单（onContextMenu） |
| ↑ / ↓ | SectionList：移动光标（默认焦点在行上时；keyScope="page" 时整页）；有打开的行时直接换打开的那条 |
| Return | SectionList：打开光标所在的行 |

## 无障碍

- 给了 onPress 的 ListRow 是 button，selected 读作已选中；没有 onPress 的行只是文字。
- ListRow 不给 accessibilityLabel 时读行内文字；ListActionRow 默认读标题。
- ListActionRow 的行尾操作是独立的按钮，要有自己的 label（「删除」）。
- 禁用行不进 Tab 序列，40% 透明。
- selected 读作「已选中」，current 读作「当前项」（aria-current），两者外观也不同：selection 底 / highlight 底（currentTone="strong" 时 menu-current 淡品牌底，不被 selected 盖住）。
- 行内操作各自有名称，Tab 在行之后依次进入。自定义复合行的读屏名包含标题、时间及可见摘要，保持与行内独立操作分开。
- SectionList 的组头是三级标题（header），读屏可按标题跳组；打开的行读作已选中，键盘光标所在的行读作当前项。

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
| `footer` | `JSX.Element` | — | 自适应高度的复合行底部信息，例如快捷键。行尾操作与它并排，悬停和聚焦都不会改变上方正文的可用宽度。 |
| `leading` | `JSX.Element` | — | 头像、状态点、图标。标题模式按整行垂直居中；复合模式（content）贴顶，和首行对齐 |
| `trailing` | `JSX.Element` | — | 勾选、计数、状态：固定宽的 lane，不随内容挤动文字；在主点击区之内 |
| `trailingWidth` | `number` | `16` | trailing 那条 lane 的宽 |
| `actions` | `JSX.Element` | — | 独立操作（编辑、删除、排序）：一般是 `IconButton`。渲染在主点击区之外、同一行的右端，按下不触发行的 onPress， 各自是 Tab 停靠点；默认悬停或行内有焦点时才显现（revealActions）。悬停才显现时浮在内容上、垫与行同色的底（底色取容器的 SurfaceToneContext），内容不让位、不重排； 常显（always、手机）时主点击区给它让出宽度，文字不钻到按钮底下 |
| `revealActions` | `'hover' \| 'always'` | — | 桌面端操作何时显现：hover（默认，悬停或行内有焦点时）/ always（常显）；手机常显 |
| `size` | `'lg' \| 'md' \| 'sm'` | `'lg'` | 按控件档位命名（component-standard §2）：lg 默认，标题模式桌面单行 36（随内容撑高，双行 52），手机至少 48 / 64； md 紧凑行定高，桌面 32、手机 44。 `'sm'` 是 md 的旧名（已弃用，改用 md），仍可用、效果相同；旧的 `'md'`（36）已改名 lg |
| `height` | `number` | — | 固定行高（用于虚拟列表的等高行）：不再按内容撑高、不加上下内边距，内容与 leading 垂直居中；显式给了就以它为准，任何 size 都一样 |
| `selected` | `boolean` | — | 持久选中（多选、当前打开的项）：中性 selected-tint 底（ADR 0028：选中不带品牌色，颜色只给状态），读屏念「已选中」 |
| `flush` | `boolean` | — | 需要整行贴边时使用。无圆角，不内缩，行间分隔由调用方画。 选中是比 selected-tint 浅一档的中性底（row-selected），不加左缘竖条（ADR 0035） |
| `current` | `boolean` | — | 临时高亮（业务定位、键盘在建议列表里移到的当前项）：读屏念「当前项」；样子看 currentTone |
| `currentTone` | `'subtle' \| 'strong'` | — | current 的样子。subtle（默认）：highlight 淡底，只做业务定位，和 selected 同时给时按 selected 画。 strong：menu-current 淡品牌底（不加内环，同菜单当前行），行是建议列表里唯一的键盘当前项指示时用（行不拿焦点、没有焦点环可依靠）； 不被 selected 盖住，标题与副文案换 menu-current-foreground，复合模式（content）里的文字与图标由调用方按 current 换成 menu-current-foreground |
| `disabled` | `boolean` | — |  |
| `focusable` | `boolean` | — | 没有 onPress 也要进 Tab 序列时给 true；给了 onPress 默认就是停靠点 |
| `role` | `'button' \| 'link'` | `'button'` | button（默认，有 onPress 时）/ link（打开外部页面） |
| `onPress` | `() => void` | — |  |
| `selectOnPress` | `boolean` | — | 按下就选中的主从列表（左列表右详情）：不画按下底。按下底叠在悬停底上比选中底深一档，松手又回落到选中底，切换时闪一下灰； 这类行按下立刻变选中，选中底本身就是反馈 |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — | 右键 / Shift+F10：在 e.pagePosition 弹菜单；落在 actions 上的右键不会到这里 |
| `onHoverChange` | `(hovered: boolean) => void` | — | 悬停进出整行（含 actions）：content 里只在悬停时显现的次要控件用它；行尾独立操作直接放 actions |
| `onFocus` | `() => void` | — | 主点击区拿到 / 失去键盘焦点 |
| `onBlur` | `() => void` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — | 主点击区的 ref（滚到可见、程序聚焦） |
| `tooltip` | `string` | — | 悬停提示（复合模式用；标题模式自动给标题提示） |
| `accessibilityLabel` | `string` | — | 读屏名；不给时读屏念行内文字 |
| `testID` | `string` | — | 给主点击区（按下、读屏、焦点都在它上面） |

\* 必填

### ListBox

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `class` | `string` | — |  |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

### ListPreview

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` * | `string` | — | 首行标题（客户、发件人、工单标题）：大一号正文 600，单行截断，截断时悬停看全文 |
| `marks` | `JSX.Element` | — | 标题后的标记（重大、无效、未读）：一般是 `Tag`，紧跟标题、不被挤掉 |
| `time` | `string` | — | 首行行尾的时间，调用方按分组格式化好（已按天分组时只写时分） |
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
| `items` * | `readonly T[]` | — |  |
| `renderRow` * | `(item: T, index: number) => SectionListRow` | — |  |
| `section` | `(item: T) => string \| undefined` | — | 相邻两项值不同就插一个吸顶组头（按天分组：今天 / 昨天 / 12 月 14 日 周日）；不给就不分组 |
| `layout` | `'fixed' \| 'preview'` | — | fixed：等高行，左右内缩 8；preview：按内容撑高的预览行（ListPreview），左右内缩 12、画行间分隔线 |
| `dividers` | `boolean` | — | 行间分隔线（组头与首行之间也有一条）；上下任一行悬停、选中或是键盘当前行时隐去。preview 默认画，fixed 默认不画 |
| `rowHeight` | `number` | — | 行本体高，默认 72；上下各留 2 的行间隔。preview 布局只用它估算滚动位置 |
| `active` | `Signal<number \| null>` | — | 键盘光标（↑↓ 移动的那一行），可与表格视图共用一份；opened 变了光标也跟过去 |
| `opened` | `number \| null` | — | 正打开（右栏正显示）的那一行：selected 底；非空时 ↑↓ 换行也换打开的那条 |
| `checked` | `(item: T, index: number) => boolean` | — | 勾选模式：给了就用它决定 selected，不再看 opened，右键菜单也不出 |
| `onOpen` | `(item: T, index: number, enter: boolean) => void` | — | 单击、⏎（enter 为 true），以及 opened 非空时 ↑↓ 换行 |
| `onContextMenu` | `(item: T, index: number, at: { x: number; y: number }) => void` | — |  |
| `onLoadMore` | `() => void` | — | 滚到底附近，或键盘光标、打开的行走到离末尾 20 行以内时（hasMore 为 true）调用 |
| `hasMore` | `boolean` | — |  |
| `onMovePastEnd` | `() => void` | — | ↓ 已在最后一行还往下按：不自动追加、靠「加载更多」翻页的列表在这里取下一页，回来后把 opened 换到新页第一条 |
| `footer` | `JSX.Element` | — | 列表末尾跟着滚动的内容：「加载更多」、加载下一页的骨架、失败重试 |
| `hidden` | `boolean` | — | 列表收起看不见：不跟着 opened 滚动；展开时滚到打开的那条 |
| `keyboard` | `boolean` | — | false 时不接 ↑↓ ⏎（例如被抽屉盖住）；弹出菜单、窗口不在前台时也不接 |
| `keyScope` | `'focus' \| 'page'` | — | ↑↓ ⏎ 在哪儿生效。focus（默认）：焦点在列表的行上才接，同页放几个列表互不抢键； page：整页只要不在编辑文字就接，给一页只有这一个主列表、右栏是它的详情的场景（记录页、邮件） |
| `selectOnPress` | `boolean` | — | 点行即选中、旁边打开详情：不画按下底（ListRow selectOnPress） |
| `handle` | `(handle: SectionListHandle) => void` | — |  |
| `testID` | `string` | — | 行 `${testID}-row-${index}`、组头 `${testID}-section-${label}`、正吸顶的组头 `${testID}-pinned-section`、行上方的分隔线 `${testID}-divider-${index}`、滚动区 `${testID}-scroll` |
| `class` | `string` | — |  |

\* 必填

### ListActionRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` * | `string` | — |  |
| `onPress` * | `() => void` | — |  |
| `action` * | `JSX.Element` | — | 行尾的独立操作（删除、移除）：一般是 `IconButton size="xs"`；和行本体并排，不套在行按钮里 |
| `size` | `'sm' \| 'lg' \| 'md'` | `'sm'` | 按控件档位命名（component-standard §2）：sm 28、12pt（浮层里的紧凑列表，默认）；lg 36、13pt（同 ListRow 单行）。 `'md'` 是 lg 的旧名（已弃用，改用 lg），仍可用、效果相同 |
| `selected` | `boolean` | — |  |
| `disabled` | `boolean` | — |  |
| `accessibilityLabel` | `string` | — | 读屏名；不给时读标题 |
| `testID` | `string` | — |  |
| `class` | `string` | — | 根节点的布局类 |

\* 必填

### ChoiceList

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` * | `readonly ChoiceListOption[]` | — |  |
| `value` * | `readonly string[]` | — |  |
| `onChange` * | `(value: string[]) => void` | — |  |
| `mode` | `'single' \| 'multiple' \| 'tags'` | — | single 单选、multiple 多选、tags 多选并显示已选标签。默认 single。 |
| `fallbackNames` | `Readonly<Record<string, string>>` | — |  |
| `placeholder` * | `string` | — |  |
| `emptyText` * | `string` | — |  |
| `loadingText` | `string` | — |  |
| `disabledText` | `string` | — |  |
| `heading` | `string` | — |  |
| `invalid` | `boolean` | — |  |
| `height` | `number` | `220` |  |
| `limit` | `number` | — |  |
| `testID` | `string` | — |  |

\* 必填

### TouchAction

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — |  |
| `onPress` * | `() => void` | — |  |
| `testID` | `string` | — |  |
| `disabled` | `boolean` | — |  |
| `expanded` | `boolean` | — |  |
| `class` | `string` | — | 外层（48 点击区）在父级里的布局，如撑满所在行（`flex-1 min-w-0`）；不改底色与按下态 |
| `contentClass` | `string` | `'px-1 items-center justify-center'` | 内层（按下底包住的图形）的排法，给了就替换默认的 `px-1 items-center justify-center`：头像加两行字的标题区写 `self-stretch flex-row items-center gap-2 px-1` |
| `children` * | `JSX.Element` | — |  |

\* 必填

### TouchGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` | `string` | — |  |
| `title` | `PartedText` | — |  |
| `hint` | `string` | — |  |
| `plain` | `boolean` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

### TouchRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` | `string` | — |  |
| `label` | `string` | — | 标题；给了 content 时可省 |
| `description` | `string` | — | 标题下面的说明或所属路径。长文字换行，整行随内容增高。 |
| `leading` | `JSX.Element` | — | 行首（色点、图标），宽度由调用方给 |
| `detail` | `string` | — | 行尾的说明文字（当前值、接待量），灰字；与标题同字号（iOS 设置页惯例，同 TouchValueRow 的值） |
| `detailClass` | `string` | `'text-muted-foreground'` | 行尾值的文字颜色类 |
| `trailing` | `JSX.Element` | — | 行尾自定义内容（开关） |
| `checked` | `boolean` | — | 选中项右侧打勾；默认单选，复选行传 checkRole="checkbox" |
| `checkRole` | `'checkbox' \| 'radio'` | `'radio'` | 勾选行的读屏角色 |
| `chevron` | `boolean` | — | 进入下一级：右侧箭头 |
| `destructive` | `boolean` | — |  |
| `disabled` | `boolean` | — |  |
| `onPress` | `() => void` | — |  |
| `onLongPress` | `() => void` | — | 长按（LongPressMenu 的 children 写成函数时拿到的 openMenu）：行自己接点按，外层收不到长按，要交给行 |
| `pressedByParent` | `boolean` | — | 点按由外层接（MenuTrigger 加 `group` 和 `touchSeparator()`）：分隔线由外层画，按下高亮跟外层走，仍铺满整宽 |
| `content` | `JSX.Element` | — | 复合内容，替换标题与说明那一列（记录卡、小记、字段名 + 值）：上下各 12，宽度占满，行首、行尾、箭头照常。 内容自己排版，字号走 TEXT_SIZE；读屏名用 accessibilityLabel 给，不给就念内容里的文字。 |
| `accessibilityLabel` | `string` | — |  |
| `separatorByParent` | `boolean` | — | 分隔线与左缩进由外层负责：行被 LongPressMenu 这类包裹层包着时，外层带 `touchSeparator()` 画线并吃掉左 16，行不再画线。 行被包住后永远是包裹层的唯一子元素，自己画的线会被 `last:pb-0` 吃掉，所以必须交给外层。直接放在 TouchGroup 里的行不要传。 |

\* 必填

## 相关

- 筛选栏与条件 FilterBar / FilterChip（filter）
- 查询表格 QueryTable（table）
- 展开收起 Disclosure（disclosure）
- 滚动区 ScrollArea（scroll-area）
