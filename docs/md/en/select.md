# Select

> Picks one option from a set. SelectMenu owns the popup and the options (nsh/base Select; the list opens below the trigger, not over it), SelectTrigger is the trigger in a form; more than 10 options get a search row that filters by title.

Status: stable, Components: SelectTrigger, SelectMenu

## Import

```tsx
import { SelectTrigger, SelectMenu } from 'nacre-ui'
```

## Usage

Pass SelectTrigger as the trigger to follow the menu’s open state. Use the function form for a custom button whose appearance depends on that state.

```tsx
import { signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre-ui'

const LANGS = [
  { value: 'zh', label: '简体中文' },
  { value: 'hk', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
]

const labelOf = (value: string) => LANGS.find((o) => o.value === value)?.label

export function SelectUsage() {
  const lang = signal('en')
  return (
    <SelectMenu
      testID="demo-select-lang"
      accessibilityLabel="Language"
      options={LANGS}
      value={lang()}
      onChange={(value) => lang.set(value)}
      searchable={false}
      trigger={<SelectTrigger testID="demo-select-lang-trigger" class="w-40" value={labelOf(lang())} accessibilityLabel="Language" />}
    />
  )
}
```

## Examples

### States

Placeholder, invalid and disabled. Pair invalid with a Field that says what is wrong, not the red border alone, and write under a disabled field why it cannot be changed.

```tsx
import { View } from 'nsh'
import { Field, SelectTrigger, TOUCH } from 'nacre-ui'

export function SelectStates() {
  const choose = 'Choose…'
  const category = 'Category'
  const status = 'Status'
  const result = 'Result'
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} label={category}>
        <SelectTrigger class="w-full" placeholder={choose} accessibilityLabel={category} />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} required label={status} error="Choose a status to save">
        <SelectTrigger class="w-full" placeholder={choose} invalid accessibilityLabel={status} />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} label={result} description="This chat is archived and can’t be changed">
        <SelectTrigger class="w-full" value="Resolved" disabled accessibilityLabel={result} />
      </Field>
    </View>
  )
}
```

### Disabled options and no options

A disabled option stays visible but cannot be picked, and the arrow keys skip it. With no options the popup says so; explain why under the field.

```tsx
import { View, signal } from 'nsh'
import { Field, SelectMenu, SelectTrigger, TOUCH } from 'nacre-ui'

export function SelectOptions() {
  const agent = signal('chen')
  const assignee = 'Assigned agent'
  const group = 'Skill group'
  const agents = [
    { value: 'lin', label: 'Lin Jiayi' },
    { value: 'zhou', label: 'Zhou Kexin (offline)', disabled: true },
    { value: 'chen', label: 'Chen Zhiyuan' },
  ]
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} label={assignee}>
        <SelectMenu block testID="demo-select-agent" accessibilityLabel={assignee} options={agents} value={agent()} onChange={(value) => agent.set(value)}
          trigger={<SelectTrigger block accessibilityLabel={assignee} value={agents.find((o) => o.value === agent())?.label} />} />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} label={group} description="No skill groups yet">
        <SelectMenu block testID="demo-select-empty" accessibilityLabel={group} options={[]} value="" onChange={() => {}}
          trigger={<SelectTrigger block accessibilityLabel={group} placeholder="Choose…" />} />
      </Field>
    </View>
  )
}
```

### Status colors

Give tone when the options are statuses (resolved, in progress, unresolved). A status dot sits before the option text and the trigger value, in the color of a Tag dot in lists. Once any option has a color, every row keeps that column, and so does the trigger: its dot is 13 pt from the trigger's left edge, in line with the row dots. Leave it out for options that are not statuses.

```tsx
import { signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre-ui'

const STATUSES = [
  { value: 'resolved', label: 'Resolved', tone: 'success' as const },
  { value: 'processing', label: 'In progress', tone: 'warning' as const },
  { value: 'unresolved', label: 'Unresolved', tone: 'destructive' as const },
]

export function SelectTones() {
  const status = signal('')
  return (
    <SelectMenu
      testID="demo-select-status"
      accessibilityLabel="Status"
      options={STATUSES}
      value={status()}
      onChange={(value) => status.set(value)}
      trigger={
        <SelectTrigger
          testID="demo-select-status-trigger"
          valueTestID="demo-select-status-value"
          class="w-40"
          value={STATUSES.find((o) => o.value === status())?.label}
          placeholder="Status"
          accessibilityLabel="Status"
        />
      }
    />
  )
}
```

### Prefix and icon

The trigger value can follow a prefix (“Hotline: ”) or a leading icon. Opened, the options start from the menu's left edge as usual (13 pt in, in line with the prefix or icon); the menu adds no indent to line up with the value. The popup edges stay on the trigger edges. The trigger reserves room for the longest option plus the prefix or icon, so its width and trailing arrow stay put when the value changes. A prefix that ends in a full-width colon gets no extra gap before the value.

```tsx
import { View, signal } from 'nsh'
import { Icon, SelectMenu, SelectTrigger } from 'nacre-ui'

const LANGS = [
  { value: 'zh', label: '简体中文' },
  { value: 'hk', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
]

const labelOf = (value: string) => LANGS.find((o) => o.value === value)?.label

export function SelectPrefix() {
  const lang = signal('en')
  const line = signal('en')
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <SelectMenu
        testID="demo-select-globe"
        accessibilityLabel="Language"
        options={LANGS}
        value={lang()}
        onChange={(value) => lang.set(value)}
        searchable={false}
        trigger={<SelectTrigger variant="ghost" leading={<Icon name="globe" size={14} color="muted-foreground" />} value={labelOf(lang())} valueTestID="demo-select-globe-value" accessibilityLabel="Language" />}
      />
      <SelectMenu
        testID="demo-select-prefix"
        accessibilityLabel="Hotline"
        options={LANGS}
        value={line()}
        onChange={(value) => line.set(value)}
        searchable={false}
        trigger={<SelectTrigger variant="filled" prefix="Hotline: " value={labelOf(line())} valueTestID="demo-select-prefix-value" accessibilityLabel="Hotline" />}
      />
    </View>
  )
}
```

### Sizes

The same size steps as TextField and Button; controls in one row share one step. Field, filled and ghost all draw the up and down arrows, which sets them apart from command menus such as “Export ▾”.

```tsx
import { View, signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre-ui'

const LANGS = [
  { value: 'zh', label: '简体中文' },
  { value: 'hk', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
]

const labelOf = (value: string) => LANGS.find((o) => o.value === value)?.label

export function SelectSizes() {
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => {
        const lang = signal('en')
        return (
          <SelectMenu
            testID={`demo-select-size-${size}`}
            accessibilityLabel={'Language' + ` ${size}`}
            options={LANGS}
            value={lang()}
            onChange={(value) => lang.set(value)}
            searchable={false}
            trigger={<SelectTrigger class="w-40" size={size} value={labelOf(lang())} accessibilityLabel={'Language' + ` ${size}`} />}
          />
        )
      })}
      {(['filled', 'ghost'] as const).map((variant) => {
        const lang = signal('en')
        return (
          <SelectMenu
            testID={`demo-select-${variant}`}
            accessibilityLabel={'Language' + ` ${variant}`}
            options={LANGS}
            value={lang()}
            onChange={(value) => lang.set(value)}
            searchable={false}
            trigger={<SelectTrigger variant={variant} size="sm" value={labelOf(lang())} accessibilityLabel={'Language' + ` ${variant}`} />}
          />
        )
      })}
    </View>
  )
}
```

### Opening a panel

When the trigger opens a calendar or a time range instead of a list to pick from, set opens="panel": the arrow becomes a single one that points up while open. Pair the trigger with a Popover and pass its open state as expanded.

```tsx
import { signal } from 'nsh'
import { Popover, SelectTrigger, SkinnedCalendar } from 'nacre-ui'

export function SelectPanel() {
  const day = signal('2026-11-12')
  const open = signal(false)
  const label = 'Follow-up date'
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => open.set(next)}
      accessibilityLabel={label}
      trigger={({ open: shown, ref }) => (
        <SelectTrigger testID="demo-select-panel" class="w-40" opens="panel" value={day()} accessibilityLabel={label} expanded={shown()} viewRef={ref} />
      )}
    >
      <SkinnedCalendar
        testID="demo-select-panel-calendar"
        value={day()}
        onChange={(next) => {
          if (typeof next !== 'string') return
          day.set(next)
          open.set(false)
        }}
      />
    </Popover>
  )
}
```

### Invite a member

Search for a team, choose a role and enter an address. With more than 10 teams the popup shows a search row by itself, and the reason sits next to the button until the email is filled in. Review the recipient, team, role, language and expiry after creating the invitation locally. No email is sent.

```tsx
import { View, signal, token } from 'nsh'
import { Card, Field, FormActions, Icon, SectionHeader, Segmented, SelectMenu, SelectTrigger, Switch, TextField, joinText } from 'nacre-ui'

const LANGS = [
  { value: 'zh', label: '简体中文' },
  { value: 'hk', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
]

const labelOf = (value: string) => LANGS.find((o) => o.value === value)?.label

const inviteTeams = () => [
  { value: 'support', label: 'Support' },
  { value: 'sales', label: 'Sales' },
  { value: 'design', label: 'Design' },
  { value: 'product', label: 'Product' },
  { value: 'research', label: 'Research' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'operations', label: 'Operations' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'finance', label: 'Finance' },
  { value: 'legal', label: 'Legal' },
  { value: 'people', label: 'People' },
]

const inviteRoles = () => [
  { value: 'guest', label: 'Guest',
    hint: 'Can only view chats shared with them.' },
  { value: 'member', label: 'Member',
    hint: 'Can view and reply to team chats.' },
  { value: 'admin', label: 'Admin',
    hint: 'Can manage members and permissions.' },
]

export function InviteCard() {
  const gap = () => Number(token('control-gap-sm'))
  const teams = inviteTeams()
  const roles = inviteRoles()
  const lang = signal('en')
  const team = signal('support')
  const email = signal('')
  const access = signal('member')
  const expires = signal(true)
  const summary = signal('')
  const blurred = signal(false)
  const role = () => roles.find(o => o.value === access())!
  const group = () => teams.find(o => o.value === team())!.label
  const expiry = 'Expire after 7 days'
  const language = 'Language'
  const target = 'Team'
  const roleLabel = 'Role'
  const valid = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email().trim())
  const invalid = () => blurred() && !!email().trim() && !valid()
  const edit = (text: string) => { email.set(text); summary.set(''); blurred.set(false) }
  const invite = () => {
    const duration = expires() ? expiry : 'No expiry'
    summary.set(joinText([email().trim(), group(), role().label, labelOf(lang()), duration]))
    email.set('')
  }
  return (
    <Card variant="tile" class="w-96 max-w-full">
      <SectionHeader
        icon={<Icon name={summary() ? 'check' : 'user'} size={16} color={summary() ? 'success' : 'muted-foreground'} />}
        title={summary() ? 'Invitation created' : 'Invite a member'}
        hint={summary() || 'Local preview only. No email will be sent.'} />
      <View class="flex-row flex-wrap" style={{ gap: gap() * 2 }}>
        <Field label={language} size="sm" class="grow w-36">
          <SelectMenu block testID="invite-lang" accessibilityLabel={language}
            searchable={false} options={LANGS} value={lang()} onChange={lang.set}
            trigger={<SelectTrigger block accessibilityLabel={language}
              value={labelOf(lang())} />} />
        </Field>
        <Field label={target} size="sm" class="grow w-36">
          <SelectMenu block testID="invite-team" accessibilityLabel={target}
            options={teams} value={team()} onChange={team.set}
            trigger={<SelectTrigger block accessibilityLabel={target} value={group()} />} />
        </Field>
      </View>
      <Field label="Email" size="sm" required
        description="Enter an email to create the invitation."
        error={invalid() ? 'Enter a valid email address.' : null}>
        <TextField keyboardType="email-address" value={email()} invalid={invalid()} onBlur={() => blurred.set(true)}
          placeholder="alex@example.com" onChange={edit} />
      </Field>
      <Field label={roleLabel} size="sm" description={role().hint}>
        <Segmented fill value={access()} onChange={access.set} options={roles} accessibilityLabel={roleLabel} />
      </Field>
      <Field label={expiry} orientation="horizontal" labelWidth="flex" labelWeight="normal">
        <Switch checked={expires()} onChange={expires.set} accessibilityLabel={expiry} />
      </Field>
      <FormActions size="sm" submitLabel="Create invitation" submitDisabled={!valid()}
        cancelLabel="Reset" onCancel={() => {
          edit(''); lang.set('en'); team.set('support'); access.set('member'); expires.set(true)
        }}
        onSubmit={invite} />
    </Card>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Space / Return / ↓ | Open |
| ↑ ↓ | Move between options, starting from the selected one |
| Return | Choose and close |
| Esc | Close; the focus goes back to the trigger |
| Tab / ⇧Tab | Close and move the focus on |

## Accessibility

- On its own, SelectTrigger is named “field: current value”; the colon follows the language of the field name.
- The trigger reads as a combo box: its name is the field (“Language”), its value the chosen option (“English”), and it reads as expanded while open.
- accessibilityLabel is required: the field’s name.
- To search options by alias (an English name, pinyin), use ComboboxPopover from the Combobox page.
- With a search field, Tab closes the options and puts focus back on the trigger; one more Tab goes to the next control.

## Do / Don’t

**Do**

- 5–10 mutually exclusive options
- In a form, pair it with a Field for the label and the error

**Don’t**

- Use it for 2–5 options that should all be visible at once (use Segmented)
- Offer more than 10 options without search (use Combobox)

## API

### SelectTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string \| null` | — | Text for the selected value. An empty value shows the placeholder. |
| `placeholder` | `string` | — | Text to show when the field has no value. |
| `prefix` | `string` | — | Muted text before the value, such as a field name. A prefix that ends in a full-width colon sits right against the value. |
| `leading` | `JSX.Element` | — | Element before the value, such as an icon or status dot. |
| `trailing` | `JSX.Element` | — | Replaces the arrow. For a clear action, reserve this space and place the clear button outside the trigger. Do not use it to swap the arrow: use opens. |
| `opens` | `'options' \| 'panel'` | `'options'` | What the trigger opens, which decides the arrow. Use options (the default) to pick one of several items: up and down arrows. Use panel for a calendar or a time range: a single arrow that points up while open. Touch opens a bottom sheet and always draws a single arrow. |
| `variant` | `'field' \| 'filled' \| 'ghost'` | — | Use field in a form, filled for a toolbar filter, or ghost for a trigger with no fill until it is hovered. The arrow is the same in all three and depends on opens. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | — | Desktop heights are 24, 28, 32 and 36 points from xs to lg. Touch uses the corresponding device tokens. |
| `textSize` | `'small'` | — | Text size of the value and prefix, taken from size by default. Use small (12pt) beside small buttons in the same row. Options stay at 13pt and still line up on the left edge. |
| `invalid` | `boolean` | — | Marks the field as invalid visually and for assistive technology. |
| `disabled` | `boolean` | — | Disables the trigger. |
| `block` | `boolean` | — | Fill the row. Pair with the block prop on SelectMenu. |
| `class` | `string` | — | Additional layout or width classes. |
| `expanded` | `boolean` | — | Inherits the open state of its SelectMenu. Pass an explicit value to override it or to control a standalone trigger. |
| `testID` | `string` | — | Test identifier for the trigger. The raised edge, red when invalid, is `${testID}-edge`. |
| `valueTestID` | `string` | — | Test identifier for the displayed value. |
| `accessibilityLabel` | `string` | — | Field name spoken before the current value. Supply it when there is no visible label. |
| `onLayout` | `(event: { bounds: { size: { width: number } } }) => void` | — | Called when the trigger is measured. |
| `viewRef` | `(node: ViewRef) => void` | — | Provides the trigger node for restoring focus. |

\* required

### SelectMenu

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` * | `string` | — | Base test identifier for the menu and its options. |
| `accessibilityLabel` * | `string` | — | Spoken field name and title of the touch sheet. |
| `options` * | `readonly SelectOption[]` | — | Choices in display order. |
| `value` * | `string` | — | The currently selected option value. |
| `onChange` * | `(value: string) => void` | — | Called when a different option is selected. |
| `trigger` * | `JSX.Element \| ((open: () => boolean) => JSX.Element)` | — | SelectTrigger follows the menu automatically. A custom trigger function receives the open state. |
| `minWidth` | `number` | — | Minimum popup width. By default it matches the trigger and grows until every option reads in full, up to 8 points from the window edges. |
| `fitTrigger` | `boolean` | — | Size the trigger for the longest option (true by default). Pass false when the layout already fixes the trigger width: the trigger keeps its width, a wider popup still lines up on the left, and when space runs out it narrows or aligns to the right edge. |
| `searchable` | `boolean` | — | Show the search field. By default it appears for more than ten options. |
| `placement` | `'top' \| 'bottom'` | — | Open below the trigger by default. Use top for a field near the bottom of a window. |
| `disabled` | `boolean` | — | Prevents the menu from opening. Set disabled on the trigger to show its disabled appearance. |
| `block` | `boolean` | — | Fill the row. Pass block to the trigger as well. The popup is as wide as the row and only grows when an option would not fit. |

\* required

## Related

- Combobox (combobox)
- Segmented (segmented)
- Field (field)
