# Tooltip

> A one-sentence explanation on hover. Keyboard focus shows it too on Windows, Linux and the web, but not on macOS, whose own tooltips follow only the pointer. Button / IconButton take tooltip (and shortcut) directly; other elements wrap text with textTooltip(text, placement, shortcut) into a tooltip bubble set on tooltip; field definitions use HelpTip ⓘ. Long text wraps on its own, and the shortcut sits on the right.

Status: stable, Components: HelpTip, TooltipLabel

## Import

```tsx
import { HelpTip, TooltipLabel } from 'nacre-ui'
```

## Usage

Without tooltip, an IconButton uses its label as the tooltip; a Button’s tooltip and shortcut are written separately, with the shortcut to the right of the text, one step lighter.

```tsx
import { View } from 'nsh'
import { Button, IconButton } from 'nacre-ui'

export function TooltipUsage() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <IconButton icon="copy" label="Copy" />
      <Button variant="outline" icon="export" tooltip="Export current filtered results" shortcut="⇧⌘E">
        Export
      </Button>
    </View>
  )
}
```

## Examples

### Multiple actions on one button

Pass label and shortcut pairs to tooltip. Each action gets a row and the button keeps its accessible name.

```tsx
import { ToolbarButton } from 'nacre-ui'

export function TooltipShortcuts() {
  return (
    <ToolbarButton testID="demo-tip-shortcuts" icon="sparkles" label="Writing assistant"
      tooltip={[
        { label: 'Translate', shortcut: '⌥T' },
        { label: 'Polish', shortcut: '⌥P' },
      ]} />
  )
}
```

### Truncated user data

Give truncatable user data, like customer and company names, a full-text tooltip.

```tsx
import { Text, View } from 'nsh'
import { textTooltip, TEXT_SIZE } from 'nacre-ui'

export function TooltipTruncated() {
  const company = 'Acme Securities (Hong Kong) Limited Institutional Client Services Greater China High-Net-Worth Client Dedicated Service Channel Secondary Sub-account'
  return (
    <View class="w-60 max-w-full flex-row items-baseline gap-2">
      <Text class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground`}>Customer</Text>
      <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-foreground`} tooltip={textTooltip(company)}>
        {company}
      </Text>
    </View>
  )
}
```

### Field help HelpTip

Definitions of metrics and fields: ⓘ opens on a 500ms hover, keyboard focus or press, and only one is open at a time.

```tsx
import { Text, View } from 'nsh'
import { HelpTip, TEXT_SIZE } from 'nacre-ui'

export function TooltipHelpTip() {
  return (
    <View class="flex-row items-center gap-1">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>First response time</Text>
      <HelpTip text="From the customer’s first message to the agent’s first reply, excluding queue time" />
    </View>
  )
}
```

### Placement and shortcut

TooltipLabel anchors the hint and keyboard focus ring to a padded frame. Standard labels use 8pt horizontal and 4pt vertical padding. Compact 20pt rows such as a time use size="sm", with 6pt and 2pt.

```tsx
import { View, cleanup, keymap } from 'nsh'
import type { ViewRef } from 'nsh'
import { TooltipLabel } from 'nacre-ui'

export function TooltipPlacement() {
  const synced = 'Last synced: today 14:05'
  const labels = [
    { label: 'Synced', tooltip: synced },
    { label: 'Synced (tooltip above)', tooltip: synced, placement: 'top' as const },
    { label: 'Next chat', tooltip: 'Go to next chat', shortcut: '⌘]' },
    { label: '14:05', tooltip: 'December 25, 2026 at 14:05:32', size: 'sm' as const },
  ]
  const targets: ViewRef[] = []
  let unbind: (() => void) | undefined
  const release = () => { unbind?.(); unbind = undefined }
  cleanup(release)
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      {labels.map((item, index) => (
        <View onFocusOut={release} onFocusIn={() => {
          release()
          unbind = keymap.bind({ left: () => targets[index - 1]?.focus(), right: () => targets[index + 1]?.focus() })
        }}>
          <TooltipLabel testID={`demo-tooltip-label-${index + 1}`} viewRef={(node) => (targets[index] = node)}
            label={item.label} tooltip={item.tooltip} placement={item.placement} shortcut={item.shortcut} size={item.size} />
        </View>
      ))}
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | HelpTip opens when it gets the focus. Other tooltips follow only the pointer on macOS; on Windows, Linux and the web they also show on focus. |
| ← → | In the placement example, visit the four labels in the same order as Tab. |
| Esc | Dismiss the HelpTip tooltip |

## Accessibility

- TooltipLabel uses the visible text as its name and adds the extra detail and shortcut in its accessible description.
- HelpTip’s accessible name is the tooltip text, and its role is button.
- IconButton’s accessible name is label, which the tooltip also uses by default; an element whose meaning comes only from its tooltip needs its own accessibilityLabel.

## Do / Don’t

**Do**

- Give truncated user data a full-text tooltip
- Use the shortcut argument for shortcuts instead of putting them in the text
- Keep tooltips to one sentence

**Don’t**

- Put actions or links in it (they can’t be clicked in a tooltip; put them in the page or a Dialog)
- Repeat text already on the button
- Pass a string straight to tooltip

## API

### HelpTip

| Prop | Type | Default | Description |
|---|---|---|---|
| `text` * | `string` | — | Explanatory text, also the accessible name. |
| `class` | `string` | — | Layout classes (margin). They do not change color or size. |
| `testID` | `string` | — | Test identifier. |

\* required

### TooltipLabel

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — | Short text on screen, also the accessible name. |
| `tooltip` * | `string` | — | Full explanation on hover and focus. The screen reader reads it after the name. |
| `placement` | `'top' \| 'bottom'` | — | Whether the tooltip is above or below the text. Defaults to below. |
| `size` | `'sm' \| 'md'` | `'md'` | sm fits compact 20 pt metadata rows. |
| `shortcut` | `string` | — | Keyboard shortcut (`⌘]`), placed on the right of the tooltip. Do not splice it into the copy. |
| `viewRef` | `(node: ViewRef) => void` | — | Used to give keyboard focus to this text, which focuses the tooltip itself. |
| `testID` | `string` | — | Test identifier. |
| `class` | `string` | — | Outer margin and space taken in a flex layout. Does not change colors. |

\* required

## Related

- Button (button)
- IconButton (icon-button)
- Kbd (kbd)
