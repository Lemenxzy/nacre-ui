# 卡片 Card

> 把一块内容装进圆角框的唯一写法：tile 浮在 plane 灰底上，outline 放在白底上，muted 是浅灰嵌入块；整张可按的卡片也是它，给 onPress 就行。区块标题 SectionHeader 卡片内外通用。

状态：stable，组件：Card、SectionHeader

## 引入

```tsx
import { Card, SectionHeader } from 'nacre-ui'
```

## 用法

默认 outline、md：白底上的一块分组，SectionHeader 给标题与右侧操作。

```tsx
import { Text } from 'nsh'
import { Button, Card, SectionHeader, TEXT_SIZE } from 'nacre-ui'

export function CardUsage() {
  return (
    <Card testID="card-outline-md">
      <SectionHeader title="服务小记" action={<Button size="sm" variant="outline">新建</Button>} />
      <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>客户咨询港股开户进度，已提醒补充地址证明，约定明天回访。</Text>
    </Card>
  )
}
```

## 示例

### 紧凑状态卡

xs 内边 12 × 8，给一两行字的小卡，圆角和别的卡一样是 14。outline 可按语气染底、在 secondary 上突出描边，或用 inverse 配主色前景。

手机：手机上 xs 内边 8 × 4、圆角 10；别的 outline 卡圆角 24，和分组卡一致（iOS 26）。

```tsx
import { Text, View } from 'nsh'
import { Card, TEXT_SIZE } from 'nacre-ui'

export function CardSurfaces() {
  return (
    <View class="flex-row flex-wrap gap-2">
      <Card size="xs" testID="card-xs"><Text class={`${TEXT_SIZE.small} text-foreground`}>空闲</Text></Card>
      <Card size="xs" tone="success" testID="card-success"><Text class={`${TEXT_SIZE.small} text-success-text`}>响铃中</Text></Card>
      <Card size="xs" tone="success" surface="secondary"><Text class={`${TEXT_SIZE.small} text-foreground`}>已连接</Text></Card>
      <Card size="xs" surface="inverse" testID="card-inverse"><Text class={`${TEXT_SIZE.small} text-primary-foreground`}>强调面</Text></Card>
    </View>
  )
}
```

### tile 卡

看板、设置页的小卡：放在 bg-plane 上，无描边、带投影；它只在灰底上成立。

手机：手机页面本身就是 plane 灰底，tile 直接放在页面上，左右与其他内容同样留 16。

```tsx
import { Text, View } from 'nsh'
import { Button, Card, SectionHeader, TEXT_SIZE, TOUCH, SeparatedText } from 'nacre-ui'

export function CardTile() {
  return (
    <View class="flex-row flex-wrap" classList={{ 'gap-3 px-4': TOUCH, 'gap-(--space-section) p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <View class="grow basis-60">
        <Card variant="tile" testID="card-tile-md">
          <SectionHeader title="通知方式" hint="新消息到达时如何提醒" action={<Button size="sm" variant="secondary">编辑</Button>} />
          <SeparatedText parts={['声音提醒', 'Dock 角标', '系统通知']} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-60">
        <Card variant="tile" size="sm" testID="card-tile-sm">
          <SectionHeader title="排队中" extra={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>3</Text>} />
          <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>最长等待 2 分 14 秒</Text>
        </Card>
      </View>
    </View>
  )
}
```

### 尺寸与 muted

md 内边 21，sm 内边 16（右栏、窄栏）；muted 是浅灰底的说明块，无描边无投影。

手机：手机上 md 内边 16、sm 内边 12；muted 是浅灰底的说明块，无描边无投影。

```tsx
import { Text, View } from 'nsh'
import { Card, SectionHeader, TEXT_SIZE, TOUCH, SeparatedText } from 'nacre-ui'

export function CardSizes() {
  return (
    <View class="flex-row flex-wrap gap-(--space-section)">
      <View class="grow basis-60">
        <Card>
          <SectionHeader title="客户资料" hint={TOUCH ? 'md：内边 16' : 'md：内边 21'} />
          <SeparatedText parts={['林嘉怡', '港股账户', '已开户']} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-60">
        <Card size="sm" testID="card-outline-sm">
          <SectionHeader title="最近工单" hint={TOUCH ? 'sm：内边 12' : 'sm：右栏、记录详情'} />
          <SeparatedText parts={['T023', '出金未到账', '处理中']} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-60">
        <Card variant="muted" size="sm" testID="card-muted">
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>客户近 30 天没有来访记录。</Text>
        </Card>
      </View>
    </View>
  )
}
```

### 无内边距 flush

内容自带行内边距（折叠行、列表行）时用 flush，只留外框；角上有操作时用 actionsInset 给出它离边多远，和内容的内边距写同一个数。标出当前项用 selected（正在播的、定位到的那条），整张铺一层淡底。里面的行点不了时，把行设成禁用。viewRef 拿节点做滚动到可见，onLayout 按卡宽排内容。

```tsx
import { Text, View, signal } from 'nsh'
import { Card, Chevron, DisclosureRow, TEXT_SIZE, SeparatedText } from 'nacre-ui'

function CallCard(props: { testID?: string; time: string; initial?: boolean; playing?: boolean; expired?: boolean }) {
  const open = signal(props.initial === true)
  return (
    <Card size="sm" flush testID={props.testID} selected={props.playing}>
      {/* 行贴着卡边，圆角跟卡的内圆角：14 减去 1 的边 */}
      <DisclosureRow testID={props.testID ? `${props.testID}-row` : undefined} class="rounded-[13px]" expanded={open()} disabled={props.expired} onPress={() => open.set(!open())}>
        <View class="flex-row items-center gap-1.5">
          <Chevron expanded={open()} />
          <SeparatedText parts={[props.time, '呼入', props.expired ? '录音已过期' : props.playing ? '正在播放' : '已接通']} class={`flex-1 ${TEXT_SIZE.small} text-foreground`} />
        </View>
      </DisclosureRow>
      <If when={open()}>
        {/* 展开的内容与标题文字左对齐（行内边距 10 + 箭头 12 + 间距 6 = 28），与标题行隔 4，底边距同行的上内边距 8：上下对称 */}
        <Text class={`pl-7 pr-2.5 pt-1 pb-2 ${TEXT_SIZE.small} text-muted-foreground`}>通话 3 分 12 秒，客户咨询出金到账时间。</Text>
      </If>
    </Card>
  )
}

export function CardFlush() {
  return <CallCard testID="card-flush" time="11-17 12:02" />
}
```

### 区块标题

SectionHeader 的 hint、extra（计数）、icon、action；卡片外的设置分区也用它，字号字重不再各写各的。卡里的小节（录音、转写、处理记录）用 variant="caption"。有说明时操作仍对着标题那一行。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Card, Icon, SectionHeader, Switch, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function CardSectionHeader() {
  const sound = signal(true)
  // 挂载后换 variant（同一实例）：说明行跟着留下、读屏层级跟着变
  const small = signal(false)
  return (
    <View class="gap-4">
      <SectionHeader title="个人设置" hint={TOUCH ? '卡片外的分区标题：16 semibold 标题 + 14 说明' : '卡片外的分区标题：13 semibold 标题 + 12 说明'} />
      <Card size="sm">
        <SectionHeader icon={<Icon name="bell" size={14} color="muted-foreground" />} title="新消息提示音" action={<Switch accessibilityLabel="新消息提示音" checked={sound()} onChange={(v) => sound.set(v)} />} />
        <SectionHeader title="快捷回复" extra={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>12</Text>} action={<Button size="sm" variant="secondary">管理</Button>} />
      </Card>
      {/* 小节之间 16，标题离自己的内容 6：一眼看得出谁跟谁 */}
      <Card size="sm" gap={16}>
        <View class="gap-1.5">
          <SectionHeader variant="caption" testID="section-caption" title="通话录音" />
          <Text class={`${TEXT_SIZE.small} text-foreground`}>卡里的小节标题用 caption：12 中粗说明色，和右栏分组头同一种字</Text>
        </View>
        <View class="gap-1.5">
          <SectionHeader variant="caption" icon={<Icon name="sparkles" size={12} color="muted-foreground" />} title="客户画像" />
          <Text class={`${TEXT_SIZE.small} text-foreground`}>{TOUCH ? '图标传 12，手机放大到 14，说明色' : '图标给 12 说明色'}</Text>
        </View>
        <View class="gap-1.5 items-start">
          <SectionHeader variant={small() ? 'caption' : 'default'} testID="section-switch" title="排班提醒" hint="换班前 10 分钟提醒" />
          <Button testID="section-switch-size" size="sm" variant="secondary" onPress={() => small.update((v) => !v)}>切换样式</Button>
        </View>
      </Card>
    </View>
  )
}
```

### 整张可按

给 onPress，整张卡就是一个按钮：悬停、按下有底色，Tab 能停，回车和空格执行。右上角的「更多」、开关放进 actions，按它不会触发卡片，读屏里是单独一项；内容的第一行写进 header，右边自动让出位置。内容里也能放按钮、开关，按它们、包括它们禁用或加载中时，都不会打开卡片。onContextMenu 弹同一份菜单。一片卡片给同样的 height，用 contentClass="justify-between" 把最后一行压到底。「新建」那张用 variant="dashed"。

手机：给 onPress，整张卡就是一个按钮，点一下执行。右上角的「更多」、开关放进 actions，按它不会触发卡片；内容的第一行写进 header，右边自动让出位置。内容里的按钮、开关禁用或加载中时，按它们也不会打开卡片。「新建」那张用 variant="dashed"。

```tsx
import { Text, View, signal } from 'nsh'
import { Card, DropdownMenu, Icon, IconButton, Switch, TEXT_SIZE, TOUCH, joinText, openContextMenu } from 'nacre-ui'
import type { MenuEntry } from 'nacre-ui'

export function CardPressable() {
  const last = signal('')
  const summary = signal(true)
  const space = '售后知识库'
  const articles = '12 篇文章'
  const ability = '自动小结'
  const create = '新建知识库'
  // 右上角的「更多」和右键是同一份菜单
  const entries = (): MenuEntry[] => [
    { label: '重命名…', icon: 'pencil', onSelect: () => last.set('重命名') },
    { label: '复制链接', icon: 'copy', onSelect: () => last.set('复制链接') },
  ]
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <View class="flex-row flex-wrap gap-3">
        <View class="grow basis-[200px]">
          <Card
            testID="card-press"
            variant="tile"
            size="sm"
            height={104}
            contentClass="justify-between"
            accessibilityLabel={joinText([space, articles])}
            onPress={() => last.set(space)}
            onContextMenu={TOUCH ? undefined : (e) => void openContextMenu(entries(), e.pagePosition)}
            header={<Text class={`truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{space}</Text>}
            actions={<DropdownMenu align="end" items={entries} trigger={(open) => <IconButton testID="card-press-more" icon="more" size="sm" label="更多" pressed={open()} />} />}
          >
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{articles}</Text>
          </Card>
        </View>
        <View class="grow basis-[200px]">
          <Card
            testID="card-press-switch"
            variant="tile"
            size="sm"
            height={104}
            contentClass="justify-between"
            accessibilityLabel={joinText([ability, summary() ? '已开启' : '已关闭'])}
            onPress={() => last.set(ability)}
            header={<Text class={`truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{ability}</Text>}
            actions={<Switch accessibilityLabel={ability} checked={summary()} onChange={(value) => summary.set(value)} />}
          >
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>通话结束后生成</Text>
          </Card>
        </View>
        <View class="grow basis-[200px]">
          <Card testID="card-create" variant="dashed" height={104} gap={6} contentClass="flex-row" accessibilityLabel={create} onPress={() => last.set(create)}>
            <Icon name="plus" size={16} color="muted-foreground" />
            <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{create}</Text>
          </Card>
        </View>
      </View>
      <Text testID="card-press-last" class={`${TEXT_SIZE.small} text-muted-foreground`}>{last() ? joinText(['刚刚按了', last()]) : '按一张卡片试试'}</Text>
    </View>
  )
}
```

### 选中、双击、弹气泡

selected 是当前打开的那张。onDoublePress：单击只把焦点移过来，双击或回车才打开，用在误点代价大的地方。点卡片弹气泡时，把卡片放进 Popover 的 trigger，press 交给 onPress，open() 交给 expanded。borderTone 只换描边的颜色，标出要处理的那张，原因要写在卡片里。

手机：selected 是当前打开的那张。手机没有双击，给了 onDoublePress 的卡片点一下就打开。点卡片弹气泡时，把卡片放进 Popover 的 trigger，press 交给 onPress，open() 交给 expanded。borderTone 只换描边的颜色，标出要处理的那张，原因要写在卡片里。

```tsx
import { Text, View, signal } from 'nsh'
import { Card, Popover, TEXT_SIZE, TOUCH, joinText } from 'nacre-ui'

export function CardPressStates() {
  const metric = signal('rate')
  const editing = signal(false)
  const open = signal(false)
  const agent = '林嘉怡'
  const serving = '接待中'
  const shift = '工作日排班'
  const chat = '会话 1024'
  const risk = '严重：承诺收益'
  const rate = '接通率'
  const rateNote = '接通数除以呼入数'
  const title = (text: string) => <Text class={`truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{text}</Text>
  const note = (text: string) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{text}</Text>
  return (
    <View class="flex-row flex-wrap gap-3" classList={{ 'px-4': TOUCH, 'p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <View class="grow basis-[200px]">
        <Card testID="card-selected" variant="tile" size="sm" selected={metric() === 'rate'} accessibilityLabel={joinText([rate, rateNote])} onPress={() => metric.set(metric() === 'rate' ? '' : 'rate')}>
          {title(rate)}
          {note(rateNote)}
        </Card>
      </View>
      <View class="grow basis-[200px]">
        <Card testID="card-double" variant="tile" size="sm" accessibilityLabel={shift} onDoublePress={() => editing.set(!editing())}>
          {title(shift)}
          {note(editing() ? '正在编辑' : TOUCH ? '点按编辑' : '双击编辑')}
        </Card>
      </View>
      <View class="grow basis-[200px]">
        <Popover
          testID="card-popover"
          accessibilityLabel="今日数据"
          open={open()}
          onOpenChange={(value) => open.set(value)}
          trigger={({ open: shown, ref, press }) => (
            <Card testID="card-trigger" variant="tile" size="sm" accessibilityLabel={joinText([agent, serving])} onPress={press} expanded={shown()} viewRef={ref}>
              {title(agent)}
              {note(serving)}
            </Card>
          )}
        >
          <Text class={`${TEXT_SIZE.body} text-popover-foreground`}>今天接待 32 人，满意度 96.2%</Text>
        </Popover>
      </View>
      <View class="grow basis-[200px]">
        <Card testID="card-border" variant="tile" size="sm" borderTone="destructive" accessibilityLabel={joinText([chat, risk])} onPress={() => metric.set('chat')} selected={metric() === 'chat'}>
          {title(chat)}
          {note(risk)}
        </Card>
      </View>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 停在可按的卡片上，再按一次到它右上角的操作 |
| Space / Return | 打开卡片（给了 onDoublePress 的也是） |
| Shift+F10 | 弹出卡片的右键菜单（有 onContextMenu 时）。网页、Windows、Linux 和 Android 上有，macOS 没有 |

## 无障碍

- 不可按的 Card 是静态容器。需要标识分组时可给 accessibilityLabel，组内的按钮和列表行各自负责交互。
- 可按的 Card 一定要给 accessibilityLabel，把名称、状态和关键数字连成一句：读屏把它当一个按钮，只念这一句。打开外部页面的写 role="link"。
- 只给 onContextMenu、没给 onPress 的卡片，Tab 停不上去：菜单里的操作在 actions 里也要有入口（「更多」），用键盘和读屏的人才够得到。
- disabled 只让内容变淡、不能按，为什么不能按写在卡里；actions 和右键照常；角上的操作也要停用时，给它也传 disabled。
- SectionHeader 的标题是读屏标题，层级默认 3（caption 默认 4）；用在栏或页面级的标题时用 level 改成 2 或 1。

## 该用 / 不该用

**该用**

- 折叠行、列表行装进卡时用 flush，不再手写 rounded-* border
- tile 卡放在 plane 上
- outline / muted 放在白底上
- 窄栏、右栏用 size="sm"
- 区块标题统一用 SectionHeader（卡片内外同一个）
- 卡里的小节标题用 SectionHeader variant="caption"，不手写 caption 字
- 整张可按就给 onPress，角上的操作放 actions
- 一片可按的卡片一样高：给同一个 height

**不该用**

- 外面包一层 View 再写 onPress、悬停底色和焦点环
- 在可按的卡片里再放一排按钮（只留角上一两个，其余收进「更多」）
- 在可按的卡片里自己写 View disabled 当按钮：禁用后按它会打开卡片，用库的按钮
- 手写 rounded-* bg-card border p-*
- tile 直接放在白底上（投影不成立）
- 卡片套卡片

## API

### Card

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `CardVariant` | `'outline'` | `tile`：`plane` 上的看板小卡，桌面带细描边，手机带投影。 `outline`：白底上的同层分组，带描边。 `muted`：说明和空数据框，浅灰底、没有边。 `dashed`：「新建」那张：虚线框、没有底色，内容居中，和其他卡排在一起。 圆角桌面都是 14；手机 tile、muted、dashed 18，outline 24 |
| `size` | `CardSize` | `'md'` | 内边距：桌面 `md` 21、`sm` 16、`xs` 12 × 8；手机 16、12、8 × 4，手机 md 可用 m-card-inset 调整。`xs` 给一两行字的紧凑状态卡 |
| `tone` | `'neutral' \| 'success'` | `'neutral'` | outline 的描边与底色；success 标出需要关注的状态 |
| `surface` | `'default' \| 'secondary' \| 'inverse'` | `'default'` | outline 默认随语气染底，secondary 用中性底强调描边，inverse 用主色实底 |
| `selected` | `boolean` | `false` | 当前项（打开着的那张、正在播的录音、定位到的那条记录）：整张再铺一层淡底，边和内容不动。可按的卡片读屏念「已选中」 |
| `accessibilityLabel` | `string` | — | 给有名称的分组（例如热线）标注读屏名，子控件保留各自的角色。可按的卡片一定要给：名称、状态和关键数字连成一句 |
| `gap` | `number` | — | 子元素之间的间距，md 默认桌面 13、触控 12，sm 8、xs 2，flush 时 0 |
| `flush` | `boolean` | `false` | 不加内边距：内容自带行内边距时用（折叠行 DisclosureRow、列表行、通栏分隔的行），只要外框、底色与圆角。 行要裁进圆角时再加 `class="overflow-hidden"` |
| `class` | `string` | — | 外框的布局类（宽度、外边距、flex），不改颜色。可按的卡片里内容怎么排写 contentClass |
| `contentClass` | `string` | — | 内容怎么排，例如 `justify-between`、`flex-row items-center`。不可按的卡片写在 class 里也一样 |
| `height` | `number` | — | 固定高：同一排、同一片的卡片一样高。不给就随内容 |
| `borderTone` | `'success' \| 'warning' \| 'destructive'` | — | 只换描边的颜色，标出要处理的那张（严重、提醒）；选中、悬停时照样画，加上、去掉时内容不挪位置。只靠颜色看不出来，卡片里还要有文字或图标 |
| `classList` | `Record<string, boolean \| null \| undefined>` | — | 随状态切换的布局类；标出当前项用 `selected`，不在这里换底色 |
| `onPress` | `() => void` | — | 整张可按：悬停、按下有底色，Tab 能停，回车和空格执行。内容里放库的控件各管各的，按它们不会触发这里，禁用、加载中也一样； 自己写的 `View disabled` 不在此列（按下会落到卡片上），改用库的控件或放进 actions。 点卡片弹气泡：放进 `Popover` 的 trigger，把它给的 `press` 传进来 |
| `onDoublePress` | `() => void` | — | 双击才打开的卡片（单击只把焦点移过来），键盘回车照样执行；手机没有双击，点一下就执行。和 onPress 一起给时，单击走 onPress |
| `role` | `'button' \| 'link'` | `'button'` | 可按时的角色：button（默认）/ link（打开外部页面） |
| `expanded` | `boolean` | `false` | 卡片弹出的内容开着（`Popover` 的 `open()`）：底色停在按下那一档，读屏念「已展开」 |
| `disabled` | `boolean` | `false` | 不能按：内容 40%，不响应按下和 Tab。为什么不能按写在卡里。actions 和右键照常，要一起停用就给 actions 里的控件也传 disabled |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — | 右键：在 `e.pagePosition` 弹菜单，落在 actions 上、卡片不能按时也一样。网页、Windows、Linux、Android 上焦点在卡片时按 Shift+F10 也会来， macOS 没有这个键；只给它、没给 onPress 的卡片 Tab 停不上去。所以菜单里的操作在 actions 里也要有入口（「更多」） |
| `actions` | `JSX.Element` | — | 右上角的独立操作（「更多」、开关）：和内容的第一行对齐，按它不触发整张卡，读屏和 Tab 里是单独一项。 第一行会被它压住，把第一行写进 header，右边会自动让出位置 |
| `actionsInset` | `number` | — | actions 离上边和右边多远。不给时等于卡片的内边距，flush 是 8；flush 时内容自己排内边距，这里给同一个数，操作才和内容对齐 |
| `header` | `JSX.Element` | — | 内容的第一行（名称、状态），右边让出 actions 的宽；没有 actions 时和写在 children 最前面一样 |
| `tooltip` | `string` | — | 悬停提示：点了会发生什么，或者点不了的原因。手机没有悬停，原因还要写在卡里 |
| `onFocus` | `() => void` | — | 主按压区拿到焦点 |
| `onBlur` | `() => void` | — | 主按压区失去焦点 |
| `onFocusIn` | `() => void` | — | 焦点进到卡片里：主按压区、内容里的控件、角上的操作都算，在它们之间移动不重复触发 |
| `onFocusOut` | `() => void` | — | 焦点离开整张卡片 |
| `viewRef` | `(node: ViewRef) => void` | — | 拿外框节点：滚动到可见（reveal）、量位置。可按的卡片给的是主按压区，可以让它获得焦点 |
| `onLayout` | `(event: { bounds: Bounds }) => void` | — | 外框尺寸变化：按卡宽决定内容排法（图表刻度、放不下时换下拉） |
| `testID` | `string` | — | 根节点的测试标识。可按的卡片给主按压区（按下、读屏、焦点都在它上面），外框是 `${testID}-frame` |
| `children` | `JSX.Element` | — | 卡里的内容，竖排 |

\* 必填

### SectionHeader

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` * | `string` | — | 标题，单行，放不下截断，悬停看全文 |
| `hint` | `string` | — | 标题下一行说明，12 muted |
| `icon` | `JSX.Element` | — | 标题前的图标，muted-foreground；`default` 给 14，`caption` 给 12 |
| `extra` | `JSX.Element` | — | 标题后面紧跟的小字或徽标（条数） |
| `action` | `JSX.Element` | — | 右侧操作（按钮、开关、状态），和标题那一行居中对齐 |
| `level` | `number` | `3（caption 为 4）` | 读屏标题层级：页面 1、栏 2、区块 3、卡内小节 4 |
| `variant` | `'default' \| 'caption'` | `'default'` | `default`：区块标题，13 号半粗、前景色。 `caption`：卡片里的小节标题（录音、转写、处理记录），12 号中粗、说明色，和右栏分组头（Disclosure group）同一种字；说明写在标题下一行。 挂上后再换，外观和读屏层级一起换 |
| `size` | `'default' \| 'caption'` | — | 旧写法，取值和 `variant` 一样；两个都给时以 variant 为准 已弃用，用 `variant` |
| `class` | `string` | — | 根节点的布局类（外边距、宽度） |
| `testID` | `string` | — | 根节点的测试标识 |

\* 必填

## 相关

- 表面与层级（surface）
- 指标卡 StatCard（stat-card）
- 列表 List（list）
- 浮层 Popover（popover）
- 分隔线 Divider（divider）
