# InlineAction

> Use InlineAction for commands and InlineLink for destinations. Neither has a fill: hover and press only change the text.

Status: experimental, Components: InlineAction, InlineLink, LinkedText

## Import

```tsx
import { InlineAction, InlineLink, LinkedText } from 'nacre-ui'
```

## Usage

Wrap any inline content. The caller sets the type size and layout, and tone sets the color. Hovering underlines the text and pressing shifts its color. Don’t put a color class on the text inside: text with its own color doesn’t change on press.

```tsx
import { Text, View, signal } from 'nsh'
import { InlineAction, Icon, TEXT_SIZE } from 'nacre-ui'

export function InlineActionUsage() {
  const opened = signal(0)
  const open = () => opened.update((n) => n + 1)
  return (
    <View class="gap-3 items-start">
      <InlineAction testID="inline-action" tone="quiet" tooltip="Open ticket" onPress={open}>
        <Text class={TEXT_SIZE.small}>
          Created ticket 
          <Text class="font-medium underline">C20261125</Text>
        </Text>
      </InlineAction>
      <InlineAction accessibilityLabel="Call back 138 0000 0000" class="flex-row items-center gap-1" onPress={open}>
        <Text class={`${TEXT_SIZE.title} tabular-nums`}>138 0000 0000</Text>
        <Icon name="phone" size={12} />
      </InlineAction>
      <View class="flex-row items-center gap-1.5">
        <InlineAction testID="inline-disabled" disabled onPress={open}>
          <Text class={`${TEXT_SIZE.small} tabular-nums`}>C20261118</Text>
        </InlineAction>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Merged, can’t be opened</Text>
      </View>
      <Text testID="inline-count" class={`${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>
        {`Times opened ${opened()}`}
      </Text>
    </View>
  )
}
```

## Examples

### Link in a paragraph

Write a paragraph that has links with LinkedText, mixing text and InlineLink. Long links wrap with the paragraph, and the label may be shorter than the address. Each link is a Tab stop. The chosen one gets the primary fill, and Return opens it. The layout follows Radix Themes Link: https://www.radix-ui.com/themes/docs/components/link

```tsx
import { Text, View, signal } from 'nsh'
import { InlineLink, LinkedText, TEXT_SIZE } from 'nacre-ui'

export function InlineLinkUsage() {
  const target = signal('')
  const open = (url: string) => target.set(url)
  return (
    <View class="gap-2 w-80 max-w-full">
      <LinkedText testID="demo-link-paragraph" class={`${TEXT_SIZE.body} text-foreground`}>
        The documents you need are listed at 
        <InlineLink testID="demo-inline-link" label="example.com/help/account-opening-documents" href="https://example.com/help/account-opening-documents" onOpen={open} />
        . If you still have questions, read the 
        <InlineLink testID="demo-inline-link-faq" label="FAQ" href="https://example.com/faq" onOpen={open} />
        .
      </LinkedText>
      <Text testID="demo-link-target" class={`${TEXT_SIZE.small} text-muted-foreground`}>{target()}</Text>
    </View>
  )
}
```

### Link on its own line

The default is the brand link color. Use tone="neutral" for secondary details and surface="inverse" on a solid primary surface. A link on its own line is a Tab stop.

```tsx
import { Text, View, signal } from 'nsh'
import { InlineLink, TEXT_SIZE } from 'nacre-ui'

export function InlineLinkTones() {
  const target = signal('')
  const open = (url: string) => target.set(url)
  const site = 'https://example.com/status'
  return (
    <View class="gap-3 items-start">
      <InlineLink testID="demo-link-brand" class={TEXT_SIZE.small} label="Download the import template" href="https://example.com/template.xlsx" onOpen={open} />
      <InlineLink testID="demo-link-neutral" class={TEXT_SIZE.small} tone="neutral" label="example.com/status" href={site} onOpen={open} />
      <View class="h-7 px-3 rounded-lg bg-primary justify-center">
        <InlineLink testID="demo-link-inverse" class={TEXT_SIZE.small} surface="inverse" label="See what’s new" href="https://example.com/changes" onOpen={open} />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{target()}</Text>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus the entry. Each link in a paragraph is its own stop |
| Space / Return | Activate. Return opens a link |

## Accessibility

- InlineAction reads the text inside it. Add an accessibilityLabel when it needs more context; it must contain the visible text.
- InlineLink has a link role and is named by its visible text, not its address.
- If a keyboard press turns an InlineAction off, it keeps focus until you leave it. If the press removes it, name in returnFocus what takes the focus.

## Do / Don’t

**Do**

- Make it look pressable without hovering: an underline, an icon or the link color
- Say why next to it when it can’t be used

**Don’t**

- Nest interactive controls
- Put a color class on the text inside

## API

### InlineAction

| Prop | Type | Default | Description |
|---|---|---|---|
| `accessibilityLabel` | `string` | — | Accessible name. Without it the text inside is read. If given, it must contain the visible text and must not repeat within the same group. |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `tooltip` | `string` | — | Explanation shown on hover and focus. |
| `tone` | `'neutral' \| 'quiet' \| 'brand'` | `'neutral'` | Text color, with an underline on hover and a shade change on press. neutral is the body text color, quiet is the secondary color, brand is the brand link color. Do not add color classes to the text inside: text with its own color does not change when pressed. |
| `padded` | `boolean` | — | By default the press area extends 6 pt on each side, hung outside the box so the text lines up with the text above and below. Turn it off when the caller lays out the whole block itself. |
| `disabled` | `boolean` | — | Unavailable: the whole action fades to 40% and does not respond to press. Write the reason beside it. |
| `onPress` | `() => void` | — | Called on press. |
| `class` | `string` | — | Layout classes. Use them to lay out in one row when there is an icon inside. |
| `testID` | `string` | — | Test identifier. |
| `viewRef` | `(node: ViewRef) => void` | — | Receives the node of this button, used to move focus to it. |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | For a button that goes away once pressed (a deleted row, a cleared field, a change of level): if it still has keyboard focus at that moment, focus goes to this, such as the delete button of the row that takes its place. Without it the next Tab starts at the top of the window. A mouse press does not move focus. |
| `children` | `JSX.Element` | — | Pressable content: text, optionally with an icon. |

\* required

### InlineLink

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — | Displayed text. It can be shorter than the full address. |
| `href` * | `string` | — | Full destination, opened by the caller. A standalone link is named by it; a link inside a paragraph on macOS is read by its visible text. |
| `onOpen` * | `(href: string) => void` | — | Called on press with `href`. Open the browser or a page in the app here. |
| `tone` | `'brand' \| 'neutral' \| 'inverse'` | `'brand'` | Text color. brand is the brand link color; use neutral for secondary information. Both are underlined, and the text switches to the body text color on hover (`'inverse'` is the old form, deprecated; use `surface="inverse"` for the same effect). |
| `surface` | `'default' \| 'inverse'` | `'default'` | The kind of background it sits on. `inverse` is a primary-color fill (`bg-primary`): text uses `primary-foreground` and the underline thickens on hover. |
| `class` | `string` | — | Font size and layout classes. Choose colors with `tone` and `surface`. |
| `testID` | `string` | — | Test identifier. |

\* required

### LinkedText

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `JSX.Element` | — | Paragraph content: text mixed with `InlineLink`. |
| `class` | `string` | — | Font size, color and layout classes for the paragraph. |
| `testID` | `string` | — | Test identifier. |

\* required
