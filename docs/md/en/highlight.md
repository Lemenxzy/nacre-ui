# Highlight

> Highlights matches in the brand text color at weight 500. Defaults to one line. Use lines={2} for previews and showFullText to reveal clipped text on hover.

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
        showFullText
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
| `text` * | `string` | — |  |
| `keyword` | `string` | — |  |
| `lines` | `1 \| 2` | — | 最多显示的行数，默认 1 行。 |
| `showFullText` | `boolean` | — | 文字截断时，悬停显示全文。已有整行预览时无需开启。 |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* required

## Related

- SearchField (search-field)
- List (list)
