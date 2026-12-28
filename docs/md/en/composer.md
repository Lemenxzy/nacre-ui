# Message composer

> ComposerFrame is the frame of a conversation composer. With your own editor, pass it as children, quotes and attachments in header, and tools and Send in footer (orientation="vertical"). Without children it provides a controlled multiline input with reference chips, Send and Stop.

Status: experimental, Components: ComposerFrame

## Import

```tsx
import { ComposerFrame } from 'nacre-ui/chat'
```

## Custom editor

The example passes the editor’s focus state to focused and puts Quote and Send in the footer. Dismiss the reference to cancel the quote. Press Return or Send to submit.

```tsx
import { Text, View, signal } from 'nsh'
import type { InputRef } from 'nsh'
import { IconButton, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { Input } from 'nsh/base'
import { ChatReplyReference, ComposerFrame } from 'nacre-ui/chat'

export function ComposerEditorUsage() {
  const focused = signal(false)
  let input: InputRef | undefined
  const text = signal('')
  const quoting = signal(true)
  const send = () => {
    if (!text().trim()) return
    text.set('')
    quoting.set(false)
  }
  return (
    <View class="w-130 max-w-full h-40">
      <ComposerFrame
        testID="demo-composer"
        class="flex-1"
        orientation="vertical"
        focused={focused()}
        header={
          <If when={quoting()}>
            <ChatReplyReference
              variant="composer"
              class="mx-3 mt-2"
              prefix="Reply to"
              author="Chen Zhiyuan"
              preview="What’s the allotment rate, roughly?"
              onDismiss={() => quoting.set(false)}
              dismissLabel="Cancel quote"
              returnFocus={() => input}
            />
          </If>
        }
        footer={
          <>
            <IconButton icon="reply" size={TOUCH ? 'sm' : 'md'} label="Quote last message" disabled={quoting()} onPress={() => quoting.set(true)} />
            <View class="flex-1" />
            <If when={!TOUCH}><Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground mr-2`}>⏎ to send</Text></If>
            <IconButton testID="demo-composer-send" icon="send" variant="primary" size={TOUCH ? 'xs' : 'md'} round label="Send" disabled={!text().trim()} onPress={send} />
          </>
        }
      >
        <Input
          ref={(node) => (input = node)}
          testID="demo-composer-input"
          accessibilityLabel="Message"
          multiline
          submitBehavior="submit"
          onSubmit={send}
          value={text()}
          onChange={(e) => text.set(e.value)}
          onFocus={() => focused.set(true)}
          onBlur={() => focused.set(false)}
          placeholder="Write a message…"
          class={`flex-1 px-3 pt-2 ${TEXT_SIZE.body} text-foreground placeholder:text-text-tertiary`}
        />
      </ComposerFrame>
    </View>
  )
}
```

## Examples

### Built-in input and reference chips

Pass value and onChange to control the input, and chips and onRemoveChip to manage references. The input grows to 108 pt by default, then scrolls. Keyboard submission calls onSubmit and the Send button calls onSend. The example uses the same handler for both.

Phone: Tap a chip’s remove button to dismiss the reference. Tap Send to submit. canSend controls the Send button.

```tsx
import { Text, View, signal } from 'nsh'
import { TEXT_SIZE, TOUCH } from 'nacre-ui'
import { ComposerFrame } from 'nacre-ui/chat'
import type { ComposerChip } from 'nacre-ui/chat'

export function ComposerUsage() {
  const text = signal('')
  const sent = signal<string[]>([])
  const chips = signal<ComposerChip[]>([
    { id: 'q1', text: 'What’s the allotment rate, roughly?' },
  ])
  const canSend = () => text().trim() !== '' || chips().length > 0
  const send = () => {
    if (!canSend()) return
    sent.update((list) => [...list, text()])
    text.set('')
    chips.set([])
  }
  return (
    <View class="w-105 max-w-full gap-2">
      <ComposerFrame
        testID="demo-composer-frame"
        value={text()}
        onChange={(value) => text.set(value)}
        onSubmit={send}
        accessibilityLabel="Question"
        placeholder="Ask anything"
        chips={chips()}
        onRemoveChip={(id) => chips.update((list) => list.filter((chip) => chip.id !== id))}
        onSend={send}
        sendIcon="sparkles"
        canSend={canSend()}
      />
      <Text testID="demo-composer-frame-sent" class={`${TOUCH ? 'px-4' : ''} ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`Sent ${sent().length}`}</Text>
    </View>
  )
}
```

### Stop generation

With streaming set to true and onStop supplied, a Stop button appears at the end of the row. Stopping restores Send.

```tsx
import { View, signal } from 'nsh'
import { ComposerFrame } from 'nacre-ui/chat'

export function ComposerStreaming() {
  const text = signal('')
  const streaming = signal(true)
  return (
    <View class="w-105 max-w-full">
      <ComposerFrame
        testID="demo-composer-streaming"
        value={text()}
        onChange={(value) => text.set(value)}
        accessibilityLabel="Follow-up question"
        placeholder="Follow up"
        streaming={streaming()}
        onStop={() => streaming.set(false)}
        onSend={() => streaming.set(true)}
        canSend={text().trim() !== ''}
      />
    </View>
  )
}
```

### Restart an ended conversation

The disabled state disables the built-in input, chip removal and Send. The Start conversation button supplied in footer stays available and restores editing; focus moves straight into the input and the frame keeps its height.

```tsx
import { View, signal } from 'nsh'
import type { InputRef } from 'nsh'
import { Button, IconButton, TOUCH } from 'nacre-ui'
import { ComposerFrame } from 'nacre-ui/chat'

export function ComposerDisabled() {
  const started = signal(false)
  const text = signal('')
  let input: InputRef | undefined
  const canSend = () => started() && text().trim().length > 0
  const send = () => { if (canSend()) text.set('') }
  const start = () => {
    started.set(true)
    // 按下的按钮没了，焦点交给输入框，接着就能打字
    setTimeout(() => input?.focus(), 0)
  }
  return (
    <View class="w-105 max-w-full h-30">
      <ComposerFrame
        testID="demo-composer-disabled"
        class="flex-1"
        orientation="vertical"
        disabled={!started()}
        value={text()}
        onChange={(value) => text.set(value)}
        onSubmit={send}
        inputRef={(node) => { input = node }}
        accessibilityLabel="Message"
        placeholder={started()
          ? 'Write a message…'
          : 'This conversation has ended'}
        footer={
          <>
            <View class="flex-1" />
            <If when={started()} else={
              <Button testID="demo-composer-start" variant="primary" size="md" onPress={start}>
                Start conversation
              </Button>
            }>
              <IconButton testID="demo-composer-disabled-send" icon="send" variant="primary" size={TOUCH ? 'xs' : 'md'} round label="Send" disabled={!canSend()} onPress={send} />
            </If>
          </>
        }
      />
    </View>
  )
}
```

### Error

Pass invalid when the text is too long or sending failed: the border turns red. Inside a Field, its error says how to fix it and its label is the accessible name.

```tsx
import { signal } from 'nsh'
import { Field } from 'nacre-ui'
import { ComposerFrame } from 'nacre-ui/chat'

export function ComposerInvalid() {
  const LIMIT = 20
  const text = signal('Please email me the November statement and holdings, thanks')
  const over = () => Math.max(0, text().length - LIMIT)
  return (
    <Field
      class="w-105 max-w-full"
      label="Reply"
      error={over() > 0 ? '{n} characters over the limit. Shorten it to send'.replace('{n}', String(over())) : null}
    >
      <ComposerFrame testID="demo-composer-invalid" invalid={over() > 0} value={text()} onChange={(value) => text.set(value)} onSend={() => text.set('')} canSend={text().trim() !== '' && over() === 0} />
    </Field>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Return | Call onSubmit in the built-in editor. Custom editors handle their own submit key. |
| Shift+Return | Insert a line break in the built-in multiline input. |
| Tab | Move between available reference actions, the editor and its buttons. |

## Accessibility

- Name the built-in input with accessibilityLabel, or let it read the label of the Field around it; the placeholder doesn’t count as a name, and development builds warn in the console when both are missing. Send, Stop and chip removal each have a localized accessible name.
- With your own editor, provide names for the editor and toolbar controls, and set their availability according to conversation state.
- After Send, Stop or removing the last reference from the keyboard, focus goes back to the input; while other references remain, it moves to the one that takes the place. With your own editor the page does this: pass returnFocus to the reply bar in header.
- Stop ignores the second click of a double-click, so double-clicking Send sends without stopping right away.

## Do / Don’t

**Do**

- Keep drafts, submission rules and sending in the caller.
- Use ChatReplyReference in the header to display a quoted message.
- Use onFooterWidth to decide when to hide a keyboard hint in a narrow window.

**Don’t**

- Rely on the disabled appearance to block a custom editor or button from sending.

## API

### ComposerFrame

| Prop | Type | Default | Description |
|---|---|---|---|
| `focused` | `boolean` | — | With your own editor, whether the editor or a button in the frame has focus: the border and halo follow it. Leave it out when you use the built-in input. |
| `disabled` | `boolean` | — | Disable the built-in input, chip removal and Send. The frame does not fade as a whole, and custom actions keep their own enabled state. |
| `readOnly` | `boolean` | — | Lock the content while keeping it readable, selectable and copyable, for example while a message is being sent. Removes the fill, border, placeholder and chip removal, and disables Send. Lock a custom editor yourself. |
| `invalid` | `boolean` | — | Mark the content as invalid (too long, failed to send): red border, red focus halo, announced as invalid. Say how to fix it next to the frame; inside a Field, use its error. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | horizontal (the default) puts leading, input, trailing and Send in one row. vertical stacks chips, header, editor and footer, and leaves out leading, trailing and the built-in Send. |
| `stacked` | `boolean` | — | Deprecated. Use orientation="vertical". When both are given, orientation wins. |
| `align` | `'end' \| 'center'` | `'end'` | Align inline controls to the last line (end) or center them in a fixed-height row (center). |
| `overlay` | `JSX.Element` | — | Overlay anchor for suggestions or writing tools. |
| `chips` | `readonly ComposerChip[]` | — | Reference chips displayed above the editor. |
| `onRemoveChip` | `(id: string) => void` | — | Receives the ID of the chip to remove. |
| `removeChipLabel` | `string` | — | Accessible name of each chip’s remove button. |
| `header` | `JSX.Element` | — | Content between the reference chips and the editor. |
| `leading` | `JSX.Element` | — | Content before the inline editor. |
| `trailing` | `JSX.Element` | — | Content after the inline editor, before the built-in action. |
| `footer` | `JSX.Element` | — | Toolbar below the editor in a vertical frame. |
| `onFooterWidth` | `(width: number) => void` | — | Receives the toolbar width in points. |
| `onPress` | `() => void` | — | Called when the frame is pressed. Use it to focus your editor. |
| `value` | `string` | — | Controlled value of the built-in multiline input. |
| `onChange` | `(value: string) => void` | — | Receives the updated text of the built-in input. |
| `onSubmit` | `() => void` | — | Called on keyboard submission. Check whether sending is allowed in this handler. |
| `placeholder` | `string` | — | Hint shown when the built-in input is empty. |
| `accessibilityLabel` | `string` | — | Accessible name of the built-in input. Inside a Field it defaults to the field’s label. The placeholder is not used as a name. |
| `inputRef` | `(node: InputRef) => void` | — | Receives the built-in native input reference. |
| `maxHeight` | `number` | `108` | Maximum height in points for the built-in input before it scrolls. Defaults to 108. |
| `onSend` | `() => void` | — | Show an inline Send button that calls this handler. |
| `sendLabel` | `string` | — | Accessible name of the Send button. |
| `sendIcon` | `IconName` | `'send'` | Icon for the Send button. Defaults to send. |
| `canSend` | `boolean` | `true` | Set to false to disable the built-in Send button. |
| `streaming` | `boolean` | — | Display Stop in place of the inline Send button when onStop is supplied. |
| `onStop` | `() => void` | — | Called when the user presses Stop. |
| `stopLabel` | `string` | — | Accessible name of the Stop button. |
| `class` | `string` | — | Layout classes for the frame. |
| `testID` | `string` | — | Test identifier for the frame. The input, send, stop, chips, chip and chip-remove parts append their names to this value. |
| `children` | `JSX.Element` | — | A custom editor supplied in place of the built-in multiline input. |

\* required

## Related

- Chat messages (chat-message)
- Reply references (chat-reply)
- TextField (text-field)
