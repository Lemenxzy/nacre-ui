# InlineAction

> Use InlineAction for commands and InlineLink for destinations in prose.

Status: experimental, Components: InlineAction, InlineLink

## Import

```tsx
import { InlineAction, InlineLink } from 'nacre-ui'
```

## Usage

Wrap inline content while preserving caller typography.

```tsx
import { Text, View, signal } from 'nsh'
import { InlineAction, Icon, TEXT_SIZE } from 'nacre-ui'

export function InlineActionUsage() {
  const count = signal(0)
  const label = () => 'Open ticket'
  return <View class="gap-3 items-start">
    <InlineAction testID="inline-action" label={label()} tooltip={label()} onPress={() => count.update((n) => n + 1)}>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Created ticket <Text class="font-medium">C20261125</Text></Text>
    </InlineAction>
    <InlineAction label="Call back" padded={false} class="flex-row items-center gap-1" onPress={() => count.update((n) => n + 1)}>
      <Text class={`${TEXT_SIZE.title} text-foreground`}>138 0000 0000</Text><Icon name="phone" size={12} />
    </InlineAction>
    <InlineAction testID="inline-disabled" disabled label={label()} onPress={() => count.update((n) => n + 1)}><Text class={`${TEXT_SIZE.small}`}>Unavailable</Text></InlineAction>
    <Text testID="inline-count" class={`${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>{`count=${count()}`}</Text>
  </View>
}
```

## Examples

### Link in a paragraph

Like Radix Themes Link (https://www.radix-ui.com/themes/docs/components/link), the label wraps inline and is underlined. The label may be shorter than the destination. An NSH text span calls onOpen and is not a separate Tab stop inside a paragraph.

```tsx
import { Text, View, signal } from 'nsh'
import { InlineLink, TEXT_SIZE } from 'nacre-ui'

export function InlineLinkUsage() {
  const target = signal('')
  const href = 'https://example.com/help'
  return (
    <View class="gap-2">
      <Text testID="demo-link-paragraph" class={`${TEXT_SIZE.body} text-foreground`}>
        See: 
        <InlineLink testID="demo-inline-link" label="example.com/help" href={href} onOpen={(url) => target.set(url)} />
      </Text>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{target()}</Text>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus the entry |
| Space / Return | Activate |

## Accessibility

- InlineAction uses label as its button name. InlineLink has a link role: a standalone link is named by its full href, a macOS link inside a paragraph by its visible text.

## Do / Don’t

**Do**

- Keep the accessible name
- Change color on press without scaling

**Don’t**

- Nest interactive controls

## API

### InlineAction

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — | 读屏名；内容可以有分段字重与外部字阶 |
| `tooltip` | `string` | — |  |
| `padded` | `boolean` | — | By default the hover fill has 6 pt of padding on each side, hung outside the box so the text lines up with the text above and below. Turn it off when the caller lays out the whole block itself. |
| `disabled` | `boolean` | — |  |
| `onPress` | `() => void` | — |  |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |
| `children` | `JSX.Element` | — |  |

\* required

### InlineLink

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — | 显示的文字；可短于完整地址 |
| `href` * | `string` | — | 完整目的地，由调用方打开；独立链接以此命名，macOS 段内链接读可见文字 |
| `onOpen` * | `(href: string) => void` | — |  |
| `tone` | `'brand' \| 'neutral' \| 'inverse'` | — | 默认品牌链接色；次要资料用正文色，品牌实底用反色，始终保留下划线 |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* required
