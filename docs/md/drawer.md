# 抽屉 Drawer

> 浮在页面右侧的详情面：不压暗、不改页面宽度，给了 onWidthChange 就能从左缘改宽。多级时由调用方把新的一层叠在同一块面里，DrawerHeader 显示「返回 上一层」。

状态：experimental，组件：Drawer、DrawerHeader

## 引入

```tsx
import { Drawer, DrawerHeader } from 'nacre-ui'
```

## 用法

Drawer 放在要被覆盖的区域里，靠右绝对定位，只占自己那一块；页面露出的部分仍可点。room 传所在区域的宽度。这一块页面一进来就开着，所以 autoFocus 给 false，不抢焦点。

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, Drawer, DrawerHeader, Presence, SeparatedText, TEXT_SIZE } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-xl border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

const close = () => '关闭'

const calls = () => [
  ['陈志远', '港股开户'],
  ['林嘉怡', '出金未到账'],
  ['Michael Wong', '二线支持'],
  ['周可欣', '资料补充'],
]

function Page(props: { children?: JSX.Element }) {
  return (
    <View class="p-(--space-panel) gap-2 items-start">
      {calls().map((row) => <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />)}
      {props.children}
    </View>
  )
}

export function DrawerUsage() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  /** 抽屉里是第几条 */
  const at = signal(0)
  const refreshed = signal(false)
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <View class="flex-row items-center gap-2">
              <Button testID="demo-usage-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>打开详情</Button>
              <Button testID="demo-under" onPress={() => refreshed.set(true)}>刷新列表</Button>
            </View>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>
              {refreshed() ? '刚刚更新' : '10:32 更新'}
            </Text>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              // 页面一进来就开着，不抢焦点
              <Drawer width={360} minWidth={280} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger}>
                <DrawerHeader
                  testID="demo-drawer"
                  title={calls()[at()]?.[0]}
                  stepper={{
                    prevLabel: '上一条',
                    nextLabel: '下一条',
                    onPrev: at() > 0 ? () => at.set(at() - 1) : undefined,
                    onNext: at() < calls().length - 1 ? () => at.set(at() + 1) : undefined,
                  }}
                  closeLabel={close()}
                  onClose={() => open.set(false)}
                />
                <Text class={`px-(--space-panel) py-3 ${TEXT_SIZE.body} text-muted-foreground`}>客户来电询问出金进度，已转二线跟进。</Text>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}
```

## 示例

### Esc 与点外面收起

onDismiss(reason, at)：Esc 报 cancel，在抽屉外按下报 pressOutside 并带落点（调用方可再按区域筛，比如点在表格行上不关）。落在抽屉上、有浮层开着时的按下不报；不给 onDismiss 就不监听。打开时焦点移进抽屉，收起后回到 returnFocus 给的那个按钮。

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, Dialog, Drawer, DrawerHeader, EMPTY_VALUE, Presence, SeparatedText, TEXT_SIZE } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-xl border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

const close = () => '关闭'

const calls = () => [
  ['陈志远', '港股开户'],
  ['林嘉怡', '出金未到账'],
  ['Michael Wong', '二线支持'],
  ['周可欣', '资料补充'],
]

function Page(props: { children?: JSX.Element }) {
  return (
    <View class="p-(--space-panel) gap-2 items-start">
      {calls().map((row) => <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />)}
      {props.children}
    </View>
  )
}

export function DrawerDismiss() {
  const open = signal(false)
  const reason = signal('')
  const confirming = signal(false)
  let trigger: ViewRef | undefined
  let endButton: ViewRef | undefined
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <Button testID="demo-dismiss-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>
              打开详情
            </Button>
            <Text testID="demo-dismiss-reason" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`上次收起：${reason() || EMPTY_VALUE}`}</Text>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer
                testID="demo-dismiss-drawer"
                width={360}
                minWidth={280}
                room={room()}
                leave={leave}
                returnFocus={() => trigger}
                onDismiss={(why) => {
                  reason.set(why)
                  open.set(false)
                }}
              >
                <DrawerHeader testID="demo-dismiss" title="会话详情" closeLabel={close()} onClose={() => open.set(false)} />
                <View class="px-(--space-panel) py-3 gap-3 items-start">
                  <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>按 Esc 或点抽屉外面收起</Text>
                  <Button testID="demo-dismiss-confirm" viewRef={(node) => (endButton = node)} onPress={() => confirming.set(true)}>
                    结束会话
                  </Button>
                </View>
                <Dialog
                  testID="demo-dismiss-dialog"
                  open={confirming()}
                  returnFocus={() => endButton}
                  onClose={() => confirming.set(false)}
                  width="sm"
                  title="结束会话？"
                  description="这时按 Esc 只关对话框，抽屉留着。"
                  footer={
                    <>
                      <Button testID="demo-dismiss-cancel" onPress={() => confirming.set(false)}>取消</Button>
                      <Button
                        testID="demo-dismiss-end"
                        variant="primary"
                        tone="destructive"
                        onPress={() => {
                          confirming.set(false)
                          open.set(false)
                        }}
                      >
                        结束会话
                      </Button>
                    </>
                  }
                />
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}
```

### 多级

第 2 层盖住第 1 层，同宽；返回回到上一层，关闭整栈。level 传当前第几层，换层后焦点交给新的一层。

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, Drawer, DrawerHeader, Presence, SeparatedText, Swap, TEXT_SIZE } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-xl border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

const close = () => '关闭'

const callDetails = () => '通话详情'

const complaint = () => '客诉工单'

const calls = () => [
  ['陈志远', '港股开户'],
  ['林嘉怡', '出金未到账'],
  ['Michael Wong', '二线支持'],
  ['周可欣', '资料补充'],
]

function Page(props: { children?: JSX.Element }) {
  return (
    <View class="p-(--space-panel) gap-2 items-start">
      {calls().map((row) => <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />)}
      {props.children}
    </View>
  )
}

export function DrawerStack() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  const sub = signal(false)
  const closeAll = () => {
    open.set(false)
    sub.set(false)
  }
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <Button testID="demo-stack-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>打开通话详情</Button>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer testID="demo-stack-drawer" width={360} minWidth={280} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger} level={sub() ? 2 : 1}>
                <Swap value={sub()} motion={() => (sub() ? 'forward' : 'back')} class="flex-1">
                  <If
                    when={sub()}
                    else={
                      <>
                        <DrawerHeader testID="demo-stack" title={callDetails()} closeLabel={close()} onClose={closeAll} />
                        <View class="px-(--space-panel) py-3 items-start">
                          <Button testID="demo-push" onPress={() => sub.set(true)}>打开客诉工单</Button>
                        </View>
                      </>
                    }
                  >
                    <DrawerHeader testID="demo-stack" title={complaint()} back={{ label: '返回 通话详情', onPress: () => sub.set(false) }} closeLabel={close()} onClose={closeAll} />
                    <Text class={`px-(--space-panel) py-3 ${TEXT_SIZE.body} text-muted-foreground`}>出金超过 3 个工作日未到账，客户要求主管回电。</Text>
                  </If>
                </Swap>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}
```

### 内容很长

头部不动，正文放在 ScrollArea 里自己滚，还有内容的一边淡出。

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, DescriptionItem, DescriptionList, Drawer, DrawerHeader, Presence, ScrollArea, SeparatedText, TEXT_SIZE } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-xl border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

const close = () => '关闭'

const complaint = () => '客诉工单'

const calls = () => [
  ['陈志远', '港股开户'],
  ['林嘉怡', '出金未到账'],
  ['Michael Wong', '二线支持'],
  ['周可欣', '资料补充'],
]

function Page(props: { children?: JSX.Element }) {
  return (
    <View class="p-(--space-panel) gap-2 items-start">
      {calls().map((row) => <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />)}
      {props.children}
    </View>
  )
}

export function DrawerLong() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  const item = (label: string, value: string) => <DescriptionItem label={label} value={value} />
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <Button testID="demo-long-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>打开工单</Button>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer width={360} minWidth={280} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger}>
                <DrawerHeader testID="demo-long" title={complaint()} detail="T20261101002" closeLabel={close()} onClose={() => open.set(false)} />
                <ScrollArea fade focusable accessibilityLabel={complaint()} testID="demo-long-body" class="flex-1 min-h-0" contentClass="px-(--space-panel) py-4 gap-4">
                  <DescriptionList>
                    {item('客户', '林嘉怡')}
                    {item('渠道', '电话')}
                    {item('创建时间', '2026-11-01 10:02')}
                    {item('处理人', '陈志远')}
                    {item('优先级', '高')}
                    {item('出金金额', 'HKD 128,000.00')}
                  </DescriptionList>
                  <Text class={`${TEXT_SIZE.body} text-foreground`}>
                    客户 10 月 28 日提交出金，银行显示处理中，至今未到账。客户已来电两次，第一次答复次日到账，没有兑现。已核对收款账户与姓名一致，资金在 10 月 29 日离开托管行，正在向收款行查询。
                  </Text>
                  <Text class={`${TEXT_SIZE.body} text-foreground`}>
                    客户要求主管在今天 18:00 前回电，并说明延误原因。回电前先确认收款行的回复，到账时间写进工单，再给客户发一条短信。
                  </Text>
                </ScrollArea>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}
```

### 窄容器

放不下时先压 drawer，最小 480，再窄就盖住更多页面。

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, Drawer, DrawerHeader, Presence, SeparatedText, TEXT_SIZE } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-xl border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

const close = () => '关闭'

const callDetails = () => '通话详情'

const calls = () => [
  ['陈志远', '港股开户'],
  ['林嘉怡', '出金未到账'],
  ['Michael Wong', '二线支持'],
  ['周可欣', '资料补充'],
]

function Page(props: { children?: JSX.Element }) {
  return (
    <View class="p-(--space-panel) gap-2 items-start">
      {calls().map((row) => <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />)}
      {props.children}
    </View>
  )
}

export function DrawerNarrow() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  return (
    <Frame testID="demo-narrow-frame">
      {(room) => (
        <>
          <Page>
            <Button testID="demo-narrow-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>打开详情</Button>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer width={855} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger}>
                <View testID="demo-narrow-surface" class="flex-1">
                  <DrawerHeader testID="demo-narrow" title={callDetails()} closeLabel={close()} onClose={() => open.set(false)} />
                  <Text class={`px-(--space-panel) py-3 ${TEXT_SIZE.body} text-muted-foreground`}>想要 855 宽，放不下就收窄，最窄 480。</Text>
                </View>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}
```

### 拖宽

给了 onWidthChange，左缘才有把手。拖的时候一条参考线跟手，松手后定宽；用 Tab 停到左缘，左右方向键每次改 16。新宽度交给调用方记住。

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, Drawer, DrawerHeader, Presence, SeparatedText, TEXT_SIZE } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-xl border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

const close = () => '关闭'

const callDetails = () => '通话详情'

const calls = () => [
  ['陈志远', '港股开户'],
  ['林嘉怡', '出金未到账'],
  ['Michael Wong', '二线支持'],
  ['周可欣', '资料补充'],
]

function Page(props: { children?: JSX.Element }) {
  return (
    <View class="p-(--space-panel) gap-2 items-start">
      {calls().map((row) => <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />)}
      {props.children}
    </View>
  )
}

export function DrawerWidth() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  const width = signal(480)
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <Button testID="demo-width-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>打开详情</Button>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer testID="demo-width" width={width()} minWidth={280} pageMin={160} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger} onWidthChange={(w) => width.set(w)}>
                <DrawerHeader title={callDetails()} closeLabel={close()} onClose={() => open.set(false)} />
                <Text class={`px-(--space-panel) py-3 ${TEXT_SIZE.body} text-muted-foreground`}>拖左缘，或按 Tab 停到左缘再按 ← →。</Text>
                <Text testID="demo-width-now" class={`px-(--space-panel) ${TEXT_SIZE.body} tabular-nums text-foreground`}>宽度 {width()}</Text>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Esc | onDismiss 收到 cancel：调用方退一层，只剩一层时关闭 |
| Tab | 从抽屉这块面走到里面第一个控件；抽屉不是模态的，走到头会回到页面 |
| ← / → | 焦点停在左缘时，加宽 / 收窄 16 |
| ⌥↑ / ⌥↓ | 有 stepper 时上一条 / 下一条，由调用方绑定 |

## 无障碍

- 整块面读作一个区域，名字是 DrawerHeader 的标题；头部没有标题时用 accessibilityLabel 给。
- 打开时焦点落在这块面上，里面有输入框自己拿焦点的不抢；收起时焦点还在里面就交给 returnFocus。
- 返回、上一条、下一条、关闭都是带读屏名的按钮，悬停有提示。
- 左缘的把手读作可调节的控件，默认叫「调整宽度」，读得到当前宽度，要改名用 handleAccessibilityLabel。

## 该用 / 不该用

**该用**

- 详情、检查器这类边看列表边看的内容用它
- 多级时整栈同宽
- 关闭按钮放在头部最右
- Esc 与点外面收起交给 onDismiss；同一窗口叠着几块时只给当前那块
- 由按钮或某一行打开时给 returnFocus，收起后键盘还在原处
- 抽屉里放表单用 FormPane：正文滚动、按钮行固定，保存中（busy）关不掉；自己排版时调 useDrawerLock(() => saving())

**不该用**

- 需要用户先完成的任务用它（用 Dialog）
- 加遮罩压暗页面
- 多级时每层不同宽
- 自己挂 0 尺寸的 Overlay 接 Esc 与点外面

## API

### Drawer

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `width` * | `number` | — | 想要的宽度；放不下时先压到 `room - pageMin`，最小 `minWidth`，任何时候不超过 `room` |
| `room` | `number` | `0` | 所在区域的宽度，调用方量好传进来；0 表示还没量到 |
| `onWidthChange` | `(width: number) => void` | — | 用户改了宽度：拖左缘松手时，或焦点停在左缘按左右方向键（每次 16）。把新宽度存下来，再从 `width` 传回来。 不给就不能改宽，左缘没有把手 |
| `minWidth` | `number` | `480` | 最窄多少 |
| `pageMin` | `number` | `360` | 左侧至少给页面留的宽度 |
| `handleAccessibilityLabel` | `string` | `'调整宽度'` | 拖宽把手的读屏名 |
| `accessibilityLabel` | `string` | — | 读屏对这块面的称呼。不给时用里面 DrawerHeader 的标题 |
| `autoFocus` | `boolean` | `true` | 打开时把键盘焦点移进抽屉：里面有输入框进第一个输入框，没有就落在抽屉这块面上。页面一进来就开着的抽屉给 false |
| `returnFocus` | `() => ViewRef \| undefined` | — | 收起时焦点还在抽屉里，或者点在空白处、谁也没拿着（窗口的根要有 `OverlayScope` 才分得出），就交给谁：打开它的那个按钮或那一行。 点空白处收起时，它已经滚出画面就不还，免得页面跟着滚回去。NSH 查不到打开前焦点在哪，不给就留在窗口上。 按里面的按钮要把焦点送去别处再收起（比如送进输入框），让它返回那个控件；只在按钮里调 `focus()`，会被这里交还的盖掉 |
| `level` | `number` | — | 现在是第几层，从 1 数。进下一层、返回上一层时焦点重新交给抽屉，读屏读新一层的标题；只有一层时不用给 |
| `leave` | `Leave` | — | 外面 `Presence` 给的退场句柄：给了，收起时先滑出再卸载 |
| `surfaceRef` | `(node: ViewRef) => void` | — | 抽屉面板的节点，要量它、往里滚动时用 |
| `onDismiss` | `(reason: 'cancel' \| 'pressOutside', at?: Point) => void` | — | 要收起：Esc（`cancel`）或在抽屉外按下（`pressOutside`，带落点的窗口坐标，调用方可再按区域筛）。 落在抽屉上的按下不报；库里有对话框、浮层开着时 Esc 与按下都不报（这一下只关它）。 里面的表单正在保存（FormPane busy、useDrawerLock）时也不报。 不给就不监听：同一窗口叠着几块时只给当前那块 |
| `testID` | `string` | — | 根节点的标识；拖宽把手是 `<testID>-grip` |
| `children` | `JSX.Element` | — | 抽屉里的内容：DrawerHeader，加一块自己滚动的正文 |

\* 必填

### DrawerHeader

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` * | `PartedText` | — | 标题；几段时传数组（「会话详情」「#9002」「昵称」），段间画分隔圆点。返回上一层的标签、窗口标题这类纯文字处用 joinText 连 |
| `detail` | `PartedText` | — | 标题后一段次要信息（客户抽屉身份区滚出视野后的账户号），muted、等宽数字，空间不够先截断它；几段时传数组 |
| `copy` | `PaneHeaderCopy` | — | 标题可复制（同 PaneHeader copy）：悬停露出复制图标，点标题复制编号 |
| `back` | `{ label: string; onPress: () => void }` | — | 第 2 层及以上是「返回 上一层」，第 1 层可以是跨页的「返回 来源页」 |
| `actions` | `JSX.Element` | — | 翻页和关闭之前的操作，按 sm 档放 Button、IconButton |
| `stepper` | `DrawerStepper` | — | 上一条、下一条两个箭头，悬停提示里写 ⌥↑、⌥↓，按键由调用方绑 |
| `closeLabel` * | `string` | — | 关闭钮的读屏名与悬停提示 |
| `onClose` * | `() => void` | — | 按了关闭：收起整个抽屉，多级时整栈一起收 |
| `testID` | `string` | — | 前缀：生成 `-return`、`-title`、`-prev`、`-next`、`-close` |

\* 必填

## 相关

- 表单版面 FormPane（form-pane）
- 对话框 Dialog（dialog）
- 卡片 Card（card）
