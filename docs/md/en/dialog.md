# Dialog

> Interrupts the current task when the user has to decide or fill in a short form. A centered card over a scrim: title, description, scrolling body and a row of buttons.

Status: stable, Components: Dialog, DialogPanel, OverlayScope

## Import

```tsx
import { Dialog, DialogPanel, OverlayScope } from 'nacre-ui'
```

## Confirmation

For actions that cannot be undone (ending, deleting): alertdialog with a red tone="destructive" confirm button that names the outcome. No icon before the title: the red button carries the danger.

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
        title="No summary yet. End the chat anyway?"
        description="The customer will have to start a new chat."
        footer={
          <>
            <Button autoFocus onPress={() => open.set(false)}>Cancel</Button>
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

Focus starts in the first field, so typing starts at once; the submit button is disabled until the required field is filled, with the reason in footerHint; while submitting the button spins, and Cancel, Escape and the scrim still close the dialog, with onClose stopping the request. Only when a sent request can’t be stopped, pass dismissible={false} and disable Cancel.

Phone: The first field takes focus and raises the keyboard; submit stays disabled until required fields are filled, with the reason shown above the buttons; you can still cancel while submitting, which stops the request.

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
        onClose={close}
        returnFocus={() => trigger}
        title="Reassign complaint"
        description="Hand it to another agent; the current owner is notified."
        footerHint={reason().trim() ? undefined : 'Give a reason to reassign'}
        footer={
          <>
            <Button testID="demo-dialog-form-cancel" size="md" onPress={close}>
              Cancel
            </Button>
            <Button testID="demo-dialog-form-submit" size="md" variant="primary" loading={busy()} disabled={!reason().trim()} onPress={submit}>
              Reassign
            </Button>
          </>
        }
      >
        <Field label="Reason" required>
          <TextField testID="demo-dialog-form-reason" size="md" multiline rows={4} maxLength={200} counter autoFocus value={reason()} onChange={(v) => reason.set(v)} accessibilityLabel="Reason" />
        </Field>
      </Dialog>
    </>
  )
}
```

### Long content

The body scrolls while the title and buttons stay put; give long forms width="lg". A dialog is at most 85% of the window height.

```tsx
import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Dialog, Field, TextField } from 'nacre-ui'

export function DialogLong() {
  const open = signal(false)
  let trigger: ViewRef | undefined
  const fields = [
    { label: 'Customer name', value: 'Chen Zhiyuan' },
    { label: 'Customer ID', value: 'H10023456' },
    { label: 'Phone', value: '+852 6123 4567' },
    { label: 'Category', value: 'Withdrawal / Not received' },
    { label: 'Amount', value: 'HKD 12,800.00' },
    { label: 'Bank receipt number', value: 'FT25122400817' },
  ]
  return (
    <>
      <Button testID="demo-dialog-long-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>
        New ticket
      </Button>
      <Dialog
        testID="demo-dialog-long"
        open={open()}
        onClose={() => open.set(false)}
        returnFocus={() => trigger}
        width="lg"
        title="New ticket"
        footer={
          <>
            <Button size="md" onPress={() => open.set(false)}>Cancel</Button>
            <Button size="md" variant="primary" onPress={() => open.set(false)}>Create</Button>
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
        <Field label="Description" required>
          <TextField size="md" multiline rows={6} maxLength={500} counter defaultValue="The customer withdrew on December 24. The bank shows it as sent, but it has not arrived." accessibilityLabel="Description" />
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
      <Button testID="demo-dialog-panel-open" tone="destructive" viewRef={(node) => (trigger = node)} onPress={() => doomed.set('Quick reply A')}>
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
            title="Delete this quick reply?"
            description={name()}
            footer={
              <>
                <Button autoFocus onPress={() => doomed.set(null)}>Cancel</Button>
                <Button variant="primary" tone="destructive" onPress={() => doomed.set(null)}>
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
    setTimeout(() => failed ? reject(new Error('3 chats still use this tag. Try again shortly.')) : resolve(), 900)
  })
  const ask = async () => {
    const answer = await confirmDialog({
      testID: 'demo-confirm-request',
      returnFocus: () => trigger,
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
      <Button testID="demo-confirm-request-open" viewRef={(node) => (trigger = node)} onPress={() => void ask()}>Delete tag</Button>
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
import type { ViewRef } from 'nsh'
import { Button, TEXT_SIZE, confirmDialog } from 'nacre-ui'

export function ConfirmDialogAlternative() {
  const result = signal('')
  let trigger: ViewRef | undefined
  const ask = async () => {
    const answer = await confirmDialog({
      testID: 'demo-confirm-save',
      returnFocus: () => trigger,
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
      <Button testID="demo-confirm-save-open" viewRef={(node) => (trigger = node)} onPress={() => void ask()}>Leave this page</Button>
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
- With text fields inside, focus starts in the first one; give another field autoFocus to start there. Without a field it starts on the dialog and Tab enters the first control; confirmDialog with destructive starts on Cancel, so Enter does not run the action; in a dangerous confirmation you build yourself, set autoFocus on Cancel. On phones a field raises the keyboard, so only autoFocus moves focus there.

## Do / Don’t

**Do**

- Name the action and its outcome on the button (“End chat”, not “OK”)
- Write variant="primary" tone="destructive" on the confirm button of a dangerous action
- Give long forms width="lg" and let the body scroll
- Pass bodyScroll={false} when a ScrollArea or virtual list in the body handles scrolling between the fixed header and footer.
- For a plain confirm or cancel with no button to anchor to (a menu bar command or a shortcut), call confirmDialog({ title, description, confirmLabel, destructive }): it returns Promise<boolean>, shows an in-app dialog on desktop and falls back to the system alert on phones; its host comes with ContextMenuHost at the app root. When there is a button, use ConfirmPopover.
- Put the request in confirmDialog’s onConfirm rather than sending it after the promise resolves: when it fails the user is still there and can retry.
- When several records share the same wording (“Delete this item?”), pass key (such as rule:12:delete) or put the name in the title. Until a request settles, asking for the same operation again resolves as cancelled, and identical wording counts as the same operation.
- In an app with several windows, write <OverlayScope focused={focused}><Page /><ContextMenuHost /><ToastHost /></OverlayScope> at the root of each window, adding main on the main one: confirmations show in the most recently focused window and resolve to false when that window closes. To ask after a request, get the window first with useOverlayWindow() (component body) or activeOverlayWindow() (event handler) and pass it as window; pass window: 'main' for questions unrelated to the triggering window, such as an expired session.

**Don’t**

- Put an icon before the title (put errors and warnings in an Alert in the body, which brings its own status icon; use header for an avatar or a tag)
- Use a dialog for plain information (use a toast or an inline note)
- Open a dialog from a dialog
- Lock Cancel and Escape while submitting, unless the request can’t be stopped (confirmDialog’s onConfirm works that way and waits for the result)

## API

### Dialog

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — | Whether it is open (controlled). On close, the exit plays first and it unmounts afterwards. |
| `onClose` * | `(reason: DialogCloseReason) => void` | — | The user wants to close: pressed Esc (`escape`) or the backdrop (`backdrop`). It also fires while submitting; abort the submission before closing. |
| `title` * | `string` | — | Title, also used as the accessible name. Provide it even when `header` is given. |
| `description` | `string` | — | Description line under the title, also the screen reader description. |
| `icon` | `IconName` | — | Deprecated. Icon before the title. Deprecated: dialogs have no icon before the title; just remove it. The red confirm button carries the danger, errors and warnings go in an `Alert` in the body, which brings its own status icon, and an avatar or a tag goes in `header`. |
| `tone` | `'neutral' \| 'warning' \| 'destructive' \| 'default'` | `'neutral'` | Deprecated. Colors `icon` only and is deprecated with it; just remove it. Write `variant="primary" tone="destructive"` on a dangerous confirm button yourself. |
| `width` | `'sm' \| 'md' \| 'lg' \| number` | `'md'` | Width: sm 420 (confirmation), md 480 (short forms), lg 640 (long forms, lists), or a number of points. In a narrow window it shrinks, leaving 16 on each side. |
| `dismissible` | `boolean` | `true` | Whether Esc and pressing the backdrop can close it. Pass false only for a submission that cannot be stopped once sent, and disable the cancel button too. |
| `role` | `'dialog' \| 'alertdialog'` | `'dialog'` | Use alertdialog for confirmations and warnings, so the screen reader reads the title and description at once. |
| `header` | `JSX.Element` | — | Replace the default title row (icon, title, description): use it to put a tag, paging or a countdown next to the title, or for a centered layout such as an About panel. |
| `returnFocus` | `() => ViewRef \| undefined` | — | Who gets keyboard focus back after closing. Without it, focus returns to the control that had it before opening. |
| `footer` | `JSX.Element` | — | Bottom button row, aligned to the right. Put Cancel first, then confirm. There is no button row without it. |
| `footerHint` | `string` | — | A line at the left of the button row that says why confirm cannot be pressed: a disabled button does not respond to hover, so a tooltip cannot appear, and the reason goes here. |
| `bodyScroll` | `boolean` | `true` | The dialog scrolls its body by default. Set to false when a scroll area or virtual list inside the body owns the viewport. |
| `testID` | `string` | — | Identifier of the card. The backdrop is `<testID>-backdrop`, the title is `<testID>-title` and the line at the left of the button row is `<testID>-hint`. |
| `children` | `JSX.Element` | — | Body. In a short window only the body scrolls; the title and button row stay put, and the side with more content fades out. |

\* required

### DialogPanel

| Prop | Type | Default | Description |
|---|---|---|---|
| `onClose` * | `(reason: DialogCloseReason) => void` | — | The user wants to close: pressed Esc (`escape`) or the backdrop (`backdrop`). It also fires while submitting; abort the submission before closing. |
| `title` * | `string` | — | Title, also used as the accessible name. Provide it even when `header` is given. |
| `description` | `string` | — | Description line under the title, also the screen reader description. |
| `icon` | `IconName` | — | Deprecated. Icon before the title. Deprecated: dialogs have no icon before the title; just remove it. The red confirm button carries the danger, errors and warnings go in an `Alert` in the body, which brings its own status icon, and an avatar or a tag goes in `header`. |
| `tone` | `'neutral' \| 'warning' \| 'destructive' \| 'default'` | `'neutral'` | Deprecated. Colors `icon` only and is deprecated with it; just remove it. Write `variant="primary" tone="destructive"` on a dangerous confirm button yourself. |
| `width` | `'sm' \| 'md' \| 'lg' \| number` | `'md'` | Width: sm 420 (confirmation), md 480 (short forms), lg 640 (long forms, lists), or a number of points. In a narrow window it shrinks, leaving 16 on each side. |
| `dismissible` | `boolean` | `true` | Whether Esc and pressing the backdrop can close it. Pass false only for a submission that cannot be stopped once sent, and disable the cancel button too. |
| `role` | `'dialog' \| 'alertdialog'` | `'dialog'` | Use alertdialog for confirmations and warnings, so the screen reader reads the title and description at once. |
| `header` | `JSX.Element` | — | Replace the default title row (icon, title, description): use it to put a tag, paging or a countdown next to the title, or for a centered layout such as an About panel. |
| `returnFocus` | `() => ViewRef \| undefined` | — | Who gets keyboard focus back after closing. Without it, focus returns to the control that had it before opening. |
| `footer` | `JSX.Element` | — | Bottom button row, aligned to the right. Put Cancel first, then confirm. There is no button row without it. |
| `footerHint` | `string` | — | A line at the left of the button row that says why confirm cannot be pressed: a disabled button does not respond to hover, so a tooltip cannot appear, and the reason goes here. |
| `bodyScroll` | `boolean` | `true` | The panel scrolls its body by default. Set to false when a scroll area or virtual list inside the body owns the viewport. |
| `testID` | `string` | — | Identifier of the card. The backdrop is `<testID>-backdrop`, the title is `<testID>-title` and the line at the left of the button row is `<testID>-hint`. |
| `children` | `JSX.Element` | — | Body. In a short window only the body scrolls; the title and button row stay put, and the side with more content fades out. |
| `leave` | `Leave` | — | Exit handle from the outer `Presence`: on close, the exit plays before unmounting. |

\* required

### OverlayScope

| Prop | Type | Default | Description |
|---|---|---|---|
| `main` | `boolean` | — | Use it on the root of the main window. Defaults to false. The main window’s host is always present and only records the pointer entering and leaving. |
| `focused` | `() => boolean` | — | Whether this window has keyboard focus (`() => win.state()?.focused !== false`). Confirm dialogs and toasts choose their window by it. When omitted, the one already provided by an outer layer is used. |
| `onFocusRequest` | `() => void` | — | Called when a window without focus is right-clicked, so it can take focus (`win.focus()`) and the menu can receive the keyboard. |
| `class` | `string` | `'flex-1'` | Layout classes for the root. Defaults to `flex-1`. |
| `testID` | `string` | — | Test identifier. |
| `children` | `JSX.Element` | — | Contents of the window. Also place a `ContextMenuHost`, and a `ToastHost` if toasts should appear in this window. |

\* required

## Related

- Bottom sheet TouchSheet (touch-sheet)
- Button (button)
- Field (field)
- Toast (toast)
