# 对话框 Dialog

> 要用户做决定或填一段表单时打断当前操作。居中卡片 + 遮罩；标题、说明、可滚动正文、底部按钮行。

状态：stable，组件：Dialog、DialogPanel、OverlayScope

## 引入

```tsx
import { Dialog, DialogPanel, OverlayScope } from 'nacre-ui'
```

## 确认型

结束、删除这类不可撤销的动作：alertdialog + 警示图标，确认按钮用 tone="destructive" 红底并写清后果。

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
        icon="warning"
        tone="warning"
        title="还没写小记，确定结束会话吗？"
        description="结束后客户需要重新发起会话。"
        footer={
          <>
            <Button onPress={() => open.set(false)}>取消</Button>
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

第一个字段 autoFocus，打开就能输入；提交按钮在必填项没填时禁用，原因写在 footerHint；提交中 dismissible=false，Esc 与遮罩都不关。

手机：第一个字段自动聚焦并弹出键盘；必填项没填时提交按钮禁用，原因写在按钮上方；提交中点遮罩不关。

```tsx
import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Dialog, Field, TextField, toast } from 'nacre-ui'

export function DialogForm() {
  const open = signal(false)
  const reason = signal('')
  const busy = signal(false)
  let trigger: ViewRef | undefined
  const submit = () => {
    busy.set(true)
    setTimeout(() => {
      busy.set(false)
      open.set(false)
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
        onClose={() => open.set(false)}
        returnFocus={() => trigger}
        dismissible={!busy()}
        title="转派客诉"
        description="转给其他坐席处理，原处理人会收到通知。"
        footerHint={reason().trim() ? undefined : '请填写转派原因'}
        footer={
          <>
            <Button size="md" disabled={busy()} onPress={() => open.set(false)}>
              取消
            </Button>
            <Button size="md" variant="primary" loading={busy()} disabled={!reason().trim()} onPress={submit}>
              转派
            </Button>
          </>
        }
      >
        <Field label="原因" required>
          <TextField multiline rows={4} maxLength={200} counter autoFocus value={reason()} onChange={(v) => reason.set(v)} accessibilityLabel="原因" />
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
      <Button testID="demo-dialog-panel-open" variant="destructive" viewRef={(node) => (trigger = node)} onPress={() => doomed.set('常用回复 A')}>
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
            icon="trash"
            tone="destructive"
            title="删除这条常用回复？"
            description={name()}
            footer={
              <>
                <Button onPress={() => doomed.set(null)}>取消</Button>
                <Button variant="destructive" onPress={() => doomed.set(null)}>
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
import { Button, TEXT_SIZE, confirmDialog } from 'nacre-ui'

export function ConfirmDialogRequest() {
  const result = signal('')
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
      <Button testID="demo-confirm-request-open" onPress={() => void ask()}>删除标签</Button>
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
import { Button, TEXT_SIZE, confirmDialog } from 'nacre-ui'

export function ConfirmDialogAlternative() {
  const result = signal('')
  const ask = async () => {
    const answer = await confirmDialog({
      testID: 'demo-confirm-save',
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
      <Button testID="demo-confirm-save-open" onPress={() => void ask()}>离开这一页</Button>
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
- 表单型给第一个字段 autoFocus；不给时打开后焦点在对话框上，按 Tab 进第一个控件。

## 该用 / 不该用

**该用**

- 按钮写动作与后果（「结束会话」而不是「确定」）
- 危险动作用 destructive 主按钮
- 长表单给 width="lg"，正文自己滚
- 正文自带 ScrollArea 或虚拟列表时传 bodyScroll={false}，让它在页头和页脚之间独立滚动。
- 只要确认 / 取消、又没有按钮可挂（菜单栏命令、快捷键触发）时用 confirmDialog({ title, description, confirmLabel, destructive })：返回 Promise<boolean>，桌面是应用内确认框，手机退回系统确认框；宿主随 ContextMenuHost 挂在应用根。有按钮可挂时用 ConfirmPopover。
- 确认后要调接口时把请求放进 confirmDialog 的 onConfirm，不要等它返回 true 再发：失败时用户还在原处，可以直接重试。
- 几条记录用同一句话问（「删除这一条？」）时给 key（如 rule:12:delete），或把名字写进标题：请求没结束前再问同一个操作会直接按取消返回，问话相同就会被当成同一个。
- 多窗口应用在每个窗口的根包一层 OverlayScope，里面各放一个 ContextMenuHost：确认框显示在最近聚焦的窗口，窗口关闭时没回答的 resolve false。等完请求才问的，先用 useOverlayWindow()（组件体）或 activeOverlayWindow()（事件处理函数）拿到窗口，再传给 window；和触发窗口无关的（登录过期）传 window: 'main'。

**不该用**

- 用对话框显示纯信息（用 toast 或页内提示）
- 对话框里再开对话框
- 提交中还允许关闭

## API

### Dialog

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` * | `boolean` | — | 开着吗（受控）。关闭时先播退场（卡片 popOut + 遮罩淡出），播完才卸载 |
| `onClose` * | `(reason: DialogCloseReason) => void` | — | 用户想关（Esc、点遮罩）；`dismissible` 为 false 时不会调用（提交中不可关） |
| `title` * | `string` | — |  |
| `description` | `string` | — | 标题下一行说明（12 muted），也是读屏的描述 |
| `icon` | `IconName` | — | 标题前的图标（确认型弹窗的警示）；颜色跟 tone |
| `tone` | `'default' \| 'warning' \| 'destructive'` | — | 图标语义色：warning 黄、destructive 红；默认 foreground |
| `width` | `'sm' \| 'md' \| 'lg' \| number` | — | 宽：sm 420（确认）、md 480（默认，短表单）、lg 640（长表单、列表）；或点数 |
| `dismissible` | `boolean` | — | 默认 true；提交中给 false：Esc 与遮罩不关 |
| `role` | `'dialog' \| 'alertdialog'` | — | 确认、警示类用 alertdialog（读屏会立刻读出标题与说明） |
| `header` | `JSX.Element` | — | 换掉默认的标题行（图标 + 标题 + 说明）：标题旁要放标签、翻页、倒计时这类东西时用；`title` 仍是读屏名。 关于面板这种居中排版也用它 |
| `returnFocus` | `() => ViewRef \| undefined` | — | 关闭后把键盘焦点还给谁；不给时还给打开前有焦点的视图（平台的模态层自己还） |
| `footer` | `JSX.Element` | — | 底部按钮行（右对齐）；不给就没有按钮行 |
| `footerHint` | `string` | — | 按钮行左侧的一句话（「确认」点不了的原因）：禁用按钮的悬停提示键盘和手机都看不到，所以写在这里 |
| `bodyScroll` | `boolean` | — | 正文是否由对话框滚动，默认 true。正文已经有自己的滚动容器时传 false，标题与按钮仍固定。 |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — | 正文：放在可滚动区里（窗口矮时只滚正文，标题与按钮行不动），边缘渐隐 |

\* 必填

### DialogPanel

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `onClose` * | `(reason: DialogCloseReason) => void` | — | 用户想关（Esc、点遮罩）；`dismissible` 为 false 时不会调用（提交中不可关） |
| `title` * | `string` | — |  |
| `description` | `string` | — | 标题下一行说明（12 muted），也是读屏的描述 |
| `icon` | `IconName` | — | 标题前的图标（确认型弹窗的警示）；颜色跟 tone |
| `tone` | `'default' \| 'warning' \| 'destructive'` | — | 图标语义色：warning 黄、destructive 红；默认 foreground |
| `width` | `'sm' \| 'md' \| 'lg' \| number` | — | 宽：sm 420（确认）、md 480（默认，短表单）、lg 640（长表单、列表）；或点数 |
| `dismissible` | `boolean` | — | 默认 true；提交中给 false：Esc 与遮罩不关 |
| `role` | `'dialog' \| 'alertdialog'` | — | 确认、警示类用 alertdialog（读屏会立刻读出标题与说明） |
| `header` | `JSX.Element` | — | 换掉默认的标题行（图标 + 标题 + 说明）：标题旁要放标签、翻页、倒计时这类东西时用；`title` 仍是读屏名。 关于面板这种居中排版也用它 |
| `returnFocus` | `() => ViewRef \| undefined` | — | 关闭后把键盘焦点还给谁；不给时还给打开前有焦点的视图（平台的模态层自己还） |
| `footer` | `JSX.Element` | — | 底部按钮行（右对齐）；不给就没有按钮行 |
| `footerHint` | `string` | — | 按钮行左侧的一句话（「确认」点不了的原因）：禁用按钮的悬停提示键盘和手机都看不到，所以写在这里 |
| `bodyScroll` | `boolean` | — | 正文是否由对话框滚动，默认 true。正文已经有自己的滚动容器时传 false，标题与按钮仍固定。 |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — | 正文：放在可滚动区里（窗口矮时只滚正文，标题与按钮行不动），边缘渐隐 |
| `leave` | `Leave` | — | 外层 Presence 给的退场句柄：调用方自己用 Presence 挂载时传（值在关闭期间仍要显示的场景） |

\* 必填

### OverlayScope

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `main` | `boolean` | — | 主窗口的根用它，默认 false。主窗口的宿主一直在，只是登记指针进出 |
| `focused` | `() => boolean` | — | 本窗口是否有键盘焦点（`() => win.state()?.focused !== false`），确认框和提示据此选窗口；不传时沿用外层已提供的 |
| `onFocusRequest` | `() => void` | — | 右键没聚焦的窗口时调用，让这个窗口聚焦（`win.focus()`），菜单才收得到键盘 |
| `class` | `string` | `'flex-1'` |  |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — | 窗口的内容；同时放一个 `ContextMenuHost`，要在本窗口出提示再放一个 `ToastHost` |

\* 必填

## 相关

- 底部面板 TouchSheet（touch-sheet）
- 按钮 Button（button）
- 表单字段 Field（field）
- 通知 Toast（toast）
