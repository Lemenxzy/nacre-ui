# 按钮 Button

> 触发一个动作。主按钮一屏一两个，给当前视图的主要提交；其余用次按钮、描边或幽灵。

状态：stable，组件：Button

## 引入

```tsx
import { Button } from 'nacre-ui'
```

## 用法

```tsx
import { Text, View, signal } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre-ui'

export function ButtonUsage() {
  const count = signal(0)
  return (
    <View class="flex-row items-center gap-2">
      <Button variant="primary" onPress={() => count.update((n) => n + 1)}>
        保存
      </Button>
      <Text testID="demo-button-count" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
        {count() ? `已保存次数 ${count()}` : '还没保存过'}
      </Text>
    </View>
  )
}
```

## 示例

### 外观

primary 是唯一的实心彩色按钮，只给关键动作；secondary 是默认；outline 凸起；ghost / subtle 用在工具栏与行内；link 只给外部链接；accent 是主题色文字、没有底和内边距，区块标题行尾的「全部 ›」这类去往别处的入口（配 trailingIcon="chevron-right"）。危险动作不是一种外观，写 tone="destructive"：默认是浅红底红字。

```tsx
import { View } from 'nsh'
import { Button } from 'nacre-ui'

export function ButtonVariants() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button variant="primary">主按钮</Button>
      <Button variant="secondary">次按钮</Button>
      <Button variant="outline">描边</Button>
      <Button variant="ghost">幽灵</Button>
      <Button variant="subtle">次要</Button>
      <Button tone="destructive">删除</Button>
      <Button variant="link">链接</Button>
      <Button variant="accent" trailingIcon="chevron-right">全部</Button>
    </View>
  )
}
```

### 色调

tone 只改颜色语义、不改形状：warning 浅黄底深黄字（话后小记这类要尽快处理的动作）；destructive 默认是浅红底红字（表单里的删除），配 variant="primary" 是红色实底（挂断、确认框里的删除）。行尾和批量操作用 variant="ghost"：平常只有红字。桌面悬停时铺 10% 红底、加一圈 25% 的红边，按下和展开时红边加深到 45%；手机上按下只出红边。旁边的普通操作（查看、编辑）写 variant="ghost" 和 ink="brand"：主色字，反应同一套。只有这几种，不开放任意颜色类。

```tsx
import { View } from 'nsh'
import { Button } from 'nacre-ui'

export function ButtonTones() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button tone="warning" icon="pencil">写小记 00:42</Button>
      <Button tone="destructive" variant="primary" icon="phone-off">挂断</Button>
      <Button tone="destructive" icon="trash">删除</Button>
      <Button ink="brand" variant="ghost">编辑</Button>
      <Button tone="destructive" variant="ghost">移除</Button>
    </View>
  )
}
```

### 尺寸

xs / sm（默认）/ md / lg。数字是当前风格和平台下的实际高度，同一行的控件用同一档。

```tsx
import { View, token } from 'nsh'
import { Button } from 'nacre-ui'

export function ButtonSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <Button size={size}>{`${size} ${Number(token(`control-h-${size}`))}`}</Button>
      ))}
    </View>
  )
}
```

### 带图标

icon 放文字前，trailingIcon 放文字后（展开类的 chevron）。图标尺寸跟尺寸档。

```tsx
import { View } from 'nsh'
import { Button } from 'nacre-ui'

export function ButtonWithIcon() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button variant="primary" icon="plus">
        新增分类
      </Button>
      <Button variant="outline" icon="export" trailingIcon="chevron-down">
        导出
      </Button>
      <Button variant="secondary" icon="sparkles">
        AI 填写
      </Button>
    </View>
  )
}
```

### 自带图标

icon 也可以是渲染函数：按钮把该用的 size 与 color（跟尺寸档、变体与色调）交给它，放应用自己的图标集。children 里可以再嵌一段 Text（计时器淡一档）。文字一律等宽数字：计时、倒计时每秒在变，比例数字会让按钮宽度和文字位置跟着跳；被 class 收窄（flex-1 min-w-0）时截断，而不是把一行撑破、把旁边的控件挤出去。align="start" 让被撑宽的按钮内容靠左，文字长短变化时起点不动。

```tsx
import { Text, View } from 'nsh'
import { Button, Icon, TEXT_SIZE, joinText } from 'nacre-ui'

export function ButtonCustomIcon() {
  return (
    <View class="w-70 max-w-full gap-2">
      <Button
        variant="primary"
        size="md"
        icon={(state) => (
          <View class="items-center justify-center">
            <Icon name="phone" size={state.size} color={state.color} />
            <View class="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-primary-foreground" />
          </View>
        )}
      >
        接听 <Text class={`${TEXT_SIZE.small} text-primary-foreground`}>00:12</Text>
      </Button>
      <Button tone="warning" align="start" testID="button-align-start" icon={(state) => <Icon name="pencil" size={state.size} color={state.color} />}>
        话后处理 01:29
      </Button>
      <Button tone="warning" align="start" class="min-w-0" icon={(state) => <Icon name="pencil" size={state.size} color={state.color} />}>
        {joinText(['话后处理 01:29', '回到这通电话写服务小记'])}
      </Button>
    </View>
  )
}
```

### 提交中

loading 时转圈盖在字上，有图标的换掉图标；期间再按没有反应、焦点留在按钮上，按钮宽度不变，平时也不给圈留空位。旁边的取消照常能按。loadingIcon 用自己的图标替换 loader（和 icon 的渲染函数一样拿到 size 与 color），其余行为相同。

```tsx
import { View, cleanup, signal } from 'nsh'
import { AiMark, Button } from 'nacre-ui'

function mockSave() {
  const state = signal<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const save = (fail = false) => {
    // 每次保存先清掉上次的成功和错误，只有这次成功才让 done 变成 true
    state.set('saving')
    timer = setTimeout(() => state.set(fail ? 'failed' : 'saved'), 1500)
  }
  return { state, save }
}

export function ButtonLoading() {
  const { state, save } = mockSave()
  return (
    <View class="flex-row items-center gap-2">
      <Button variant="primary" loading={state() === 'saving'} onPress={() => save()}>
        保存
      </Button>
      <Button testID="demo-button-sync" variant="outline" loading>
        同步
      </Button>
      <Button testID="demo-button-generate" loading loadingIcon={(state) => <AiMark state="write" size={state.size} color={state.color} />}>
        生成
      </Button>
    </View>
  )
}
```

### 保存成功打勾，没做成不打勾

保存后还留在原处、也没有别的成功提示时才用 done。每次开始前先把 done 设回 false，这次确实成功了才设为 true。只要 loading 还开着就继续转圈。停转时 done 仍为 true，才打勾、读出「完成」，1.5 秒后换回字。按一下当场就做完、没有 loading 的，done 给成功了几次，每加一次打一回勾。勾选「模拟保存失败」再试，done 保持 false，不打勾，错误照常写在旁边。

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Button, CheckRow, TEXT_SIZE } from 'nacre-ui'

function mockSave() {
  const state = signal<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const save = (fail = false) => {
    // 每次保存先清掉上次的成功和错误，只有这次成功才让 done 变成 true
    state.set('saving')
    timer = setTimeout(() => state.set(fail ? 'failed' : 'saved'), 1500)
  }
  return { state, save }
}

export function ButtonDone() {
  const { state, save } = mockSave()
  const fail = signal(false)
  return (
    <View class="gap-2 items-start">
      <CheckRow testID="demo-button-fail" label="模拟保存失败" checked={fail()} disabled={state() === 'saving'} onChange={(v) => fail.set(v)} />
      <View class="flex-row flex-wrap items-center gap-2">
        <Button testID="demo-button-done" variant="primary" loading={state() === 'saving'} done={state() === 'saved'} onPress={() => save(fail())}>
          保存
        </Button>
        <If when={state() === 'failed'}>
          <Text accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-destructive-text`}>保存失败，请重试</Text>
        </If>
      </View>
    </View>
  )
}
```

### 禁用

禁用的按钮不进 Tab 序列。指针悬停仍会出 tooltip，可以在里面写为什么不能点；键盘和手机看不到提示，用户必须知道原因才能继续时，写在旁边（对话框用 footerHint）。

手机：禁用的按钮压到 40% 且不响应点按；为什么不能点写在旁边的说明里。

```tsx
import { Text, View } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre-ui'

export function ButtonDisabled() {
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-2">
        <Button variant="primary" disabled>发布</Button>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>先填写标题</Text>
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Button variant="outline" icon="export" disabled>导出</Button>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>没有可导出的记录</Text>
      </View>
    </View>
  )
}
```

### 编辑欢迎语

修改昵称和欢迎语，实时查看客户看到的消息。保存会创建本地版本，撤销先放弃未保存的编辑，再回到上一版。

```tsx
import { Text, View, signal, token } from 'nsh'
import { Avatar, Button, Card, Field, SectionHeader, Tag, TEXT_SIZE, TextField } from 'nacre-ui'
import { ChatBubble, chatTextClass } from 'nacre-ui/chat'

export function ReplyEditor() {
  const gap = () => Number(token('control-gap-sm'))
  const initial = {
    name: 'Maya',
    message: '你好！有什么可以帮你的吗？',
  }
  const name = signal(initial.name)
  const message = signal(initial.message)
  const versions = signal<(typeof initial)[]>([])
  const saved = () => versions().at(-1)
  const changed = () => name() !== saved()?.name || message() !== saved()?.message
  const valid = () => !!name().trim() && !!message().trim()
  const canUndo = () => !!saved() || name() !== initial.name || message() !== initial.message
  const undo = () => {
    if (!changed()) versions.update(list => list.slice(0, -1))
    const previous = saved() ?? initial
    name.set(previous.name)
    message.set(previous.message)
  }
  const save = () => versions.update(list => [...list, { name: name(), message: message() }])
  const hint = () => !name().trim() ? '先填写客服昵称'
    : !message().trim() ? '先填写消息内容'
    : !changed() ? '没有新的修改'
    : `已保存版本 ${versions().length}`
  return (
    <Card variant="tile" class="w-96 max-w-full">
      <SectionHeader title="自动欢迎语"
        action={<Tag variant="status" tone={changed() ? 'warning' : 'success'}
          label={changed() ? '草稿' : '已保存'} />} />
      <Field size="sm" label="客服昵称">
        <TextField value={name()} maxLength={20} onChange={name.set} />
      </Field>
      <Field size="sm" label="消息内容">
        <TextField multiline rows={2} maxLength={80} counter value={message()} onChange={message.set} />
      </Field>
      <View class="flex-row items-end py-2" style={{ gap: gap() + 2 }}>
        <Avatar size={32} name={name().trim() || '?'} />
        <View class="shrink min-w-0">
          <ChatBubble side="incoming" first last author={name().trim()}>
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')} line-clamp-3`}>{message().trim() || '…'}</Text>
          </ChatBubble>
        </View>
      </View>
      <View class="flex-row items-center" style={{ gap: gap() + 2 }}>
        {/* 按钮点不了时，原因写在同一行左边 */}
        <Text testID="demo-reply-hint" class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{hint()}</Text>
        <Button variant="secondary" disabled={!canUndo()} onPress={undo}>
          撤销
        </Button>
        <Button variant="primary" disabled={!changed() || !valid()} onPress={save}>
          保存
        </Button>
      </View>
    </Card>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦到按钮，显示焦点环 |
| Space / Return | 按下 |

## 无障碍

- 读屏名是按钮文字；只有图标时用 IconButton（label 必填）。
- loading 读作 busy，不读作禁用，键盘焦点留在按钮上；展开类按钮传 expanded，读屏会说「已展开 / 已收起」。
- 转圈、打勾时，按钮文字和读屏名始终是「保存」。勾亮着时还能再按。
- 禁用的按钮不进 Tab 序列。
- 用键盘按完自己变灰的（「上移」到了顶上、「保存」存完了），焦点先留着：样子变灰、再按没有反应、读屏念「不可用」，Tab 从它接着往后走，走开以后才停不回来。按完自己收走的给 returnFocus，写焦点交给谁。

## 该用 / 不该用

**该用**

- 每个视图 1–2 个主按钮
- 危险操作写 tone="destructive"，并二次确认
- 按钮文字写动作（「保存」「转派」）
- 重试时清掉旧错误，重置 done

**不该用**

- 用 primary 做普通操作
- 用 link 做页面内动作
- 同一行混用不同尺寸档
- 同一件事已经弹了成功提示条，又用 done 打勾

## API

### Button

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `ButtonVariant` | `'secondary'` | 按钮外观，默认 secondary，主要操作用 primary。 |
| `size` | `ButtonSize` | `'sm'` | 尺寸档，默认 sm；inline 用来嵌在一行文字内。 |
| `tone` | `ButtonTone` | — | 语义色调，只改颜色、不改形状；只认语义，不开放任意颜色类 |
| `ink` | `'brand'` | — | 主色字，只配 ghost：表格、列表行尾的文字操作（查看、编辑）。平常只有字，停上去出一层淡底和一圈主色边，按下边再深一档，和危险色的 ghost 同一套。和 `tone` 一起给时按 `tone` |
| `disabled` | `boolean` | — | 禁用后停止响应按压，并向读屏报告禁用状态。 |
| `loading` | `boolean` | — | 提交中：转圈盖在字上，有图标的换掉图标；期间不可再点，宽度不变 |
| `done` | `boolean \| number` | `0` | 操作后留在原处、没有别的成功提示时用。每次开始前设回 false，这次成功才设为 true，失败照常显示错误。 按一下当场就做完、中间没有 loading 的，给成功了几次：每加一次打一回勾（同一下里先设 false 再设 true，等于没变）。 等 loading 结束才打勾、读出「完成」，1.5 秒后恢复。按钮文字和读屏名不变 |
| `loadingIcon` | `IconRender` | — | loading 时替换转圈的图标，拿到尺寸与颜色。不传就是转圈 |
| `onPress` | `(event: PressEvent) => void` | — | 带按下事件（读修饰键：⌥ 点击） |
| `round` | `boolean` | — | 胶囊（全圆角） |
| `testID` | `string` | — | 按钮根节点的测试标识。 |
| `labelTestID` | `string` | — | 文字自己的 testID（测试读按钮上的动态文字） |
| `labelClass` | `string` | — | 文字自己的字号与颜色类（字号带行高），给标题式按钮（TitleSelect）用：字号要落在文字这一层， 子元素再套一层大字号的 Text 会被外层的行高夹住、下伸部（g、y）被裁掉 |
| `accessibilityLabel` | `string` | — | 辅助技术读出的动作名称。 |
| `class` | `string` | — | 补充宽度、伸缩等布局类。 |
| `align` | `'center' \| 'start'` | — | 内容怎么排：center（默认）；start 靠左，给被 class 撑宽（flex-1）、文字是一句话的按钮（话后小记倒计时），居中会让文字随长度左右漂 |
| `icon` | `IconName \| IconRender` | — | 文字前的图标：库图标名，或自带图标的渲染函数（应用自己的图标集，拿到尺寸与前景色）；提交中换成 loader |
| `trailingIcon` | `IconName` | — | 文字后的图标（展开的 chevron 等） |
| `iconColor` | `ColorToken` | — | 图标颜色，默认跟变体的前景色 |
| `tooltip` | `TooltipContent \| null` | — | 悬停提示，被禁用时写原因。不给时，按钮的字放不下、出了省略号，悬停显示全文；传 null 一律不显示 |
| `shortcut` | `string \| null` | — | 快捷键，排在提示右侧 |
| `expanded` | `boolean` | — | 控制展开的按钮（展开 / 收起）报给读屏的展开态 |
| `autoFocus` | `boolean` | — | 所在的对话框打开时，焦点先落在它上面：给危险确认里的「取消」，回车不会误执行。里面有输入框时还是先进输入框 |
| `viewRef` | `(node: ViewRef) => void` | — | 根节点（交还焦点用） |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | 按完自己就收走的（删掉一行、清空、换层）：收走那一刻键盘焦点还在它上面，就交给这个，例如顶上来的那一行的删除钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点 |
| `pressed` | `boolean` | — | 打开 / 按下态：它打开的菜单开着时，停在按下那一档的底色；没有底的 subtle 换成正文色（component-standard.md §3 打开） |
| `children` | `JSX.Element` | — | 按钮中展示的文字或自定义内容。 |

\* 必填

## 相关

- 图标钮 IconButton（icon-button）
- 工具栏按钮 ToolbarButton（toolbar-button）
- 对话框 Dialog（dialog）
