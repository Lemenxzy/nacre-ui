# Bottom sheet TouchSheet

> Present a temporary task from the bottom of a phone screen. The title and search field stay above the scrolling results. Options and the bottom safe area share the sheet material, with inset separators between rows.

Status: experimental, Components: TouchSheet, TouchSheetFrame, TouchPageSheet, TouchSearchField, TouchTrigger

## Import

```tsx
import { TouchSheet, TouchSheetFrame, TouchPageSheet, TouchSearchField, TouchTrigger } from 'nacre-ui'
```

## Search and select

Tap the language field and type to filter the list. Choosing a result dismisses the sheet and updates the field. Once something is chosen, Clear appears at the top right.

```tsx
import { Text, View, signal } from 'nsh'
import { SelectTrigger, TEXT_SIZE, TouchGroup, TouchRow, TouchSearchField, TouchSheet, TouchTrigger } from 'nacre-ui'

export function TouchSheetSearch() {
  const open = signal(false)
  const query = signal('')
  const value = signal('')
  const title = () => 'Language'
  const languages = ['English', '日本語', '简体中文']
  const matched = () => languages.filter((name) => name.toLowerCase().includes(query().trim().toLowerCase()))
  const pick = (name: string) => { value.set(name); open.set(false) }
  return <View class="flex-row">
    <TouchTrigger testID="demo-touch-sheet-trigger" accessibilityLabel={value() ? `${title()}: ${value()}` : title()} expanded={open()} onPress={() => { query.set(''); open.set(true) }}>
      <SelectTrigger accessibilityLabel={title()} placeholder={title()} value={value()} expanded={open()} />
    </TouchTrigger>
    <TouchSheet testID="demo-touch-sheet" open={open()} title={title()} contentHeight={156} onClose={() => open.set(false)}
      left={{ label: 'Cancel', onPress: () => open.set(false) }}
      right={value() ? { label: 'Clear', testID: 'demo-touch-sheet-clear', onPress: () => pick('') } : undefined}
      top={<TouchSearchField testID="demo-touch-sheet-search" accessibilityLabel="Search languages" placeholder="Search languages" value={query()} onChange={(v) => query.set(v)} />}>
      <If when={matched().length > 0} else={<Text class={`px-4 py-8 text-center ${TEXT_SIZE.body} text-muted-foreground`}>Nothing found</Text>}>
        <TouchGroup><Each of={matched()} key={(name) => name}>
          {(name) => <TouchRow label={name()} checked={name() === value()} onPress={() => pick(name())} />}
        </Each></TouchGroup>
      </If>
    </TouchSheet>
  </View>
}

function Search(props: { size?: 'sm' | 'md'; surface?: 'secondary' | 'card' | 'glass'; testID?: string; text?: string; loading?: boolean; invalid?: boolean; readOnly?: boolean; disabled?: boolean }) {
  const text = signal(props.text ?? '')
  const name = () => 'Search customers'
  return <TouchSearchField testID={props.testID} size={props.size} surface={props.surface} loading={props.loading} invalid={props.invalid} readOnly={props.readOnly} disabled={props.disabled}
    accessibilityLabel={name()} placeholder={name()} value={text()} onChange={(next) => text.set(next)} />
}
```

## Examples

### Long list with a bottom Done button

When the content is taller than the screen, the sheet stops at 85% of the screen height and the middle scrolls. Mark right as primary to move it to the bottom as the confirm button; footer is the secondary action to its left. Checking rows only changes a draft until you tap Done.

```tsx
import { View, signal } from 'nsh'
import { Button, TouchGroup, TouchRow, TouchSheet } from 'nacre-ui'

const labels = () => [
  { value: 'vip', label: 'VIP' },
  { value: 'new', label: 'New customer' },
  { value: 'follow', label: 'Follow up' },
  { value: 'complaint', label: 'May complain' },
  { value: 'deposit', label: 'Deposit not credited' },
  { value: 'withdraw', label: 'Withdrawal question' },
  { value: 'kyc', label: 'Documents missing' },
  { value: 'password', label: 'Forgot password' },
  { value: 'fee', label: 'Fee question' },
  { value: 'corporate', label: 'Corporate action' },
  { value: 'transfer', label: 'Account transfer' },
  { value: 'tax', label: 'Tax documents' },
  { value: 'app', label: 'App crash' },
  { value: 'other', label: 'Other' },
]

export function TouchSheetConfirm() {
  const open = signal(false)
  const saved = signal<string[]>(['vip', 'deposit'])
  const draft = signal<string[]>([])
  const title = () => 'Chat labels'
  const toggle = (value: string) => draft.set(draft().includes(value) ? draft().filter((v) => v !== value) : [...draft(), value])
  return <View class="flex-row">
    <Button testID="demo-touch-confirm-open" onPress={() => { draft.set(saved()); open.set(true) }}>{`${title()} ${saved().length}`}</Button>
    <TouchSheet testID="demo-touch-confirm" open={open()} title={title()} contentHeight={labels().length * 52} onClose={() => open.set(false)}
      left={{ label: 'Cancel', onPress: () => open.set(false) }}
      footer={{ label: 'Clear', testID: 'demo-touch-confirm-clear', disabled: !draft().length, onPress: () => draft.set([]) }}
      right={{ label: 'Done', testID: 'demo-touch-confirm-done', primary: true, onPress: () => { saved.set(draft()); open.set(false) } }}>
      <TouchGroup><Each of={labels()} key={(item) => item.value}>
        {(item) => <TouchRow testID={`demo-touch-confirm-${item().value}`} label={item().label} checkRole="checkbox" checked={draft().includes(item().value)} onPress={() => toggle(item().value)} />}
      </Each></TouchGroup>
    </TouchSheet>
  </View>
}
```

### Two heights

TouchSheetFrame provides only the surface, the scrim and the grabber; you lay out the title and the scroll area. List the heights in detents and people drag the sheet or press the grabber to switch. The sheet is laid out at its tallest height, so at half height its lower part is off screen: size the scroll area for the current height, or the last rows can’t be reached.

```tsx
import { Scroll, Text, View, safeArea, signal, windowSize } from 'nsh'
import type { SheetDetent } from 'nsh/base'
import { Button, TouchGroup, TouchRow, TouchSheetFrame } from 'nacre-ui'

const labels = () => [
  { value: 'vip', label: 'VIP' },
  { value: 'new', label: 'New customer' },
  { value: 'follow', label: 'Follow up' },
  { value: 'complaint', label: 'May complain' },
  { value: 'deposit', label: 'Deposit not credited' },
  { value: 'withdraw', label: 'Withdrawal question' },
  { value: 'kyc', label: 'Documents missing' },
  { value: 'password', label: 'Forgot password' },
  { value: 'fee', label: 'Fee question' },
  { value: 'corporate', label: 'Corporate action' },
  { value: 'transfer', label: 'Account transfer' },
  { value: 'tax', label: 'Tax documents' },
  { value: 'app', label: 'App crash' },
  { value: 'other', label: 'Other' },
]

export function TouchSheetDetents() {
  const HALF: SheetDetent = { fraction: 0.5 }
  const HEAD = 52
  const GRABBER = 20
  const open = signal(false)
  const detent = signal<SheetDetent>(HALF)
  const title = () => 'Chat labels'
  // 面板按最高的一档排版，停在半屏时下半截在屏幕外：滚动区的高跟着档位走，最后一行才滚得出来
  const room = () => (windowSize().height - safeArea().top) * (detent() === 'large' ? 1 : 0.5) - HEAD - GRABBER
  return <View class="flex-row">
    <Button testID="demo-touch-frame-open" expanded={open()} onPress={() => { detent.set(HALF); open.set(true) }}>{title()}</Button>
    <TouchSheetFrame title={title()} open={open()} onOpenChange={open.set} detents={[HALF, 'large']} detent={detent()} onDetentChange={detent.set} grabber>
      <View testID="demo-touch-frame">
        <View class="px-4 items-center justify-center" style={{ height: HEAD }}>
          <Text role="header" class="text-m-title font-semibold text-foreground">{title()}</Text>
        </View>
        <Scroll testID="demo-touch-frame-body" style={{ height: room() }}>
          <View style={{ paddingBottom: safeArea().bottom }}>
            <TouchGroup><Each of={labels()} key={(item) => item.value}>{(item) => <TouchRow label={item().label} />}</Each></TouchGroup>
          </View>
        </Scroll>
      </View>
    </TouchSheetFrame>
  </View>
}
```

### Form sheet with a header

Tap Add note to open the sheet, with Cancel at the top left and Done at the top right. On iOS it is the system sheet: the grabber, corners, swipe to dismiss and keyboard avoidance come from the system, and the header shows the system close and done buttons. On Android the library draws the sheet. Done stays disabled until the note has text.

```tsx
import { View, signal } from 'nsh'
import { Button, TextField, TouchPageSheet } from 'nacre-ui'

export function TouchPageSheetForm() {
  const open = signal(false)
  const note = signal('')
  const saved = signal('')
  return <View class="flex-row">
    <Button onPress={() => { note.set(saved()); open.set(true) }}>Add note</Button>
    <TouchPageSheet testID="demo-touch-page-sheet" open={open()} onOpenChange={(next) => open.set(next)} title="Note"
      left={{ label: 'Cancel', onPress: () => open.set(false) }}
      right={{ label: 'Done', primary: true, disabled: note().trim() === '', onPress: () => { saved.set(note()); open.set(false) } }}>
      <View class="pt-2 px-4">
        <TextField multiline size="lg" height={96} autoFocus accessibilityLabel="Note" value={note()} onChange={(v) => note.set(v)} />
      </View>
    </TouchPageSheet>
  </View>
}
```

### Two heights and a pushed page

It opens at half height; drag up for the full height. Tap a record to push its details, then go back with the button or a swipe. The caller drops the top page in onPop.

```tsx
import { Scroll, Text, View, signal } from 'nsh'
import type { SheetDetent } from 'nsh/base'
import { Button, TEXT_SIZE, TouchGroup, TouchPageSheet, TouchRow } from 'nacre-ui'
import type { TouchSheetPage } from 'nacre-ui'

const records = () => [
  { id: 'deposit', title: 'Deposit missing for two days', time: '12-03 14:20', summary: 'The customer wired HKD 50,000 and the bank shows it as sent. Logged and waiting for Finance to check.' },
  { id: 'password', title: 'Forgot the login password', time: '11-28 09:41', summary: 'Identity checked and a reset link sent. The customer changed it during the chat and can sign in.' },
  { id: 'transfer', title: 'Wants to transfer shares in', time: '11-15 18:05', summary: 'Explained the forms and how long a transfer takes. The customer will prepare the documents.' },
]

export function TouchPageSheetPages() {
  const open = signal(false)
  const detent = signal<SheetDetent>('medium')
  const pages = signal<TouchSheetPage[]>([])
  const push = (id: string) => {
    const record = records().find((item) => item.id === id)!
    pages.set([{
      key: id,
      title: 'Contact details',
      testID: `demo-touch-pages-${id}`,
      render: () => (
        <View class="px-4 pt-2 gap-2">
          <Text class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{record.title}</Text>
          <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>{record.time}</Text>
          <Text class={`${TEXT_SIZE.body} text-foreground`}>{record.summary}</Text>
        </View>
      ),
    }])
  }
  return <View class="flex-row">
    <Button testID="demo-touch-pages-open" onPress={() => { pages.set([]); detent.set('medium'); open.set(true) }}>Contact history</Button>
    <TouchPageSheet testID="demo-touch-pages" open={open()} onOpenChange={(next) => open.set(next)} title="Contact history"
      detents={['medium', 'large']} detent={detent()} onDetentChange={(next) => detent.set(next)}
      left={{ label: 'Close', testID: 'demo-touch-pages-close', onPress: () => open.set(false) }}
      pages={pages()} onPop={() => pages.set(pages().slice(0, -1))} back={{ label: 'Back', testID: 'demo-touch-pages-back' }}>
      <Scroll class="flex-1">
        <TouchGroup><Each of={records()} key={(record) => record.id}>
          {(record) => <TouchRow testID={`demo-touch-pages-row-${record().id}`} label={record().title} description={record().time} chevron onPress={() => push(record().id)} />}
        </Each></TouchGroup>
      </Scroll>
    </TouchPageSheet>
  </View>
}
```

### Trigger

The tap lands on the outer view, and the SelectTrigger inside changes color and dims with it. A trigger sized to its content belongs in a row, otherwise the blank space on its right opens the sheet too. In a form, pass block to fill the row.

```tsx
import { View } from 'nsh'
import { Field, SelectTrigger, TouchTrigger } from 'nacre-ui'

export function TouchTriggerStates() {
  const title = () => 'Language'
  const chosen = 'English'
  const name = () => `${title()}: ${chosen}`
  return <View class="gap-4">
    <Field label={title()}>
      <View class="flex-row">
        <TouchTrigger accessibilityLabel={name()} onPress={() => {}}><SelectTrigger accessibilityLabel={title()} value={chosen} /></TouchTrigger>
      </View>
    </Field>
    <Field label={title()} description="Follows the system setting">
      <View class="flex-row">
        <TouchTrigger testID="demo-touch-trigger-disabled" disabled accessibilityLabel={name()} onPress={() => {}}><SelectTrigger accessibilityLabel={title()} value={chosen} /></TouchTrigger>
      </View>
    </Field>
    <Field label={title()} description="block fills the row, for forms">
      <View class="flex-row">
        <TouchTrigger block accessibilityLabel={name()} onPress={() => {}}><SelectTrigger block accessibilityLabel={title()} value={chosen} /></TouchTrigger>
      </View>
    </Field>
  </View>
}
```

### Search field surfaces and heights

Use the default light gray above a list on white, card on a gray page, and glass inside a glass header. sm is 36 high for sheets and lists; md is 44 high for a dedicated search page.

```tsx
import { View, signal } from 'nsh'
import { TouchSearchField } from 'nacre-ui'

function Search(props: { size?: 'sm' | 'md'; surface?: 'secondary' | 'card' | 'glass'; testID?: string; text?: string; loading?: boolean; invalid?: boolean; readOnly?: boolean; disabled?: boolean }) {
  const text = signal(props.text ?? '')
  const name = () => 'Search customers'
  return <TouchSearchField testID={props.testID} size={props.size} surface={props.surface} loading={props.loading} invalid={props.invalid} readOnly={props.readOnly} disabled={props.disabled}
    accessibilityLabel={name()} placeholder={name()} value={text()} onChange={(next) => text.set(next)} />
}

export function TouchSearchFieldSurfaces() {
  return <View class="rounded-xl overflow-hidden">
    <View class="p-4 gap-3 bg-card"><Search /><Search size="md" /></View>
    <View class="p-4 gap-3 bg-grouped"><Search surface="card" /><Search surface="card" size="md" /></View>
    <View class="p-4 gap-3 bg-grouped"><Search surface="glass" /><Search surface="glass" size="md" /></View>
  </View>
}
```

### Search field states

Pass loading while waiting for the server: a spinner appears before the clear button. A disabled field can’t be focused. A read-only one drops the fill and placeholder, and its text can still be copied.

```tsx
import { View, signal } from 'nsh'
import { Field, TouchSearchField } from 'nacre-ui'

function Search(props: { size?: 'sm' | 'md'; surface?: 'secondary' | 'card' | 'glass'; testID?: string; text?: string; loading?: boolean; invalid?: boolean; readOnly?: boolean; disabled?: boolean }) {
  const text = signal(props.text ?? '')
  const name = () => 'Search customers'
  return <TouchSearchField testID={props.testID} size={props.size} surface={props.surface} loading={props.loading} invalid={props.invalid} readOnly={props.readOnly} disabled={props.disabled}
    accessibilityLabel={name()} placeholder={name()} value={text()} onChange={(next) => text.set(next)} />
}

export function TouchSearchFieldStates() {
  const customer = 'Lin Jiayi'
  return <View class="gap-4">
    <Field label="Searching"><Search testID="demo-touch-search-loading" text={customer} loading /></Field>
    <Field label="Error" error="Enter at least 2 characters"><Search testID="demo-touch-search-invalid" text="L" invalid /></Field>
    <Field label="Disabled" description="Choose a date range first"><Search testID="demo-touch-search-disabled" text={customer} disabled /></Field>
    <Field label="Read-only"><Search testID="demo-touch-search-readonly" text={customer} readOnly /></Field>
    <Field label="Read-only, empty"><Search testID="demo-touch-search-readonly-empty" readOnly /></Field>
  </View>
}
```

## Accessibility

- Give TouchTrigger an accessibilityLabel with the field name and current value, and keep expanded in sync with the sheet.
- TouchSheet uses its title as the accessible name.
- Give TouchSearchField an accessibilityLabel that says what it searches; without one it reads “Search”. The placeholder is not a name.
- TouchPageSheet uses the label of left and right as their accessible names, including the system close and done buttons on iOS.

## Do / Don’t

**Do**

- Pass the search field to top so it stays visible while the list scrolls
- Update the open state in onClose
- Use TouchSheetFrame for detents, a custom header, or multi-step confirmation, and size the scrolling viewport for the active detent
- Use TouchPageSheet for a Cancel / title / Done form sheet; on iOS it becomes the system sheet with the system header
- To push a page inside the sheet (list → detail), give TouchPageSheet detents and pages, and drop the top page in onPop. On iOS it uses the system navigation stack with the system back button and swipe back; on Android the back button pops the page before it closes the sheet

**Don’t**

- Use a bottom sheet for desktop confirmation dialogs
- Reimplement a standard picker already provided by SelectMenu or ComboboxPopover

## API

### TouchSheet

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — | Whether the sheet is open, kept by the caller. |
| `onClose` * | `() => void` | — | Called when Close or the backdrop is pressed, on swipe down, or on the back key. Set `open` to false here. |
| `title` * | `string` | — | Sheet title, centered, also the accessible name of the sheet and grabber. For a value picker, use the field name. |
| `testID` | `string` | — | Test identifier, set on the sheet content. The scroll area is `${testID}-body`. |
| `left` | `TouchSheetAction` | — | Top left action: Cancel, or Back (`back`) after going into the next level. When omitted or when it is Back, there is a grabber at the top. |
| `right` | `TouchSheetAction` | — | Top right action (Clear). One marked `primary` moves to the bottom of the sheet as the confirm button. |
| `footer` | `TouchSheetAction` | — | Secondary action to the left of the bottom confirm button (Clear in multiple selection). Appears only when right is primary. |
| `top` | `JSX.Element` | — | A fixed row above the list that does not scroll (search field). |
| `contentHeight` * | `number` | — | Estimated list height for the first display. After layout the actual content height is used, and the whole sheet is at most 85% of the screen height. |
| `children` | `JSX.Element` | — | The scrollable part, usually `TouchGroup` with `TouchRow`. The rows inside supply their own left and right padding. |

\* required

### TouchSheetFrame

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — | Controls whether the sheet is visible. |
| `onOpenChange` * | `(open: boolean) => void` | — | Receives the new open state when the sheet opens or closes. |
| `title` * | `string` | — | Accessible name for the sheet and its grabber. |
| `detents` | `SheetDetent[]` | — | Heights at which the sheet can rest. |
| `detent` | `SheetDetent` | — | Currently selected height for a controlled sheet. |
| `onDetentChange` | `(detent: SheetDetent) => void` | — | Receives the new detent when the user drags or activates the grabber. |
| `grabber` | `boolean` | — | Show a handle for adjusting the sheet. |
| `children` | `JSX.Element` | — | Contents, including navigation, scrolling and safe-area padding. |

\* required

### TouchPageSheet

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — | Whether the sheet is open, kept by the caller. |
| `onOpenChange` * | `(open: boolean) => void` | — | Called with the new open state when the user swipes down, presses the backdrop or presses the back key. Cancel and Done in the top bar must close it in their own `onPress`. |
| `title` * | `string` | — | Top bar title of the root page, also the accessible name of the sheet. |
| `left` | `TouchNavigationAction` | — | Top left action of the root page. iOS draws the system close button (round glass button ✕), and its accessible name is label. |
| `right` | `TouchNavigationAction` | — | Top right action of the root page. primary is drawn as the system done button on iOS (✓ in the accent color); otherwise it is a text button. |
| `rootHeader` | `boolean` | — | No top bar on the root page (the root page draws its own title area, such as the identity block and segmented control of a customer profile). Pushed pages still have a top bar. |
| `pages` | `readonly TouchSheetPage[]` | — | Pushed pages stacked on the root page, from bottom to top. Use with detents (a sheet sized to its content does not push pages). onPop is called when the user goes back (top left Back, swipe right), and the caller removes the topmost page. |
| `onPop` | `() => void` | — | Called when the user goes back from a pushed page, once per page. Remove the topmost page from `pages` each time. Without it there is no way back: no back button at the top left, and neither swiping right nor the back key pops the page or closes the sheet. |
| `back` | `{ label: string; testID?: string }` | — | Accessible name and testID of the top left back button on pushed pages (iOS uses the system back button and the system’s name). When missing or blank it reads “Back”. |
| `detents` | `SheetDetent[]` | — | Detents to rest at. When omitted, the height follows the content. |
| `detent` | `SheetDetent` | — | The detent it currently rests at, kept by the caller. Not needed when the height follows the content. |
| `onDetentChange` | `(detent: SheetDetent) => void` | — | Called when the user drags to another detent. |
| `insetGroups` | `boolean` | — | The content is page-style rounded groups (iOS inset grouped, such as a customer profile): the library’s lists, search fields and inputs are drawn as on a page rather than flat on the sheet material. Defaults to false: in pickers and form sheets, lists and inputs lie flat on the sheet material (as in TouchSheet). |
| `surfaceClass` | `string` | — | Background color of the content area and top bar (both match). Defaults to bg-card. |
| `dismissible` | `boolean` | — | When false, swiping down, pressing the backdrop and the back key do not close the sheet (for example while submitting). Defaults to true. |
| `overlay` | `JSX.Element` | — | Layer that covers all pages (toasts, image viewer). |
| `testID` | `string` | — | Test identifier, set on the sheet content. |
| `children` | `JSX.Element` | — | Root page content. Without `detents`, the sheet follows its height. |

\* required

### TouchSearchField

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `string` | — | Search term, kept by the caller. |
| `onChange` * | `(value: string) => void` | — | Called when the search term changes (typing, clearing). |
| `testID` | `string` | — | Test identifier, set on the input. The clear button is `${testID}-clear`. |
| `placeholder` | `string` | — | Gray text shown when empty, saying what to search (“Search conversations”). Defaults to “Search”. |
| `accessibilityLabel` | `string` | — | Accessible name, saying what to search. Defaults to “Search”; the placeholder does not count as a name. |
| `inputRef` | `(node: InputRef) => void` | — | Receives the native input, used to focus it or dismiss the keyboard. |
| `autoFocus` | `boolean` | — | Focus and bring up the keyboard on appearing (a dedicated search page). Do not set it for a search box in a panel, so that opening the panel does not push up the keyboard. |
| `onFocus` | `() => void` | — | Called when the cursor enters (a conversation list hides its title). |
| `onBlur` | `() => void` | — | Called when the cursor leaves. |
| `surface` | `'secondary' \| 'card' \| 'glass'` | — | When the page background is plane, card can be used for more contrast. `glass` is a glass capsule floating over content (iOS 26 Liquid Glass; earlier systems fall back to a translucent fill with blur), used in a glass top bar. A search box in a picker panel follows the panel material. |
| `size` | `'sm' \| 'md'` | `'sm'` | Height: `sm` 36 for panels and lists; `md` 44 for the top bar of a full-page search (a dedicated search page, where the box is the focus of the screen). |
| `loading` | `boolean` | — | Searching (results come from the server): a spinner appears before the clear button and the screen reader reports busy. The search term can still be edited. |
| `disabled` | `boolean` | — | Search is not available yet: the whole box drops to 40%, cannot be entered and has no clear button. Give the reason next to it. |
| `readOnly` | `boolean` | — | Read only: no fill, placeholder or clear button. The search term is not dimmed and can be selected and copied. Without a search term it reads “Not filled”. |
| `invalid` | `boolean` | — | The search term is wrong (fewer than 2 characters, bad format): a red border, and the screen reader reports it as invalid. Say how to fix it next to it. |
| `class` | `string` | — | Layout only: width, outer margin, flex. |

\* required

### TouchTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `onPress` * | `() => void` | — | Called on tap. Open the sheet here. |
| `accessibilityLabel` | `string` | — | Accessible name, written as “field: current value”. Once given, the outer layer is the one button for screen readers and the trigger inside is no longer read separately. |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `expanded` | `boolean` | — | Whether the sheet is open; announced as “Expanded” or “Collapsed”. |
| `disabled` | `boolean` | — | Can’t be opened; announced as disabled. A `SelectTrigger` inside is dimmed with it; a custom-drawn trigger must dim itself. State the reason next to it. |
| `block` | `boolean` | — | Fill the line it is on (form fields). Without it the width follows the content, which needs a horizontal row; in a vertical stack it stretches to fill. |
| `testID` | `string` | — | Test identifier, on the outer layer. |
| `class` | `string` | — | Layout only: width, margin, flex, self. |
| `viewRef` | `(node: ViewRef) => void` | — | Receives the outer node, to return focus to it after the sheet closes. |
| `children` | `JSX.Element` | — | The trigger: `SelectTrigger`, a filter chip, or a row you draw yourself. |

\* required

## Related

- Dialog (dialog)
- Select (select)
- Combobox (combobox)
