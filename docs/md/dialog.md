# 对话框 Dialog

> 要用户做决定或填一段表单时打断当前操作。居中卡片 + 遮罩；标题、说明、可滚动正文、底部按钮行。

状态：stable，组件：Dialog、DialogPanel、OverlayScope

## 引入

```tsx
import { Dialog, DialogPanel, OverlayScope } from 'nacre-ui'
```

## 确认型

结束、删除这类不可撤销的动作：alertdialog，确认按钮用 tone="destructive" 红底并写清后果。标题前不放图标，危险由红色按钮交代。

```tsx
import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Dialog } from 'nacre-ui'

export function DialogConfirm() {
  const open = signal(false)
  let trigger: ViewRef | undefined
  return (
    <>
      <Button testID="demo-dialog-confirm-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>
        结束会话
      </Button>
      <Dialog
        testID="demo-dialog-confirm"
        open={open()}
        onClose={() => open.set(false)}
        returnFocus={() => trigger}
        role="alertdialog"
        width="sm"
        title="还没写小记，确定结束会话吗？"
        description="结束后客户需要重新发起会话。"
        footer={
          <>
            <Button autoFocus onPress={() => open.set(false)}>取消</Button>
            <Button variant="primary" tone="destructive" onPress={() => open.set(false)}>
              结束会话
            </Button>
          </>
        }
      />
    </>
  )
}
```

## 示例

### 表单型

打开时焦点进第一个输入框，直接就能输入；提交按钮在必填项没填时禁用，原因写在 footerHint；提交中按钮转圈，取消、Esc 和点遮罩照样能关，关掉时由 onClose 中断这次提交。发出去就停不下来的提交，才给 dismissible={false} 并把取消禁掉。

手机：第一个字段自动聚焦并弹出键盘；必填项没填时提交按钮禁用，原因写在按钮上方；提交中仍可以取消，关掉时中断这次提交。

```tsx
import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Dialog, Field, TextField, toast } from 'nacre-ui'

export function DialogForm() {
  const open = signal(false)
  const reason = signal('')
  const busy = signal(false)
  let trigger: ViewRef | undefined
  let request: ReturnType<typeof setTimeout> | undefined
  // 取消、Esc、点遮罩都走这里：提交中就中断这次请求，再关
  const close = () => {
    clearTimeout(request)
    busy.set(false)
    open.set(false)
  }
  const submit = () => {
    busy.set(true)
    request = setTimeout(() => {
      close()
      toast.show({ tone: 'success', message: '已转派' })
    }, 900)
  }
  return (
    <>
      <Button testID="demo-dialog-form-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>
        转派客诉
      </Button>
      <Dialog
        testID="demo-dialog-form"
        open={open()}
        onClose={close}
        returnFocus={() => trigger}
        title="转派客诉"
        description="转给其他坐席处理，原处理人会收到通知。"
        footerHint={reason().trim() ? undefined : '请填写转派原因'}
        footer={
          <>
            <Button testID="demo-dialog-form-cancel" size="md" onPress={close}>
              取消
            </Button>
            <Button testID="demo-dialog-form-submit" size="md" variant="primary" loading={busy()} disabled={!reason().trim()} onPress={submit}>
              转派
            </Button>
          </>
        }
      >
        <Field label="原因" required>
          <TextField testID="demo-dialog-form-reason" size="md" multiline rows={4} maxLength={200} counter autoFocus value={reason()} onChange={(v) => reason.set(v)} accessibilityLabel="原因" />
        </Field>
      </Dialog>
    </>
  )
}
```

### 内容很长

正文自己滚，标题和按钮行不动；长表单给 width="lg"。对话框最高到窗口的 85%。

```tsx
import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Dialog, Field, TextField } from 'nacre-ui'

export function DialogLong() {
  const open = signal(false)
  let trigger: ViewRef | undefined
  const fields = [
    { label: '客户姓名', value: '陈智源' },
    { label: '客户号', value: 'H10023456' },
    { label: '联系电话', value: '+852 6123 4567' },
    { label: '问题分类', value: '出金 / 未到账' },
    { label: '涉及金额', value: 'HKD 12,800.00' },
    { label: '银行回单号', value: 'FT25122400817' },
  ]
  return (
    <>
      <Button testID="demo-dialog-long-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>
        新建工单
      </Button>
      <Dialog
        testID="demo-dialog-long"
        open={open()}
        onClose={() => open.set(false)}
        returnFocus={() => trigger}
        width="lg"
        title="新建工单"
        footer={
          <>
            <Button size="md" onPress={() => open.set(false)}>取消</Button>
            <Button size="md" variant="primary" onPress={() => open.set(false)}>创建</Button>
          </>
        }
      >
        <Each of={fields}>
          {(field, i) => (
            <Field label={field().label}>
              <TextField size="md" autoFocus={i() === 0} defaultValue={field().value} accessibilityLabel={field().label} />
            </Field>
          )}
        </Each>
        <Field label="问题描述" required>
          <TextField size="md" multiline rows={6} maxLength={500} counter defaultValue="客户 12 月 24 日出金，银行显示已汇出，账户未收到。" accessibilityLabel="问题描述" />
        </Field>
      </Dialog>
    </>
  )
}
```

### DialogPanel

调用方自己用 Presence 挂载时用 DialogPanel：关闭动画期间说明里的值（这里是名字）还在。

```tsx
import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, DialogPanel, Presence } from 'nacre-ui'

export function DialogWithPresence() {
  const doomed = signal<string | null>(null)
  let trigger: ViewRef | undefined
  return (
    <>
      <Button testID="demo-dialog-panel-open" tone="destructive" viewRef={(node) => (trigger = node)} onPress={() => doomed.set('常用回复 A')}>
        删除常用回复
      </Button>
      <Presence when={doomed()}>
        {(name, leave) => (
          <DialogPanel
            testID="demo-dialog-panel"
            leave={leave}
            onClose={() => doomed.set(null)}
            returnFocus={() => trigger}
            role="alertdialog"
            width="sm"
            title="删除这条常用回复？"
            description={name()}
            footer={
              <>
                <Button autoFocus onPress={() => doomed.set(null)}>取消</Button>
                <Button variant="primary" tone="destructive" onPress={() => doomed.set(null)}>
                  删除
                </Button>
              </>
            }
          />
        )}
      </Presence>
    </>
  )
}
```

### 要等接口的确认

confirmDialog 给 onConfirm：点确认后转圈，这期间取消、Esc、点遮罩都不生效，成功才关；抛错时留在原处，用 errorText 把错误换成看得懂的原因，可以重试或取消。checkbox 是正文下面的勾选项，确认时交回勾没勾。这里第一次会失败，再点一次就成功。

手机：手机走系统确认框：没有转圈，失败后再弹一次写明原因；放不下勾选项，checked 一律是 false，要勾选就用底部弹层。

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, TEXT_SIZE, confirmDialog } from 'nacre-ui'

export function ConfirmDialogRequest() {
  const result = signal('')
  let trigger: ViewRef | undefined
  let attempts = 0
  // 演示用的接口：第一次失败，重试成功
  const remove = () => new Promise<void>((resolve, reject) => {
    attempts += 1
    const failed = attempts % 2 === 1
    setTimeout(() => failed ? reject(new Error('还有 3 个会话在用这个标签，请稍后重试。')) : resolve(), 900)
  })
  const ask = async () => {
    const answer = await confirmDialog({
      testID: 'demo-confirm-request',
      returnFocus: () => trigger,
      title: '删除「售后」标签？',
      description: '用过这个标签的会话会去掉它。',
      confirmLabel: '删除',
      destructive: true,
      checkbox: { label: '同时删除用到它的自动规则' },
      onConfirm: remove,
      errorText: (error) => (error as Error).message,
    })
    if (!answer) result.set('没有删除')
    else result.set(answer.checked ? '标签和规则都删了' : '只删了标签')
  }
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="demo-confirm-request-open" viewRef={(node) => (trigger = node)} onPress={() => void ask()}>删除标签</Button>
      <Text testID="demo-confirm-request-result" class={`${TEXT_SIZE.small} text-muted-foreground`}>{result()}</Text>
    </View>
  )
}
```

### 保存、不保存、取消

alternative 是第三个按钮，放在最左，和取消、确认隔开，点了立即关、不等接口。给了 alternative 或 checkbox 时返回 { action, checked }，取消是 null；都没给时仍返回布尔值。

手机：系统确认框里三个按钮依次排列，返回值和桌面一样。

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, TEXT_SIZE, confirmDialog } from 'nacre-ui'

export function ConfirmDialogAlternative() {
  const result = signal('')
  let trigger: ViewRef | undefined
  const ask = async () => {
    const answer = await confirmDialog({
      testID: 'demo-confirm-save',
      returnFocus: () => trigger,
      title: '保存对「售后」的修改吗？',
      description: '不保存的话，刚才的修改会丢失。',
      confirmLabel: '保存',
      alternative: { label: '不保存' },
      onConfirm: () => new Promise((resolve) => setTimeout(resolve, 900)),
    })
    if (!answer) result.set('留在这一页')
    else result.set(answer.action === 'confirm' ? '保存后离开' : '没保存就离开')
  }
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="demo-confirm-save-open" viewRef={(node) => (trigger = node)} onPress={() => void ask()}>离开这一页</Button>
      <Text testID="demo-confirm-save-result" class={`${TEXT_SIZE.small} text-muted-foreground`}>{result()}</Text>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab / ⇧Tab | 焦点在对话框内循环，不会走到底层页面（平台模态层） |
| Esc | 关闭（onClose("escape")），焦点在输入框里也一样；dismissible=false 时不关 |

## 无障碍

- role 默认 dialog；确认、警示用 alertdialog，读屏会立刻读出标题与说明。
- title 是读屏名，description 是读屏描述；自定义 header 时 title 仍要给。
- 关闭后焦点回到打开前有焦点的控件；要还给别处时传 returnFocus。
- 里面有输入框时，打开就进第一个；要进别的输入框，给那一个 autoFocus。没有输入框时焦点在对话框上，按 Tab 进第一个控件；confirmDialog 给了 destructive 的，焦点在「取消」上，按回车不会误执行；自己拼的危险确认，给「取消」加 autoFocus。手机上进输入框会顶起键盘，给了 autoFocus 才进。

## 该用 / 不该用

**该用**

- 按钮写动作与后果（「结束会话」而不是「确定」）
- 危险动作的确认按钮写 variant="primary" tone="destructive"
- 长表单给 width="lg"，正文自己滚
- 正文自带 ScrollArea 或虚拟列表时传 bodyScroll={false}，让它在页头和页脚之间独立滚动。
- 只要确认 / 取消、又没有按钮可挂（菜单栏命令、快捷键触发）时用 confirmDialog({ title, description, confirmLabel, destructive })：返回 Promise<boolean>，桌面是应用内确认框，手机退回系统确认框；宿主随 ContextMenuHost 挂在应用根。有按钮可挂时用 ConfirmPopover。
- 确认后要调接口时把请求放进 confirmDialog 的 onConfirm，不要等它返回 true 再发：失败时用户还在原处，可以直接重试。
- 几条记录用同一句话问（「删除这一条？」）时给 key（如 rule:12:delete），或把名字写进标题：请求没结束前再问同一个操作会直接按取消返回，问话相同就会被当成同一个。
- 多窗口应用在每个窗口的根写 <OverlayScope focused={focused}><Page /><ContextMenuHost /><ToastHost /></OverlayScope>，主窗口另加 main：确认框显示在最近聚焦的窗口，窗口关闭时没回答的 resolve false。等完请求才问的，先用 useOverlayWindow()（组件体）或 activeOverlayWindow()（事件处理函数）拿到窗口，再传给 window；和触发窗口无关的（登录过期）传 window: 'main'。

**不该用**

- 在标题前放图标（出错和提醒放正文里的 Alert，它自带状态图标；头像、标签这类内容用 header）
- 用对话框显示纯信息（用 toast 或页内提示）
- 对话框里再开对话框
- 提交中把取消和 Esc 锁住，除非这次提交停不下来（confirmDialog 的 onConfirm 就是这样：等到有结果为止）

## API

### Dialog

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` * | `boolean` | — | 开着吗（受控）。关闭时先播退场，播完才卸载 |
| `onClose` * | `(reason: DialogCloseReason) => void` | — | 用户想关：按了 Esc（`escape`）或点了遮罩（`backdrop`）。提交中也会来，中断这次提交再关 |
| `title` * | `string` | — | 标题，也是读屏名；给了 `header` 也要写 |
| `description` | `string` | — | 标题下一行说明，也是读屏的描述 |
| `icon` | `IconName` | — | 标题前的图标。对话框标题前不放图标（ADR 0121）：危险由红色的确认按钮交代，出错和提醒用正文里的 `Alert`，它自带状态图标； 标题旁真要放东西（对方头像、标签）时用 `header` 已弃用，直接去掉 |
| `tone` | `'neutral' \| 'warning' \| 'destructive' \| 'default'` | `'neutral'` | 只给 `icon` 上色，跟着弃用 已弃用，直接去掉；危险的确认按钮自己写 `variant="primary" tone="destructive"` |
| `width` | `'sm' \| 'md' \| 'lg' \| number` | `'md'` | 宽：sm 420（确认）、md 480（短表单）、lg 640（长表单、列表），或点数。窗口窄时留出两侧 16 再收窄 |
| `dismissible` | `boolean` | `true` | Esc 与点遮罩能不能关。只有发出去就停不下来的提交才给 false，这时取消按钮也一起禁掉 |
| `role` | `'dialog' \| 'alertdialog'` | `'dialog'` | 确认、警示类用 alertdialog，读屏会立刻读出标题与说明 |
| `header` | `JSX.Element` | — | 换掉默认的标题行（图标、标题、说明）：标题旁要放标签、翻页、倒计时，或关于面板这种居中排版时用 |
| `returnFocus` | `() => ViewRef \| undefined` | — | 关闭后把键盘焦点还给谁；不给时还给打开前有焦点的控件 |
| `footer` | `JSX.Element` | — | 底部按钮行，靠右排；先写取消，再写确认。不给就没有按钮行 |
| `footerHint` | `string` | — | 按钮行左侧的一句话，写「确认」为什么点不了：禁用的按钮不响应悬停，提示出不来，所以写在这里 |
| `bodyScroll` | `boolean` | `true` | 正文是否由对话框滚动。正文已经有自己的滚动容器时给 false，标题与按钮仍固定 |
| `testID` | `string` | — | 卡片的标识；报给读屏的那一层（对话框的角色在它上面）是 `<testID>-layer`，遮罩是 `<testID>-backdrop`，标题是 `<testID>-title`，按钮行左侧那句是 `<testID>-hint` |
| `children` | `JSX.Element` | — | 正文。窗口矮时只有它滚，标题与按钮行不动，还有内容的一边淡出 |

\* 必填

### DialogPanel

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `onClose` * | `(reason: DialogCloseReason) => void` | — | 用户想关：按了 Esc（`escape`）或点了遮罩（`backdrop`）。提交中也会来，中断这次提交再关 |
| `title` * | `string` | — | 标题，也是读屏名；给了 `header` 也要写 |
| `description` | `string` | — | 标题下一行说明，也是读屏的描述 |
| `icon` | `IconName` | — | 标题前的图标。对话框标题前不放图标（ADR 0121）：危险由红色的确认按钮交代，出错和提醒用正文里的 `Alert`，它自带状态图标； 标题旁真要放东西（对方头像、标签）时用 `header` 已弃用，直接去掉 |
| `tone` | `'neutral' \| 'warning' \| 'destructive' \| 'default'` | `'neutral'` | 只给 `icon` 上色，跟着弃用 已弃用，直接去掉；危险的确认按钮自己写 `variant="primary" tone="destructive"` |
| `width` | `'sm' \| 'md' \| 'lg' \| number` | `'md'` | 宽：sm 420（确认）、md 480（短表单）、lg 640（长表单、列表），或点数。窗口窄时留出两侧 16 再收窄 |
| `dismissible` | `boolean` | `true` | Esc 与点遮罩能不能关。只有发出去就停不下来的提交才给 false，这时取消按钮也一起禁掉 |
| `role` | `'dialog' \| 'alertdialog'` | `'dialog'` | 确认、警示类用 alertdialog，读屏会立刻读出标题与说明 |
| `header` | `JSX.Element` | — | 换掉默认的标题行（图标、标题、说明）：标题旁要放标签、翻页、倒计时，或关于面板这种居中排版时用 |
| `returnFocus` | `() => ViewRef \| undefined` | — | 关闭后把键盘焦点还给谁；不给时还给打开前有焦点的控件 |
| `footer` | `JSX.Element` | — | 底部按钮行，靠右排；先写取消，再写确认。不给就没有按钮行 |
| `footerHint` | `string` | — | 按钮行左侧的一句话，写「确认」为什么点不了：禁用的按钮不响应悬停，提示出不来，所以写在这里 |
| `bodyScroll` | `boolean` | `true` | 正文是否由对话框滚动。正文已经有自己的滚动容器时给 false，标题与按钮仍固定 |
| `testID` | `string` | — | 卡片的标识；报给读屏的那一层（对话框的角色在它上面）是 `<testID>-layer`，遮罩是 `<testID>-backdrop`，标题是 `<testID>-title`，按钮行左侧那句是 `<testID>-hint` |
| `children` | `JSX.Element` | — | 正文。窗口矮时只有它滚，标题与按钮行不动，还有内容的一边淡出 |
| `leave` | `Leave` | — | 外层 `Presence` 给的退场句柄，关闭时播完退场再卸载 |

\* 必填

### OverlayScope

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `main` | `boolean` | — | 主窗口的根用它，默认 false。主窗口的宿主一直在，只是登记指针进出 |
| `focused` | `() => boolean` | — | 本窗口是否有键盘焦点（`() => win.state()?.focused !== false`），确认框和提示据此选窗口；不传时沿用外层已提供的 |
| `onFocusRequest` | `() => void` | — | 右键没聚焦的窗口时调用，让这个窗口聚焦（`win.focus()`），菜单才收得到键盘 |
| `class` | `string` | `'flex-1'` | 根节点的布局类，不给时是 `flex-1` |
| `testID` | `string` | — | 测试用的标识 |
| `children` | `JSX.Element` | — | 窗口的内容；同时放一个 `ContextMenuHost`，要在本窗口出提示再放一个 `ToastHost` |

\* 必填

## 相关

- 底部面板 TouchSheet（touch-sheet）
- 按钮 Button（button）
- 表单字段 Field（field）
- 通知 Toast（toast）
