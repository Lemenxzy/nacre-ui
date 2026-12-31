# Radio

> Picks one of a few mutually exclusive options, all visible at a glance. RadioRow goes in the library’s RadioGroup; use variant="inline" for “Yes / No”, and full rows when options need a description.

Status: stable, Components: RadioGroup, RadioRow, RadioMark, ThemePicker, SkinPicker, LanguagePicker, SwatchPicker

## Import

```tsx
import { RadioGroup, RadioRow, RadioMark, ThemePicker, SkinPicker, LanguagePicker, SwatchPicker } from 'nacre-ui'
```

## Usage

```tsx
import { signal } from 'nsh'
import { RadioGroup, RadioRow } from 'nacre-ui'

export function RadioUsage() {
  const notify = signal<'yes' | 'no'>('yes')
  return (
    <RadioGroup direction="row" accessibilityLabel="Notify the customer">
      <RadioRow variant="inline" label="Yes" checked={notify() === 'yes'} onChange={() => notify.set('yes')} />
      <RadioRow variant="inline" label="No" checked={notify() === 'no'} onChange={() => notify.set('no')} />
    </RadioGroup>
  )
}
```

## Examples

### Full rows

With the default variant, the whole row is pressable and gets a fill on hover, which suits a vertical group of settings; disabled options drop to 40%, arrow keys skip them, and the reason is in the name.

Phone: With the default variant the whole row is tappable, for a vertical group of settings; disabled options drop to 40%.

```tsx
import { View, signal } from 'nsh'
import { RadioGroup, RadioRow, TOUCH } from 'nacre-ui'

export function RadioRows() {
  const mode = signal<'auto' | 'agent' | 'leader'>('agent')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-65 max-w-full rounded-xl border border-border p-1.25'}`}>
      <RadioGroup accessibilityLabel="Assignment method">
        <RadioRow label="Auto-assign" checked={mode() === 'auto'} onChange={() => mode.set('auto')} />
        <RadioRow label="Specific agent" checked={mode() === 'agent'} onChange={() => mode.set('agent')} />
        <RadioRow label="Transfer to supervisor (no permission)" checked={mode() === 'leader'} onChange={() => mode.set('leader')} disabled />
      </RadioGroup>
    </View>
  )
}
```

### With a description

children replace the default text with a title plus a one-line description; label is still the screen reader name. For candidate lists with many rows, use variant="tinted" so the selected row keeps a light fill.

```tsx
import { Text, View, signal } from 'nsh'
import { RadioGroup, RadioRow, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function RadioWithDescription() {
  const reply = signal<'now' | 'queue'>('now')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-75 max-w-full'}`}>
      <RadioGroup accessibilityLabel="New chat intake">
        <RadioRow label="Accept now" checked={reply() === 'now'} onChange={() => reply.set('now')} variant="tinted">
          <Text class={`${TEXT_SIZE.body} text-foreground`}>Accept now</Text>
          <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>Assign directly when an agent is free</Text>
        </RadioRow>
        <RadioRow label="Queue" checked={reply() === 'queue'} onChange={() => reply.set('queue')} variant="tinted">
          <Text class={`${TEXT_SIZE.body} text-foreground`}>Queue</Text>
          <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>Queue by priority; turn into a message on timeout</Text>
        </RadioRow>
      </RadioGroup>
    </View>
  )
}
```

### Mark only

The dot grows from the center when selected and shrinks away when selection moves. Use RadioMark in custom cards and table rows. The outer element handles interaction and accessibility.

```tsx
import { View } from 'nsh'
import { RadioMark } from 'nacre-ui'

export function RadioMarkOnly() {
  return (
    <View class="flex-row items-center gap-3">
      <RadioMark checked />
      <RadioMark checked={false} />
    </View>
  )
}
```

### Theme cards (ThemePicker)

Three cards side by side for light, dark and system: a small window preview on top in the current skin’s colors, with icon and name below; the selected one gets a check in the preview’s top-right corner. The scheme not in use has to be drawn too: the built-in skins are recognized, and a skin of your own passes both sets through colors. It is one radio group, so arrow keys move between cards.

```tsx
import { View, signal } from 'nsh'
import { ThemePicker } from 'nacre-ui'
import type { ThemeChoice } from 'nacre-ui'

export function ThemePickerExample() {
  const value = signal<ThemeChoice>('system')
  return (
    <View class="w-140 max-w-full">
      <ThemePicker
        testID="demo-theme"
        accessibilityLabel="Appearance"
        labels={{ light: 'Light', dark: 'Dark', system: 'System' }}
        value={value()}
        onChange={(next) => value.set(next)}
      />
    </View>
  )
}
```

### Skin cards (SkinPicker)

Radio cards for the skin, three to a row, with the same width and columns as ThemePicker: a small chat page on top drawn in that skin’s colors for the current light or dark mode, with a color dot and the name below; the selected one gets a check in the preview’s top-right corner. Pass each skin’s colors through colors, straight from the theme JSON’s cssVars (skins in the example holds each theme’s JSON); when ground-solid and ground-wash are there, they draw the window ground and the light gradient at its top. Arrow keys move through the cards in order, across rows. When there are only a few colors and no need to see a whole page, use SwatchPicker.

```tsx
import { View, colorScheme, signal } from 'nsh'
import { SkinPicker } from 'nacre-ui'
import { amber, neutral, ocean, olo, rose, whale } from '../skins'

export function SkinPickerExample() {
  const value = signal<'whale' | 'ocean' | 'olo' | 'amber' | 'rose' | 'neutral'>('whale')
  const mode = () => (colorScheme() === 'dark' ? 'dark' : 'light')
  return (
    <View class="w-140 max-w-full">
      <SkinPicker
        testID="demo-skin"
        accessibilityLabel="Accent color"
        options={[
          { value: 'whale', label: 'Violet', swatch: whale.cssVars[mode()].brand, colors: whale.cssVars },
          { value: 'ocean', label: 'Ocean', swatch: ocean.cssVars[mode()].brand, colors: ocean.cssVars },
          { value: 'olo', label: 'Teal', swatch: olo.cssVars[mode()].brand, colors: olo.cssVars },
          { value: 'amber', label: 'Amber', swatch: amber.cssVars[mode()].brand, colors: amber.cssVars },
          { value: 'rose', label: 'Rose', swatch: rose.cssVars[mode()].brand, colors: rose.cssVars },
          { value: 'neutral', label: 'Graphite', swatch: neutral.cssVars[mode()].primary, colors: neutral.cssVars },
        ]}
        value={value()}
        onChange={(next) => value.set(next)}
      />
    </View>
  )
}
```

### Language cards (LanguagePicker)

Radio cards for the interface language, behaving like ThemePicker: a small chat window on top with one incoming and one outgoing bubble written in that language, then the language’s own name with a faint glyph at the end of that line, and its name in the current interface language in gray below; leave it out when it would repeat the name, and the name is centered in that space so the cards keep the same height. The selected card gets the same corner check as ThemePicker. The caller passes the sentences, names and glyphs. Four cards sit in a row when they fit, otherwise two columns; arrow keys move between cards.

```tsx
import { signal } from 'nsh'
import { LanguagePicker } from 'nacre-ui'

export function LanguagePickerExample() {
  const value = signal<'zh-CN' | 'zh-HK' | 'en' | 'ja-JP'>('zh-CN')
  return (
    <LanguagePicker
      testID="demo-language"
      accessibilityLabel="Interface language"
      options={[
        { value: 'zh-CN', label: '简体中文', description: 'Simplified Chinese', glyph: '简', sample: { incoming: '你好，在吗？', outgoing: '在的，请讲' } },
        { value: 'zh-HK', label: '繁體中文', description: 'Traditional Chinese', glyph: '繁', sample: { incoming: '你好，在嗎？', outgoing: '在的，請講' } },
        { value: 'en', label: 'English', description: '', glyph: 'Aa', sample: { incoming: 'Hi there', outgoing: 'Sure thing' } },
        { value: 'ja-JP', label: '日本語', description: 'Japanese', glyph: 'あ', sample: { incoming: 'こんにちは', outgoing: '承知しました' } },
      ]}
      value={value()}
      onChange={(next) => value.set(next)}
    />
  )
}
```

### Color swatches (SwatchPicker)

A row of 23-point swatches with a thin edge, so colors close to the background still show; the selected one gets a foreground ring 1 point away and a check that turns black or white to suit the swatch. Names are in the tooltip and the screen reader name. For choices people pick by color, such as an accent color or a tag color.

```tsx
import { signal } from 'nsh'
import { SwatchPicker } from 'nacre-ui'

export function SwatchPickerExample() {
  const value = signal<'teal' | 'violet' | 'ink' | 'sand'>('violet')
  return (
    <SwatchPicker
      testID="demo-swatch"
      accessibilityLabel="Accent color"
      options={[
        { value: 'teal', label: 'Teal', color: '#00a3a3' },
        { value: 'violet', label: 'Violet', color: '#6e56cf' },
        { value: 'ink', label: 'Ink', color: '#18181b' },
        { value: 'sand', label: 'Sand', color: '#f2e8cf' },
      ]}
      value={value()}
      onChange={(next) => value.set(next)}
    />
  )
}
```

### Disabled pickers

The whole group drops to 40%, leaves the Tab order and stops reacting to hover and press; say why next to it.

```tsx
import { Text, View, colorScheme } from 'nsh'
import { LanguagePicker, SkinPicker, SwatchPicker, TEXT_SIZE, ThemePicker, TOUCH } from 'nacre-ui'
import { amber, rose, whale } from '../skins'

export function PickersDisabled() {
  const mode = () => (colorScheme() === 'dark' ? 'dark' : 'light')
  return (
    <View class="w-140 max-w-full gap-4">
      <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>Appearance is set by your administrator and can’t be changed here</Text>
      <ThemePicker
        disabled
        accessibilityLabel="Appearance, locked"
        labels={{ light: 'Light', dark: 'Dark', system: 'System' }}
        value="dark"
        onChange={() => {}}
      />
      <SkinPicker
        disabled
        accessibilityLabel="Accent color, locked"
        options={[
          { value: 'whale', label: 'Violet', swatch: whale.cssVars[mode()].brand, colors: whale.cssVars },
          { value: 'amber', label: 'Amber', swatch: amber.cssVars[mode()].brand, colors: amber.cssVars },
          { value: 'rose', label: 'Rose', swatch: rose.cssVars[mode()].brand, colors: rose.cssVars },
        ]}
        value="amber"
        onChange={() => {}}
      />
      <LanguagePicker
        disabled
        accessibilityLabel="Interface language, locked"
        options={[
          { value: 'zh-HK', label: '繁體中文', glyph: '繁', sample: { incoming: '你好，在嗎？', outgoing: '在的，請講' } },
          { value: 'en', label: 'English', glyph: 'Aa', sample: { incoming: 'Hi there', outgoing: 'Sure thing' } },
        ]}
        value="zh-HK"
        onChange={() => {}}
      />
      <SwatchPicker
        disabled
        accessibilityLabel="Tag color, locked"
        options={[
          { value: 'teal', label: 'Teal', color: '#00a3a3' },
          { value: 'violet', label: 'Violet', color: '#6e56cf' },
        ]}
        value="teal"
        onChange={() => {}}
      />
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Stops once for the whole group, on the selected option (or the first enabled one if none) |
| ↑ ↓ / ← → | Move within the group and select, skipping disabled options and wrapping around |
| Space | Select the focused option |

## Accessibility

- RadioGroup’s accessibilityLabel is the group name (“Assignment method”); screen readers read its options as one radio group.
- RadioRow’s label is the screen reader name, and the selected state reads as checked.

## Do / Don’t

**Do**

- Put rows in a RadioGroup (arrow keys move within it)
- Lay out “Yes / No” horizontally
- Select the most common option by default

**Don’t**

- Offer a single option (use a checkbox)
- Import RadioGroup from nsh/base directly
- Use more than 5 options (use a select), except for cards and swatches picked by color

## API

### RadioGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `accessibilityLabel` | `string` | — | Name of this group (“Handling mode”), which the screen reader says first on entering the group. Required when there is no visible label beside it. |
| `direction` | `'row' \| 'column'` | `'column'` | Arrangement. column puts one item per line, stacked; row lays them out horizontally and wraps when they do not fit (inline ones such as “Yes / No”). |
| `class` | `string` | — | Layout classes (width, margin, spacing between items). |
| `testID` | `string` | — | Test identifier, placed on the group. |
| `children` | `JSX.Element` | — | The `RadioRow` items of the group. Other content can go between them. |

\* required

### RadioRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` * | `boolean` | — | Whether it is selected, kept by the caller. |
| `onChange` | `(checked: boolean) => void` | — | Called when this item is selected, always with true. Pressing an already selected item does not call it. |
| `onSelect` | `() => void` | — | Deprecated. Use `onChange`. |
| `label` * | `string` | — | Visible text after the dot, also the accessible name. When children is given it is only the accessible name. |
| `disabled` | `boolean` | — | Cannot be selected: the whole row fades to 40%, the arrow keys skip it and it does not respond to hover or press. Write the reason beside it. |
| `variant` | `'default' \| 'tinted' \| 'inline'` | `'default'` | default is a full row with padding, for a vertical list. tinted keeps a light fill on the selected row, for long lists where the choice must stand out. inline hugs its text, for “Yes / No” laid out in a row. |
| `inline` | `boolean` | — | Deprecated. Use `variant="inline"`. |
| `selectedTint` | `boolean` | — | Deprecated. Use variant="tinted". When both are given, variant wins. |
| `testID` | `string` | — | Test identifier, placed on the whole row. |
| `class` | `string` | — | Layout classes (width, margin, flex). |
| `children` | `JSX.Element` | — | Content placed after the dot instead of label (name with description). Without it label is shown. |

\* required

### RadioMark

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` * | `boolean` | — | Selected: the ring and the center dot switch to the primary color. |

\* required

### ThemePicker

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `ThemeChoice` | — | Selected appearance, kept by the caller. |
| `onChange` * | `(value: ThemeChoice) => void` | — | Called when another card is selected. Changing and saving the appearance are up to the caller. |
| `labels` * | `Record<ThemeChoice, string>` | — | Names on the three cards, also their accessible names (the component ships no copy). |
| `accessibilityLabel` * | `string` | — | Accessible name of the whole group (“Appearance”). |
| `disabled` | `boolean` | — | The whole group cannot be selected: it fades to 40%, leaves the Tab order and does not respond to hover or press. Write the reason beside it. |
| `colors` | `{ light: SkinColors; dark: SkinColors }` | — | Both the light and dark color sets of the current skin; pass the theme’s `cssVars` directly. The preview has to draw the set not in use too. The built-in skins are matched automatically and need nothing; pass it only for a skin you made yourself. |
| `accent` | `{ light: string; dark: string }` | — | Deprecated. Use `colors`. |
| `class` | `string` | — | Layout classes (width, margin). |
| `testID` | `string` | — | Test identifier, placed on the group. The three cards are `${testID}-light`, `-dark` and `-system`, in that order. |

\* required

### SkinPicker

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` * | `readonly SkinOption<T>[]` | — | Available skins, in display order, three to a row. |
| `value` * | `T` | — | Selected skin, kept by the caller. |
| `onChange` * | `(value: T) => void` | — | Called when another card is selected. Changing and saving the skin are up to the caller. |
| `accessibilityLabel` * | `string` | — | Accessible name of the whole group (“Accent color”). |
| `disabled` | `boolean` | — | The whole group cannot be selected: it fades to 40%, leaves the Tab order and does not respond to hover or press. Write the reason beside it. |
| `class` | `string` | — | Layout classes (width, margin). |
| `testID` | `string` | — | Test identifier, placed on the group. Each card is `${testID}-${value}`, and the dot inside it adds `-swatch`. |

\* required

### LanguagePicker

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` * | `readonly LanguageOption<T>[]` | — | Available languages, in display order. They sit in one row when they fit, each at least 128 wide; otherwise they are arranged in two columns. |
| `value` * | `T` | — | Selected language, kept by the caller. |
| `onChange` * | `(value: T) => void` | — | Called when another card is selected. Changing the interface language is up to the caller. |
| `accessibilityLabel` * | `string` | — | Accessible name of the whole group (“Interface language”). |
| `disabled` | `boolean` | — | The whole group cannot be selected: it fades to 40%, leaves the Tab order and does not respond to hover or press. Write the reason beside it. |
| `class` | `string` | — | Layout classes (width, margin). Fills the width by default. |
| `testID` | `string` | — | Test identifier, placed on the group. Each card is `${testID}-${value}`, and the dot inside it adds `-swatch`. |

\* required

### SwatchPicker

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` * | `readonly SwatchOption<T>[]` | — | Available colors, in display order. |
| `value` * | `T` | — | Selected color, kept by the caller. |
| `onChange` * | `(value: T) => void` | — | Called when another swatch is selected. |
| `accessibilityLabel` * | `string` | — | Accessible name of the whole group (“Accent color”). |
| `disabled` | `boolean` | — | The whole group cannot be selected: it fades to 40%, leaves the Tab order and does not respond to hover or press. Write the reason beside it. |
| `class` | `string` | — | Layout classes (margin, self alignment). |
| `testID` | `string` | — | Test identifier, placed on the group. Each swatch is `${testID}-${value}`. |

\* required

## Related

- Checkbox (checkbox)
- Segmented (segmented)
- Select (select)
