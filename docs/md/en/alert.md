# Alert

> A status note that stays in the content flow: a failed load, truncated results, an unmatched customer, an owner conflict, an invitation hint. A light tone-tinted fill with a tinted icon and neutral text, optionally with actions and a close button; it doesn’t float and doesn’t go away on its own.

Status: experimental, Components: Alert

## Import

```tsx
import { Alert } from 'nacre-ui'
```

## Usage

Write one sentence as the content and pick tone by severity; md (page level) is the default and the icon follows the tone.

```tsx
import { View } from 'nsh'
import { Alert } from 'nacre-ui'

export function AlertUsage() {
  return (
    <View class="w-105 max-w-full">
      <Alert tone="warning" testID="alert-usage">
        No customer profile matched. You can link a customer manually.
      </Alert>
    </View>
  )
}
```

## Examples

### Inline inverse alert

Use xs inside a card. On an inverse surface the icon, text and dismiss button use the primary foreground.

```tsx
import { Alert, Card } from 'nacre-ui'

export function AlertInverse() {
  return (
    <Card size="xs" surface="inverse">
      <Alert testID="alert-inverse" size="xs" tone="warning" surface="inverse">
        Incoming calls are unavailable
      </Alert>
    </Card>
  )
}
```

### Five tones

neutral for plain notes, info for reminders, success for done, warning for incomplete results or things to watch, destructive for failures. Don’t make everything a warning.

```tsx
import { View } from 'nsh'
import { Alert } from 'nacre-ui'

export function AlertTones() {
  return (
    <View class="w-105 max-w-full gap-2">
      <Alert testID="alert-neutral">The customer gets a satisfaction survey when the chat ends</Alert>
      <Alert tone="info" testID="alert-info">Customer not identified; notes won’t be added to their service history</Alert>
      <Alert tone="success" testID="alert-success">Rating invitation sent</Alert>
      <Alert tone="warning" testID="alert-warning">Too many results; showing the first 50. Narrow your search.</Alert>
      <Alert tone="destructive" testID="alert-destructive">Failed to load data</Alert>
    </View>
  )
}
```

### Failure and retry

Put library Buttons in actions: without a title they sit on the right; match the button to size (sm for md, xs for sm). destructive is announced right away by default.

Phone: On phones the buttons sit below the text at the alert’s size; destructive is announced immediately by default.

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Alert, Button, TEXT_SIZE } from 'nacre-ui'

export function AlertRetry() {
  const failed = signal(true)
  const attempts = signal(0)
  let again: ViewRef | undefined
  return (
    <View class="w-105 max-w-full gap-2">
      <If
        when={failed()}
        else={
          <View class="flex-row items-center gap-2">
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Reloaded</Text>
            <Button size="xs" variant="outline" testID="alert-retry-reset" viewRef={(node) => (again = node)} onPress={() => failed.set(true)}>
              Show again
            </Button>
          </View>
        }
      >
        <Alert
          tone="destructive"
          testID="alert-retry"
          returnFocus={() => again}
          actions={
            <Button
              size="sm"
              variant="outline"
              testID="alert-retry-button"
              onPress={() => {
                attempts.update((n) => n + 1)
                failed.set(false)
              }}
            >
              Reload
            </Button>
          }
        >
          Failed to load the dashboard. Try again later.
        </Alert>
      </If>
      <Text testID="alert-retry-count" class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`Retries: ${attempts()}`}</Text>
    </View>
  )
}
```

### Title and body

With a title, the title takes the foreground color, the body drops to the secondary color and actions go below the body — good for narrow columns (a failed AI answer).

```tsx
import { View } from 'nsh'
import { Alert, Button, TOUCH } from 'nacre-ui'

export function AlertTitled() {
  return (
    <View class={TOUCH ? 'w-full' : 'w-75 max-w-full'}>
      <Alert
        tone="destructive"
        testID="alert-titled"
        title="AI answer failed"
        actions={
          <Button size="sm" variant="outline">
            Retry
          </Button>
        }
      >
        The model service timed out. You can try again.
      </Alert>
    </View>
  )
}
```

### One-line banner

variant="inline" keeps it on one line on phones too: short text on the left, one short button on the right — for a status note pinned in a sticky header (such as “Suspended” with a “Go online” button). Desktop already lays it out this way; inline doesn’t change desktop.

Phone: On phones the button stays to the right of the text, vertically centered, on one line; long text wraps on the left.

```tsx
import { View } from 'nsh'
import { Alert, Button, TOUCH } from 'nacre-ui'

export function AlertInline() {
  return (
    <View class={TOUCH ? 'w-full' : 'w-105 max-w-full'}>
      <Alert
        testID="alert-inline"
        announce="off"
        variant="inline"
        actions={
          <Button size="sm" variant="outline" testID="alert-inline-button">
            Go online
          </Button>
        }
      >
        Suspended — no new chats
      </Alert>
    </View>
  )
}
```

### Small and dismissible

size="sm" goes in right panels, forms and dialogs; dismissible + onDismiss add a close button, and whether the alert shows is up to the caller’s state.

```tsx
import { View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Alert, Button, TOUCH } from 'nacre-ui'

export function AlertCompact() {
  const open = signal(true)
  let again: ViewRef | undefined
  return (
    <View class={TOUCH ? 'w-full gap-2' : 'w-75 max-w-full gap-2'}>
      <If
        when={open()}
        else={
          <Button size="xs" variant="outline" testID="alert-compact-reset" viewRef={(node) => (again = node)} onPress={() => open.set(true)}>
            Show again
          </Button>
        }
      >
        <Alert tone="warning" size="sm" testID="alert-compact" announce="off" dismissible onDismiss={() => open.set(false)} returnFocus={() => again}>
          Chen Zhiyuan is also handling this ticket
        </Alert>
      </If>
      <Alert tone="info" size="sm" testID="alert-compact-info">
        AI drafted this from the chat. Review before submitting.
      </Alert>
    </View>
  )
}
```

### Long text

Long text wraps as usual: the icon stays on the first line, and the action and close button sit in the middle of the block; next to a close button, use an xs button so both are the same height. When there is more to say or more than one action, give it a title so the actions go below the text.

Phone: On phones the actions always go below the text, and the close button lines up with the first line.

```tsx
import { View } from 'nsh'
import { Alert, Button, TOUCH } from 'nacre-ui'

const truncated = () => 'This export has more than 50,000 rows, so only chats from the last 30 days are included. Download older records by month under Past exports, or narrow the channels and skill groups and export again.'

export function AlertLong() {
  return (
    <View class={TOUCH ? 'w-full gap-2' : 'w-105 max-w-full gap-2'}>
      <Alert tone="warning" testID="alert-long" dismissible onDismiss={() => {}} actions={<Button size={TOUCH ? 'sm' : 'xs'} variant="outline">Export again</Button>}>
        {truncated()}
      </Alert>
      <Alert
        tone="warning"
        testID="alert-long-titled"
        title="Only the last 30 days were exported"
        dismissible
        onDismiss={() => {}}
        actions={
          <>
            <Button size="sm" variant="outline">Export again</Button>
            <Button size="sm" variant="ghost">Past exports</Button>
          </>
        }
      >
        {truncated()}
      </Alert>
    </View>
  )
}
```

## Accessibility

- announce decides how screen readers announce it: assertive is role="alert" and interrupts right away; polite waits until the reader is idle; off doesn’t announce. destructive defaults to assertive, everything else to polite.
- Notes that are there as soon as the page opens (unmatched, not linked) use polite or off — don’t steal attention with assertive; failures that appear after a user action use assertive.
- The icon is decorative; put the meaning in the text. Action buttons and the close button are reachable with Tab; the close button is named “Close” by default.
- When a keyboard press on Close or an action makes the alert go away, focus moves to the control you name in returnFocus; pick the one people need next. Without it, the next Tab starts at the top of the window.

## Do / Don’t

**Do**

- Pick the tone by severity; use destructive only for failures
- Offer “Retry” on failures
- Say what happened and what to do next
- Keep one alert per spot; merge several into one

**Don’t**

- Use it for action results that should fade in seconds (use toast)
- Ask the user to decide (use a dialog)
- Explain an empty list (use EmptyState)
- Put a primary or gray button in an alert (use outline; gray barely shows on the tinted ground)

## API

### Alert

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` | `AlertTone` | `'neutral'` | Tone, chosen by severity. Do not use warning for every level. |
| `title` | `string` | — | One line of bold title. With a title, the body drops to the secondary color and actions go below the body. |
| `children` | `JSX.Element` | — | Body: one sentence of copy, or your own text nodes. Long content wraps. |
| `icon` | `IconName` | — | Icon at the start of the row. By default it follows the tone, like StatusIcon: an i for notes, a check for success, a triangle for warning and an exclamation mark in a circle for error. |
| `actions` | `JSX.Element` | — | Action buttons (the library Button, xs for sm and sm for md): on the right without a title, below the body with one. On phones they go below the body by default. |
| `variant` | `'default' \| 'inline'` | `'default'` | Arrangement of actions: default puts them to the right of the body on desktop and below it on phones. inline keeps them on the right on phones too, all in one row: one short sentence with one short button (a status banner in a sticky area). Long copy still wraps, with the button centered vertically. The two are the same on desktop. With a title, actions always go below the body. |
| `inline` | `boolean` | — | Deprecated. Use `variant="inline"`. |
| `dismissible` | `boolean` | `false` | Put a close button at the end of the row that calls onDismiss when pressed. The caller decides whether the alert is shown. |
| `onDismiss` | `() => void` | — | The close button was pressed. |
| `dismissLabel` | `string` | — | Accessible name of the close button. Defaults to “Close”. |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | Who gets keyboard focus when Close or an action is pressed from the keyboard and the alert goes away: the control people need next. Without it the next Tab starts at the top of the window. |
| `announce` | `AlertAnnounce` | — | How the screen reader announces it on appearing and on content changes. By default destructive is assertive and the rest polite. |
| `size` | `'xs' \| 'sm' \| 'md'` | `'md'` | xs is embedded in a card, with no background or padding; sm is for narrow columns; md is page level. |
| `surface` | `'default' \| 'inverse'` | `'default'` | inverse sits on a solid primary fill: the icon, text and close button all use the matching foreground color. |
| `testID` | `string` | — | Test identifier for the root. The title is `${testID}-title`, the body `${testID}-text` and the close button `${testID}-dismiss`. |
| `class` | `string` | — | Layout classes for the root (margin, width). |

\* required

## Related

- Toast (toast)
- EmptyState (empty-state)
- Tag (tag)
