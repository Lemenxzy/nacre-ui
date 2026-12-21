# Radio

> Picks one of a few mutually exclusive options, all visible at a glance. RadioRow goes in the library’s RadioGroup; use variant="inline" for “Yes / No”, and full rows when options need a description.

Status: stable, Components: RadioGroup, RadioRow, RadioMark, ThemePicker, LanguagePicker, SwatchPicker

## Import

```tsx
import { RadioGroup, RadioRow, RadioMark, ThemePicker, LanguagePicker, SwatchPicker } from 'nacre-ui'
```

## Usage

```tsx
import { signal } from 'nsh'
import { RadioGroup, RadioRow } from 'nacre-ui'

export function RadioUsage() {
  const notify = signal<'yes' | 'no'>('yes')
  return (
    <RadioGroup direction="row" accessibilityLabel="Notify the customer">
      <RadioRow variant="inline" label="Yes" checked={notify() === 'yes'} onSelect={() => notify.set('yes')} />
      <RadioRow variant="inline" label="No" checked={notify() === 'no'} onSelect={() => notify.set('no')} />
    </RadioGroup>
  )
}
```

## Examples

### Full rows

With the default variant, the whole row is pressable and gets a fill on hover, which suits a vertical group of settings; disabled options drop to 40% and the keyboard skips them.

Phone: With the default variant the whole row is tappable, for a vertical group of settings; disabled options drop to 40%.

```tsx
import { View, signal } from 'nsh'
import { RadioGroup, RadioRow, TOUCH } from 'nacre-ui'

export function RadioRows() {
  const mode = signal<'auto' | 'agent' | 'leader'>('agent')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-65 max-w-full rounded-lg border border-border p-1'}`}>
      <RadioGroup accessibilityLabel="Assignment method">
        <RadioRow label="Auto-assign" checked={mode() === 'auto'} onSelect={() => mode.set('auto')} />
        <RadioRow label="Specific agent" checked={mode() === 'agent'} onSelect={() => mode.set('agent')} />
        <RadioRow label="Transfer to supervisor (no permission)" checked={mode() === 'leader'} onSelect={() => mode.set('leader')} disabled />
      </RadioGroup>
    </View>
  )
}
```

### With a description

children replace the default text with a title plus a one-line description; label is still the screen reader name. For candidate lists with many rows, add selectedTint so the selected row gets the selection fill.

```tsx
import { Text, View, signal } from 'nsh'
import { RadioGroup, RadioRow, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function RadioWithDescription() {
  const reply = signal<'now' | 'queue'>('now')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-75 max-w-full'}`}>
      <RadioGroup accessibilityLabel="New chat intake">
        <RadioRow label="Accept now" checked={reply() === 'now'} onSelect={() => reply.set('now')} selectedTint>
          <Text class={`${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.small} text-foreground`}>Accept now</Text>
          <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>Assign directly when an agent is free</Text>
        </RadioRow>
        <RadioRow label="Queue" checked={reply() === 'queue'} onSelect={() => reply.set('queue')} selectedTint>
          <Text class={`${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.small} text-foreground`}>Queue</Text>
          <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>Queue by priority; turn into a message on timeout</Text>
        </RadioRow>
      </RadioGroup>
    </View>
  )
}
```

### Mark only

RadioMark draws only the dot, for custom selection cards and table rows; the outer element handles interaction and screen readers.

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

Three cards side by side for light, dark and system: a small window preview on top (it has to show the scheme not in use, so it reads the raw values of both default palettes; accent swaps in the current skin’s primary), with icon, name and radio mark below. It is one radio group, so arrow keys move between cards (Panelo settings-1, the gr8r settings page).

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

### Language cards (LanguagePicker)

Radio cards for the interface language, behaving like ThemePicker: a small chat window on top with one incoming and one outgoing bubble written in that language, then the language’s own name with a faint glyph at the end of that line, and its name in the current interface language in gray below (optional; when left out the line stays empty and the cards keep the same height). The caller passes the sentences, names and glyphs. Four cards sit in a row when they fit, otherwise two columns; arrow keys move between cards.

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

A row of 20-point swatches; the selected one gets a ring in its own color and a white check. Names are in the tooltip and the screen reader name. For choices people pick by color, such as an accent color or a tag color.

```tsx
import { signal } from 'nsh'
import { SwatchPicker } from 'nacre-ui'

export function SwatchPickerExample() {
  const value = signal<'teal' | 'violet' | 'ink'>('violet')
  return (
    <SwatchPicker
      testID="demo-swatch"
      accessibilityLabel="Accent color"
      options={[
        { value: 'teal', label: 'Teal', color: '#00a3a3' },
        { value: 'violet', label: 'Violet', color: '#6e56cf' },
        { value: 'ink', label: 'Ink', color: '#18181b' },
      ]}
      value={value()}
      onChange={(next) => value.set(next)}
    />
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
- Use more than 5 options (use a select)

## API

### RadioGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `accessibilityLabel` | `string` | — |  |
| `direction` | `'row' \| 'column'` | — |  |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* required

### RadioRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` * | `boolean` | — |  |
| `onSelect` * | `() => void` | — |  |
| `label` * | `string` | — |  |
| `disabled` | `boolean` | — |  |
| `variant` | `'default' \| 'inline'` | `'default'` | default 整行：行有内边距、悬停有底，焦点环内描；inline 只有圆点 + 文字，不画行底与内边距，焦点环外描（一行并排的「是 / 否」） |
| `inline` | `boolean` | — | 已弃用，改用 `variant="inline"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 variant 为准。 |
| `selectedTint` | `boolean` | — | Fill the whole selected row with the selection tint, for candidate lists where many rows share a screen and the choice must stand out. Without it only the radio dot changes. |
| `testID` | `string` | — |  |
| `class` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* required

### RadioMark

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` * | `boolean` | — |  |

\* required

### ThemePicker

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `ThemeChoice` | — |  |
| `onChange` * | `(value: ThemeChoice) => void` | — |  |
| `labels` * | `Record<ThemeChoice, string>` | — | 三张卡的名字（库不碰 i18n） |
| `accessibilityLabel` * | `string` | — | 整组的读屏名 |
| `accent` | `{ light: string; dark: string }` | — | 预览里那颗主按钮的颜色（当前皮肤的浅 / 深主色）；不给用默认主题的 primary |
| `testID` | `string` | — |  |

\* required

### LanguagePicker

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` * | `readonly LanguageOption<T>[]` | — |  |
| `value` * | `T` | — |  |
| `onChange` * | `(value: T) => void` | — |  |
| `accessibilityLabel` * | `string` | — | 整组的读屏名 |
| `testID` | `string` | — |  |

\* required

### SwatchPicker

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` * | `readonly SwatchOption<T>[]` | — |  |
| `value` * | `T` | — |  |
| `onChange` * | `(value: T) => void` | — |  |
| `accessibilityLabel` * | `string` | — |  |
| `testID` | `string` | — |  |

\* required

## Related

- Checkbox (checkbox)
- Segmented (segmented)
- Select (select)
