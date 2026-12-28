# Dialog

> Interrupts the current task when the user has to decide or fill in a short form. A centered card over a scrim: title, description, scrolling body and a row of buttons.

Status: stable, Components: Dialog, DialogPanel, OverlayScope

## Import

```tsx
import { Dialog, DialogPanel, OverlayScope } from 'nacre-ui'
```

## Confirmation

For actions that cannot be undone (ending, deleting): alertdialog with a warning icon, and a red tone="destructive" confirm button that names the outcome.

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
        End chat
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
        title="No summary yet. End the chat anyway?"
        description="The customer will have to start a new chat."
        footer={
          <>
            <Button onPress={() => open.set(false)}>Cancel</Button>
            <Button variant="primary" tone="destructive" onPress={() => open.set(false)}>
              End chat
            </Button>
          </>
        }
      />
    </>
  )
}
```

## Examples

### Form

The first field has autoFocus, so typing starts at once; the submit button is disabled until the required field is filled, with the reason in footerHint; while submitting dismissible is false, so neither Escape nor the scrim closes it.

Phone: The first field takes focus and raises the keyboard; submit stays disabled until required fields are filled, with the reason shown above the buttons; while submitting, tapping the scrim does not close it.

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
      toast.show({ tone: 'success', message: 'Reassigned' })
    }, 900)
  }
  return (
    <>
      <Button testID="demo-dialog-form-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>
        Reassign complaint
      </Button>
      <Dialog
        testID="demo-dialog-form"
        open={open()}
        onClose={() => open.set(false)}
        returnFocus={() => trigger}
        dismissible={!busy()}
        title="Reassign complaint"
        description="Hand it to another agent; the current owner is notified."
        footerHint={reason().trim() ? undefined : 'Give a reason to reassign'}
        footer={
          <>
            <Button size="md" disabled={busy()} onPress={() => open.set(false)}>
              Cancel
            </Button>
            <Button size="md" variant="primary" loading={busy()} disabled={!reason().trim()} onPress={submit}>
              Reassign
            </Button>
          </>
        }
      >
        <Field label="Reason" required>
          <TextField multiline rows={4} maxLength={200} counter autoFocus value={reason()} onChange={(v) => reason.set(v)} accessibilityLabel="Reason" />
        </Field>
      </Dialog>
    </>
  )
}
```

### DialogPanel

When the caller mounts it with its own Presence, use DialogPanel: the value it shows (the name here) stays during the closing animation.

```tsx
import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, DialogPanel, Presence } from 'nacre-ui'

export function DialogWithPresence() {
  const doomed = signal<string | null>(null)
  let trigger: ViewRef | undefined
  return (
    <>
      <Button testID="demo-dialog-panel-open" variant="destructive" viewRef={(node) => (trigger = node)} onPress={() => doomed.set('Quick reply A')}>
        Delete quick reply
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
            title="Delete this quick reply?"
            description={name()}
            footer={
              <>
                <Button onPress={() => doomed.set(null)}>Cancel</Button>
                <Button variant="destructive" onPress={() => doomed.set(null)}>
                  Delete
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

### Waiting for a request

Give confirmDialog an onConfirm: the confirm button spins, and Cancel, Escape and the scrim do nothing until it settles. The dialog closes only on success. If it throws, the dialog stays and shows the reason errorText returns, so the user can retry or cancel. checkbox adds a checkbox under the text and reports its state on confirm. Here the first attempt fails and the second succeeds.

Phone: Phones use the system alert: no spinner, and a failure shows the alert again with the reason. It has no room for a checkbox, so checked is always false; use a bottom sheet when you need one.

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
    setTimeout(() => failed ? reject(new Error('3 chats still use this tag. Try again shortly.')) : resolve(), 900)
  })
  const ask = async () => {
    const answer = await confirmDialog({
      testID: 'demo-confirm-request',
      title: 'Delete the “After-sales” tag?',
      description: 'It is removed from every chat that uses it.',
      confirmLabel: 'Delete',
      destructive: true,
      checkbox: { label: 'Also delete automation rules that use it' },
      onConfirm: remove,
      errorText: (error) => (error as Error).message,
    })
    if (!answer) result.set('Not deleted')
    else result.set(answer.checked ? 'Deleted the tag and its rules' : 'Deleted the tag only')
  }
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="demo-confirm-request-open" onPress={() => void ask()}>Delete tag</Button>
      <Text testID="demo-confirm-request-result" class={`${TEXT_SIZE.small} text-muted-foreground`}>{result()}</Text>
    </View>
  )
}
```

### Save, Don’t save, Cancel

alternative is a third button at the far left, apart from Cancel and Confirm. It closes at once without waiting. With alternative or checkbox the promise resolves to { action, checked }, or null when cancelled; without them it still resolves to a boolean.

Phone: The system alert lists the three buttons in order and resolves to the same values as on desktop.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, TEXT_SIZE, confirmDialog } from 'nacre-ui'

export function ConfirmDialogAlternative() {
  const result = signal('')
  const ask = async () => {
    const answer = await confirmDialog({
      testID: 'demo-confirm-save',
      title: 'Save changes to “After-sales”?',
      description: 'Your changes are lost if you don’t save them.',
      confirmLabel: 'Save',
      alternative: { label: 'Don’t save' },
      onConfirm: () => new Promise((resolve) => setTimeout(resolve, 900)),
    })
    if (!answer) result.set('Stayed on the page')
    else result.set(answer.action === 'confirm' ? 'Saved and left' : 'Left without saving')
  }
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="demo-confirm-save-open" onPress={() => void ask()}>Leave this page</Button>
      <Text testID="demo-confirm-save-result" class={`${TEXT_SIZE.small} text-muted-foreground`}>{result()}</Text>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab / ⇧Tab | Focus moves within the dialog and never reaches the page under it (the platform’s modal layer) |
| Esc | Close (onClose("escape")), from inside a text field too; not while dismissible is false |

## Accessibility

- role defaults to dialog; confirmations and warnings use alertdialog, which screen readers announce with its title and description at once.
- title is the accessible name and description the accessible description; with a custom header, still pass title.
- On close the focus goes back to the control focused before it opened; pass returnFocus to send it elsewhere.
- Give a form’s first field autoFocus; without it the focus starts on the dialog and Tab enters its first control.

## Do / Don’t

**Do**

- Name the action and its outcome on the button (“End chat”, not “OK”)
- Use a destructive primary button for dangerous actions
- Give long forms width="lg" and let the body scroll
- Pass bodyScroll={false} when a ScrollArea or virtual list in the body handles scrolling between the fixed header and footer.
- For a plain confirm or cancel with no button to anchor to (a menu bar command or a shortcut), call confirmDialog({ title, description, confirmLabel, destructive }): it returns Promise<boolean>, shows an in-app dialog on desktop and falls back to the system alert on phones; its host comes with ContextMenuHost at the app root. When there is a button, use ConfirmPopover.
- Put the request in confirmDialog’s onConfirm rather than sending it after the promise resolves: when it fails the user is still there and can retry.
- When several records share the same wording (“Delete this item?”), pass key (such as rule:12:delete) or put the name in the title. Until a request settles, asking for the same operation again resolves as cancelled, and identical wording counts as the same operation.
- In an app with several windows, wrap the root of each window in OverlayScope with its own ContextMenuHost: confirmations show in the most recently focused window and resolve to false when that window closes. To ask after a request, get the window first with useOverlayWindow() (component body) or activeOverlayWindow() (event handler) and pass it as window; pass window: 'main' for questions unrelated to the triggering window, such as an expired session.

**Don’t**

- Use a dialog for plain information (use a toast or an inline note)
- Open a dialog from a dialog
- Allow closing while submitting

## API

### Dialog

| Prop | Type | Default | Description |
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
| `bodyScroll` | `boolean` | — | The dialog scrolls its body by default. Set to false when a scroll area or virtual list inside the body owns the viewport. |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — | 正文：放在可滚动区里（窗口矮时只滚正文，标题与按钮行不动），边缘渐隐 |

\* required

### DialogPanel

| Prop | Type | Default | Description |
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
| `bodyScroll` | `boolean` | — | The panel scrolls its body by default. Set to false when a scroll area or virtual list inside the body owns the viewport. |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — | 正文：放在可滚动区里（窗口矮时只滚正文，标题与按钮行不动），边缘渐隐 |
| `leave` | `Leave` | — | 外层 Presence 给的退场句柄：调用方自己用 Presence 挂载时传（值在关闭期间仍要显示的场景） |

\* required

### OverlayScope

| Prop | Type | Default | Description |
|---|---|---|---|
| `main` | `boolean` | — | 主窗口的根用它，默认 false。主窗口的宿主一直在，只是登记指针进出 |
| `focused` | `() => boolean` | — | 本窗口是否有键盘焦点（`() => win.state()?.focused !== false`），确认框和提示据此选窗口；不传时沿用外层已提供的 |
| `onFocusRequest` | `() => void` | — | 右键没聚焦的窗口时调用，让这个窗口聚焦（`win.focus()`），菜单才收得到键盘 |
| `class` | `string` | `'flex-1'` |  |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — | 窗口的内容；同时放一个 `ContextMenuHost`，要在本窗口出提示再放一个 `ToastHost` |

\* required

## Related

- Bottom sheet TouchSheet (touch-sheet)
- Button (button)
- Field (field)
- Toast (toast)
