# Toast

> A light notice for action results and errors that doesn’t interrupt work: call toast.show({ tone, message, … }) from anywhere, and mount <ToastHost /> once at the app root to draw it (top center of the window, 356 wide, or up to 480 to fit its content when it has an action and the window is at least 1440 wide; up to 3 stacked, 4 seconds by default and 10 for errors or toasts with an action, timer paused on hover or while keyboard focus is inside). Touch devices follow other rules: success is not shown by default (pass essential: true when the result can’t be seen on screen; it becomes a pill under the status bar for 2 seconds), and destructive / warning become sticky banners with no timer, closed by hand or replaced by the same key.

> Phone: Light feedback for results and errors: on phones success toasts are skipped unless essential, and warnings and errors appear as a banner below the navigation bar.

Status: stable, Components: ToastHost, ToastLayer

## Import

```tsx
import { ToastHost, ToastLayer } from 'nacre-ui'
```

## Usage

toast.show shows one toast; tone defaults to info (the old kind parameter still works, with error meaning destructive). Mount ToastHost once at the app root (the app this page runs in already has it).

```tsx
import { Button, toast, TOUCH } from 'nacre-ui'

export function ToastUsage() {
  return (
    <Button onPress={() => toast.show({ tone: 'success', message: 'Saved', essential: TOUCH })}>
      Save
    </Button>
  )
}
```

## Examples

### Four tones

info / success / warning / destructive, told apart by icon and color: error is an exclamation mark in a circle, warning a triangle; warnings and errors have a close button.

```tsx
import { View } from 'nsh'
import { Button, toast, TOUCH } from 'nacre-ui'

export function ToastTones() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button variant="outline" onPress={() => toast.show({ message: 'Chat link copied' })}>Info</Button>
      <Button variant="outline" onPress={() => toast.show({ tone: 'success', message: 'Transferred to Chen Zhiyuan', essential: TOUCH })}>Success</Button>
      <Button variant="outline" onPress={() => toast.show({ tone: 'warning', message: 'The customer is offline; the message will be delivered when they’re back online' })}>Warning</Button>
      <Button variant="outline" onPress={() => toast.show({ tone: 'destructive', message: 'Failed to send. Check your network.' })}>Error</Button>
    </View>
  )
}
```

### With an action

action adds a button (“Retry”) that runs and dismisses the toast; toasts with an action can be closed manually.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, toast, TEXT_SIZE } from 'nacre-ui'

export function ToastRetry() {
  const attempts = signal(0)
  const send = () => {
    attempts.update((n) => n + 1)
    toast.show({ tone: 'destructive', message: 'Network error. The message wasn’t sent.', action: { label: 'Retry', onPress: send } })
  }
  return (
    <View class="flex-row items-center gap-3">
      <Button variant="outline" onPress={send}>Send message</Button>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`Attempts: ${attempts()}`}</Text>
    </View>
  )
}
```

### Description and deduplication

description is a second line (up to 3 lines); a toast with the same key replaces the one still showing instead of stacking another, which suits repeated request errors; call toast.dismiss(key) (or pass a toast id) to dismiss it once the problem is solved; duration changes how long it stays.

```tsx
import { Button, toast } from 'nacre-ui'

export function ToastKeyed() {
  return (
    <Button
      variant="outline"
      onPress={() =>
        toast.show({
          tone: 'destructive',
          key: 'customer-profile-error',
          message: 'Failed to load customer profile',
          description: 'The service is temporarily unavailable. Try again later; if it keeps failing, contact your administrator.',
          duration: 10000,
        })
      }
    >
      Load customer profile
    </Button>
  )
}
```

### Three at once

New toasts go below the others, three at most. A fourth removes the oldest one that has neither the pointer nor keyboard focus on it. A description over 3 lines is cut off; hover it to read the rest.

```tsx
import { Button, toast, TOUCH } from 'nacre-ui'

export function ToastStacked() {
  const retry = () => toast.show({ tone: 'success', message: 'Li Wenjing’s chat was transferred to HK Account Opening', essential: TOUCH })
  const transfer = () => {
    toast.show({ tone: 'success', message: 'Chen Zhiyuan’s chat was transferred to HK Account Opening', essential: TOUCH })
    toast.show({ tone: 'warning', message: 'Zhou Kexin is offline and will be transferred when back online' })
    toast.show({
      tone: 'destructive',
      message: 'Li Wenjing’s chat was not transferred',
      description: 'HK Account Opening has reached its limit of 40 chats today and takes no transfers after 18:00. Keep the chat for now and transfer it when the team reopens at 9:00 tomorrow. If the customer can’t wait, transfer it to the general team on duty today, or ask the team lead to raise the limit.',
      action: { label: 'Retry', onPress: retry },
    })
  }
  return (
    <Button testID="demo-toast-stacked" variant="outline" onPress={transfer}>
      Transfer the 3 selected chats
    </Button>
  )
}
```

### One per window

For a window your app opens itself, wrap its content in OverlayScope and mount a ToastHost inside. Pass the window from useOverlayWindow() to toast.show and the toast is drawn in that window. A block stands in for the second window here.

```tsx
import { Text, View } from 'nsh'
import { Button, OverlayScope, ToastHost, toast, TEXT_SIZE, useOverlayWindow } from 'nacre-ui'

export function ToastHostUsage() {
  return (
    <OverlayScope class="w-90 max-w-full">
      <TicketWindow />
      <ToastHost />
    </OverlayScope>
  )
}

function TicketWindow() {
  const window = useOverlayWindow()
  return (
    <View class="px-4 py-3 flex-row items-center justify-between gap-3 rounded-xl bg-card border border-border">
      <Text class={`${TEXT_SIZE.body} text-foreground tabular-nums`}>Ticket C20261125</Text>
      <Button testID="demo-toast-host" onPress={() => toast.show({ message: 'Ticket number copied', window })}>
        Copy ticket number
      </Button>
    </View>
  )
}
```

## Accessibility

- Errors and warnings are role="alert" and announced immediately; success and info toasts are announced politely without interrupting.
- Error, warning and action toasts have a close button whose name includes the message (“Close: Failed to send. Check your network.”), so it is clear which one closes when several are stacked. The action is an ordinary button reachable with Tab.
- The timer pauses while the pointer is over a toast or keyboard focus is inside it, and resumes with the remaining time afterwards (at least 1 more second).
- When Retry or Close is pressed from the keyboard, the toast goes away and focus moves to ToastHost’s returnFocus; without it, back to the FocusRegion people were in. With neither, the next Tab starts at the top of the window. For a toast inside a dialog, focus goes back to the dialog.
- On touch devices failure banners never dismiss themselves and have a 44pt close button; a notice pill collapses on tap.

## Do / Don’t

**Do**

- First ask whether the result shows on screen: if it does, don’t toast (a row leaving, a count changing is the feedback)
- Pass essential: true for successes the screen can’t show, such as copying to the clipboard or waiting for the other side to confirm
- Give errors a retry action
- Deduplicate repeated request errors with key
- Write the result (“Transferred to Chen Zhiyuan”), not “Success”
- Mount ToastHost only once, at the app root; in an app with several windows, mount one inside each window’s OverlayScope: toasts show in the most recently focused window and move to the main window when it closes
- When you build a modal from nsh/base’s Dialog or Sheet yourself, put a <ToastLayer open={…} /> inside it so its backdrop doesn’t cover the toasts; the library’s dialogs, viewer and phone sheets already have one

**Don’t**

- Add a “Success” toast for a result already visible
- Put form validation errors only in a toast (show them next to the field)
- Ask the user to make a decision (use a dialog)
- Put must-see information only in a toast (it disappears in seconds)
- Fire several similar toasts at once

## API

### ToastHost

| Prop | Type | Default | Description |
|---|---|---|---|
| `returnFocus` | `() => { focus(): void } \| undefined` | — | Who gets keyboard focus after Retry or Close in a toast is pressed from the keyboard. Defaults to the `FocusRegion` people were in; with neither, the next Tab starts at the top of the window. |

\* required

### ToastLayer

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — | Whether this layer is open. Pass false during the close animation too, so toasts return to the layer below right away. |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | Who in this layer gets keyboard focus after Retry or Close in a toast is pressed from the keyboard: the dialog card or its close button. |

\* required

## Related

- Dialog (dialog)
- EmptyState (empty-state)
