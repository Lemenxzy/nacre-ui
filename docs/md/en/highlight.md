# Highlight

> Highlights matches in the brand text color at weight 500. Defaults to one line. Use lines={2} for previews. Clipped text shows in full on hover; pass showFullText={false} when something around it already has a tooltip.

Status: stable, Components: Highlight

## Import

```tsx
import { Highlight } from 'nacre-ui'
```

## Usage

```tsx
import { View } from 'nsh'
import { Highlight, TEXT_SIZE } from 'nacre-ui'

export function HighlightUsage() {
  return (
    <View class="w-80 max-w-full">
      <Highlight
        lines={2}
        class={`${TEXT_SIZE.body} text-muted-foreground`}
        text="Opening an HK stock account requires an ID card and proof of address"
        keyword="account"
      />
    </View>
  )
}
```

## Examples

### Following a search field

keyword takes the search field’s value directly, so results highlight as you type; with an empty keyword the whole line shows as is.

```tsx
import { View, signal } from 'nsh'
import { Highlight, SearchField, TEXT_SIZE } from 'nacre-ui'

const faq = () => [
  'Opening an HK stock account requires an ID card and proof of address',
  'When do funds arrive in a US stock account',
  'How long until withdrawn funds reach my bank card',
  'How to change the linked phone number',
]

export function HighlightSearch() {
  const keyword = signal('funds')
  return (
    <View class="w-90 max-w-full gap-2">
      <SearchField value={keyword()} onChange={(v) => keyword.set(v)} placeholder="Search FAQs" />
      <View class="gap-1.5">
        {faq().map((text) => (
          <Highlight class={`${TEXT_SIZE.small} text-muted-foreground`} text={text} keyword={keyword()} />
        ))}
      </View>
    </View>
  )
}
```

### Multiple matches and case

Every match in the line is highlighted, case-insensitively, and the original case is kept in what’s shown.

```tsx
import { View } from 'nsh'
import { Highlight, TEXT_SIZE } from 'nacre-ui'

export function HighlightMatches() {
  return (
    <View class="w-80 max-w-full gap-2">
      <Highlight
        class={`${TEXT_SIZE.body} text-muted-foreground`}
        text="VIP customers moved to the vip line get a dedicated agent"
        keyword="vip"
      />
      <Highlight
        class={`${TEXT_SIZE.body} text-muted-foreground`}
        text="Transferring funds in or funds out requires verification first"
        keyword="funds"
      />
    </View>
  )
}
```

### Long text on one line

Text that doesn’t fit is cut at the end, with the full text on hover. A match in the part that’s cut can’t be seen; use two lines when it has to be.

```tsx
import { View } from 'nsh'
import { Highlight, TEXT_SIZE } from 'nacre-ui'

const complaint = () => 'The HK stock account application is still pending after three days; ID, proof of address and bank statement are checked, waiting for compliance review'

const opening = () => 'account'

export function HighlightTruncate() {
  return (
    <View class="w-60 max-w-full">
      <Highlight testID="highlight-truncate" class={`${TEXT_SIZE.small} text-muted-foreground`} text={complaint()} keyword={opening()} />
    </View>
  )
}
```

### Wrapping onto two lines

For search result summaries use lines={2}; anything past two lines is cut.

```tsx
import { View } from 'nsh'
import { Highlight, TEXT_SIZE } from 'nacre-ui'

const complaint = () => 'The HK stock account application is still pending after three days; ID, proof of address and bank statement are checked, waiting for compliance review'

const opening = () => 'account'

export function HighlightLines() {
  return (
    <View class="w-60 max-w-full">
      <Highlight testID="highlight-lines" lines={2} class={`${TEXT_SIZE.small} text-muted-foreground`} text={complaint()} keyword={opening()} />
    </View>
  )
}
```

### A match in a bold title

The title is already bold, so extra weight wouldn’t show: matches also get a dotted underline. In regular text they only get bolder.

```tsx
import { View } from 'nsh'
import { Highlight, TEXT_SIZE } from 'nacre-ui'

const opening = () => 'account'

export function HighlightTitle() {
  return (
    <View class="w-80 max-w-full gap-1">
      <Highlight testID="highlight-title" class={`${TEXT_SIZE.body} font-semibold text-foreground`} text="More documents for an HK stock account" keyword={opening()} />
      <Highlight class={`${TEXT_SIZE.small} text-muted-foreground`} text="The account application lacks proof of address; the customer got a text" keyword={opening()} />
    </View>
  )
}
```

## Accessibility

- Screen readers read the whole original line; the highlight is visual emphasis only and isn’t read separately.

## Do / Don’t

**Do**

- Highlight only the keyword the user typed
- Use muted-foreground for the rest so only the matches stand out

**Don’t**

- Use it to emphasize ordinary copy
- Use it for long passages that must stay fully visible

## API

### Highlight

| Prop | Type | Default | Description |
|---|---|---|---|
| `text` * | `string` | — | Original text, shown as is with its case unchanged. |
| `keyword` | `string` | — | The text to find, taken straight from the search box value: case-insensitive, with every match highlighted. With an empty string or when omitted, nothing in the row is highlighted. |
| `lines` | `1 \| 2` | `1` | Maximum number of lines shown. |
| `showFullText` | `boolean` | `true` | Show the full text on hover when truncated. Pass false when the containing row pops up its own full preview. |
| `class` | `string` | — | Classes for the whole line of text: font size, color, weight and layout. The component sets the color and weight of matches, with the weight one step above what is written here. |
| `testID` | `string` | — | Test identifier, set on the whole line of text. |

\* required

## Related

- SearchField (search-field)
- List (list)
