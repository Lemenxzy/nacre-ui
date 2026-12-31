# Combobox

> Searchable selection: a search field appears with more than 10 options, options can be grouped, and individual ones disabled. Single selection in forms uses SelectMenu (nsh/base Select, which searches titles only; use ComboboxPopover to search by alias); Combobox’s multiple selection (handed over only when you click “Apply”) is used by the filter chip’s multi-select editor; see the FilterBar page.

Status: experimental, Components: Combobox, SelectMenu, ComboboxPopover, TouchComboboxSheet, TouchValueRow

## Import

```tsx
import { Combobox, SelectMenu, ComboboxPopover, TouchComboboxSheet, TouchValueRow } from 'nacre-ui'
```

## Usage

```tsx
import { signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre-ui'

const agents = () => {
  const tier1 = 'Tier 1'
  const tier2 = 'Tier 2'
  const tier3 = 'Tier 3'
  return [
    { value: 'a', label: 'Lin Jiayi', group: tier1 },
    { value: 'b', label: 'Chen Zhiyuan', group: tier1 },
    { value: 'c', label: 'Zhou Kexin', group: tier2 },
    { value: 'd', label: 'Michael Wong', group: tier2 },
    { value: 'e', label: 'Former agent', group: tier2, disabled: true },
    { value: 'f', label: 'Wang Yutong', group: tier3 },
    { value: 'g', label: 'Huang Zixuan', group: tier3 },
    { value: 'h', label: 'Christina Lau', group: tier3 },
    { value: 'i', label: 'Ouyang Xiaoqing (HK Institutional Client Services, High-net-worth priority line)', group: tier3 },
    { value: 'j', label: 'Liu Siyuan', group: tier3 },
    { value: 'k', label: 'Zheng Jiahao', group: tier3 },
  ]
}

export function ComboboxUsage() {
  const AGENTS = agents()
  const agent = signal('a')
  return (
    <SelectMenu
      testID="demo-combo"
      accessibilityLabel="Agent"
      options={AGENTS}
      value={agent()}
      onChange={(value) => agent.set(value)}
      searchable
      trigger={<SelectTrigger class="w-48" value={AGENTS.find((a) => a.value === agent())?.label} accessibilityLabel="Agent" />}
    />
  )
}

type Client = { id: string; name: string }
```

## Examples

### Grouped multiple selection on a phone

The value row sits in a group; the sheet has search and a leading dot for each label’s tone, and a read-only row is dimmed and not tappable. Tap “Apply” to commit; dismissing the sheet discards unconfirmed changes.

```tsx
import { View, signal } from 'nsh'
import { TouchValueRow, TouchComboboxSheet, TouchGroup } from 'nacre-ui'

const chatLabels = () => [
  { value: 'new', tone: 'info', label: 'New customer' },
  { value: 'follow', tone: 'warning', label: 'Follow up' },
  { value: 'done', tone: 'success', label: 'Complete' },
] as const

function ChatLabelIcon(props: { value: string }) {
  const tag = () => chatLabels().find((item) => item.value === props.value)
  return <If when={tag()}>{(t) => <View class="w-2 h-2 rounded-full" classList={{ 'bg-info': t().tone === 'info', 'bg-warning': t().tone === 'warning', 'bg-success': t().tone === 'success' }} />}</If>
}

export function ComboboxTouchLabels() {
  const open = signal(false)
  const selected = signal<string[]>([])
  const title = () => 'Chat labels'
  return <View>
    <TouchGroup>
      <TouchValueRow testID="demo-touch-tags" label={title()} value={chatLabels().filter((item) => selected().includes(item.value)).map((item) => item.label).join(', ')}
        placeholder="Select" onPress={() => open.set(true)} />
      <TouchValueRow disabled label="Archived labels" value="Read only" />
    </TouchGroup>
    <TouchComboboxSheet testID="demo-touch-options" open={open()} title={title()} options={chatLabels()} leading={(value) => <ChatLabelIcon value={value} />} searchable multiple
      value={selected()} onChange={(value) => selected.set(value)} onDone={() => open.set(false)} />
  </View>
}
```

### Multiple selection on a phone

Tap the value row to open the sheet. Apply commits the selection. Dismissing preserves the previous value.

```tsx
import { View, signal } from 'nsh'
import { TouchValueRow, TouchComboboxSheet } from 'nacre-ui'

const channels = () => [
  { value: 'app', label: 'Acme App', keywords: ['acme', 'app'] },
  { value: 'web', label: 'Web live chat', keywords: ['web', 'h5'] },
  { value: 'wechat', label: 'WeChat Official Account', keywords: ['wechat', 'weixin'] },
  { value: 'whatsapp', label: 'WhatsApp', keywords: ['wa'] },
  { value: 'email', label: 'Email', keywords: ['email', 'mail'] },
  { value: 'phone', label: 'Phone callback', keywords: ['phone', 'call'] },
  { value: 'line', label: 'LINE', keywords: ['line'] },
  { value: 'telegram', label: 'Telegram', keywords: ['tg'] },
  { value: 'pc', label: 'Desktop', keywords: ['pc', 'desktop'] },
  { value: 'pro', label: 'Pro', keywords: ['pro'] },
  { value: 'api', label: 'Open Platform', keywords: ['openapi', 'api'] },
]

export function ComboboxTouchForm() {
  const open = signal(false)
  const value = signal<string[]>([])
  const title = () => 'Channels'
  return <View>
    <TouchValueRow label={title()} value={channels().filter((c) => value().includes(c.value)).map((c) => c.label).join(', ')} onPress={() => open.set(true)} />
    <TouchComboboxSheet testID="demo-touch-channels" title={title()} open={open()} options={channels()} multiple value={value()}
      onChange={(v) => value.set(v)} onDone={() => open.set(false)} />
  </View>
}
```

### Loading and missing value on a phone

Until something is chosen the field name turns red and the text below the group says what to do. If the list has not arrived when the sheet opens, it shows a few skeleton rows and then swaps in the options.

```tsx
import { View, signal } from 'nsh'
import { TouchValueRow, TouchComboboxSheet, TouchGroup } from 'nacre-ui'

const agents = () => {
  const tier1 = 'Tier 1'
  const tier2 = 'Tier 2'
  const tier3 = 'Tier 3'
  return [
    { value: 'a', label: 'Lin Jiayi', group: tier1 },
    { value: 'b', label: 'Chen Zhiyuan', group: tier1 },
    { value: 'c', label: 'Zhou Kexin', group: tier2 },
    { value: 'd', label: 'Michael Wong', group: tier2 },
    { value: 'e', label: 'Former agent', group: tier2, disabled: true },
    { value: 'f', label: 'Wang Yutong', group: tier3 },
    { value: 'g', label: 'Huang Zixuan', group: tier3 },
    { value: 'h', label: 'Christina Lau', group: tier3 },
    { value: 'i', label: 'Ouyang Xiaoqing (HK Institutional Client Services, High-net-worth priority line)', group: tier3 },
    { value: 'j', label: 'Liu Siyuan', group: tier3 },
    { value: 'k', label: 'Zheng Jiahao', group: tier3 },
  ]
}

type Client = { id: string; name: string }

export function ComboboxTouchLoading() {
  const open = signal(false)
  const loading = signal(false)
  const agent = signal<string[]>([])
  const title = () => 'Transfer to'
  let timer: ReturnType<typeof setTimeout> | undefined
  // 每次打开都重新取名单：坐席在不在线随时会变
  const show = () => {
    open.set(true)
    loading.set(true)
    clearTimeout(timer)
    timer = setTimeout(() => loading.set(false), 1200)
  }
  return <View>
    <TouchGroup hint={agent().length ? undefined : 'Choose an agent to transfer the chat'}>
      <TouchValueRow testID="demo-touch-agent" invalid={!agent().length} label={title()} value={agents().find((a) => a.value === agent()[0])?.label}
        placeholder="Select" onPress={show} />
    </TouchGroup>
    <TouchComboboxSheet testID="demo-touch-agents" open={open()} title={title()} searchable options={loading() ? [] : agents()} loading={loading()}
      value={agent()} onChange={(value) => agent.set(value)} onDone={() => open.set(false)} />
  </View>
}
```

### Responsive selection trigger

Use one trigger for a desktop popover and a bottom sheet on a phone. The selected value is reflected in the trigger and its accessible name.

```tsx
import { signal } from 'nsh'
import { SelectTrigger, ComboboxPopover } from 'nacre-ui'

const channels = () => [
  { value: 'app', label: 'Acme App', keywords: ['acme', 'app'] },
  { value: 'web', label: 'Web live chat', keywords: ['web', 'h5'] },
  { value: 'wechat', label: 'WeChat Official Account', keywords: ['wechat', 'weixin'] },
  { value: 'whatsapp', label: 'WhatsApp', keywords: ['wa'] },
  { value: 'email', label: 'Email', keywords: ['email', 'mail'] },
  { value: 'phone', label: 'Phone callback', keywords: ['phone', 'call'] },
  { value: 'line', label: 'LINE', keywords: ['line'] },
  { value: 'telegram', label: 'Telegram', keywords: ['tg'] },
  { value: 'pc', label: 'Desktop', keywords: ['pc', 'desktop'] },
  { value: 'pro', label: 'Pro', keywords: ['pro'] },
  { value: 'api', label: 'Open Platform', keywords: ['openapi', 'api'] },
]

export function ComboboxTouchTrigger() {
  const value = signal<string[]>([])
  const title = () => 'Channel'
  return <ComboboxPopover testID="demo-responsive-channel" title={title()} options={channels()} value={value()} onChange={(v) => value.set(v)}
    trigger={<SelectTrigger class="w-60" accessibilityLabel={title()} placeholder={title()} value={channels().find((c) => c.value === value()[0])?.label} />} />
}
```

### Search by alias

keywords adds searchable text to an option (English name, pinyin, former name), matched together with label.

```tsx
import { signal } from 'nsh'
import { Combobox, SelectMenu, SelectTrigger, ComboboxPopover } from 'nacre-ui'

const channels = () => [
  { value: 'app', label: 'Acme App', keywords: ['acme', 'app'] },
  { value: 'web', label: 'Web live chat', keywords: ['web', 'h5'] },
  { value: 'wechat', label: 'WeChat Official Account', keywords: ['wechat', 'weixin'] },
  { value: 'whatsapp', label: 'WhatsApp', keywords: ['wa'] },
  { value: 'email', label: 'Email', keywords: ['email', 'mail'] },
  { value: 'phone', label: 'Phone callback', keywords: ['phone', 'call'] },
  { value: 'line', label: 'LINE', keywords: ['line'] },
  { value: 'telegram', label: 'Telegram', keywords: ['tg'] },
  { value: 'pc', label: 'Desktop', keywords: ['pc', 'desktop'] },
  { value: 'pro', label: 'Pro', keywords: ['pro'] },
  { value: 'api', label: 'Open Platform', keywords: ['openapi', 'api'] },
]

export function ComboboxKeywords() {
  const CHANNELS = channels()
  const channel = signal('app')
  const title = () => 'Channel'
  // 按别名搜（输入 weixin 找到微信公众号）是 Combobox 的能力；SelectMenu 用 base Select，只按标题过滤
  return (
    <ComboboxPopover
      testID="example-combobox-channel"
      title={title()}
      accessibilityLabel={title()}
      options={CHANNELS}
      value={[channel()]}
      onChange={(values) => {
        if (values[0]) channel.set(values[0])
      }}
      trigger={<SelectTrigger class="w-48" value={CHANNELS.find((c) => c.value === channel())?.label} accessibilityLabel={title()} />}
    />
  )
}
```

### No search field

Purely numeric lists such as page size or hour pass searchable={false} even with more than 10 items; once open, use the arrow keys directly.

Phone: Purely numeric lists such as page size or hour pass searchable={false} even with more than 10 items; pick directly in the sheet.

```tsx
import { signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre-ui'

const pageSize = (n: string) => `${n} / page`

const pageSizes = () => ['10', '20', '30', '40', '50', '60', '70', '80', '90', '100', '200'].map((n) => ({ value: n, label: pageSize(n) }))

export function ComboboxNoSearch() {
  const size = signal('20')
  return (
    <SelectMenu
      testID="example-combobox-page-size"
      accessibilityLabel="Items per page"
      options={pageSizes()}
      value={size()}
      onChange={(value) => size.set(value)}
      searchable={false}
      trigger={<SelectTrigger class="w-32" value={pageSize(size())} accessibilityLabel="Items per page" />}
    />
  )
}
```

### Disabled

SelectMenu and ComboboxPopover with disabled no longer open; the trigger also takes disabled to draw the disabled style, and the text below the field says why it can’t be changed.

```tsx
import { View } from 'nsh'
import { Field, SelectMenu, SelectTrigger, ComboboxPopover, TOUCH } from 'nacre-ui'

const agents = () => {
  const tier1 = 'Tier 1'
  const tier2 = 'Tier 2'
  const tier3 = 'Tier 3'
  return [
    { value: 'a', label: 'Lin Jiayi', group: tier1 },
    { value: 'b', label: 'Chen Zhiyuan', group: tier1 },
    { value: 'c', label: 'Zhou Kexin', group: tier2 },
    { value: 'd', label: 'Michael Wong', group: tier2 },
    { value: 'e', label: 'Former agent', group: tier2, disabled: true },
    { value: 'f', label: 'Wang Yutong', group: tier3 },
    { value: 'g', label: 'Huang Zixuan', group: tier3 },
    { value: 'h', label: 'Christina Lau', group: tier3 },
    { value: 'i', label: 'Ouyang Xiaoqing (HK Institutional Client Services, High-net-worth priority line)', group: tier3 },
    { value: 'j', label: 'Liu Siyuan', group: tier3 },
    { value: 'k', label: 'Zheng Jiahao', group: tier3 },
  ]
}

const channels = () => [
  { value: 'app', label: 'Acme App', keywords: ['acme', 'app'] },
  { value: 'web', label: 'Web live chat', keywords: ['web', 'h5'] },
  { value: 'wechat', label: 'WeChat Official Account', keywords: ['wechat', 'weixin'] },
  { value: 'whatsapp', label: 'WhatsApp', keywords: ['wa'] },
  { value: 'email', label: 'Email', keywords: ['email', 'mail'] },
  { value: 'phone', label: 'Phone callback', keywords: ['phone', 'call'] },
  { value: 'line', label: 'LINE', keywords: ['line'] },
  { value: 'telegram', label: 'Telegram', keywords: ['tg'] },
  { value: 'pc', label: 'Desktop', keywords: ['pc', 'desktop'] },
  { value: 'pro', label: 'Pro', keywords: ['pro'] },
  { value: 'api', label: 'Open Platform', keywords: ['openapi', 'api'] },
]

export function ComboboxDisabled() {
  const agent = 'Assigned agent'
  const channel = 'Channel'
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-48'} label={agent} description="This chat has ended, so the agent can’t be changed">
        <SelectMenu
          block
          testID="example-combobox-disabled"
          accessibilityLabel={agent}
          options={agents()}
          value="b"
          onChange={() => {}}
          disabled
          trigger={<SelectTrigger block value="Chen Zhiyuan" disabled accessibilityLabel={agent} />}
        />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-48'} label={channel} description="Set when the chat arrived and can’t be changed">
        <ComboboxPopover
          block
          testID="example-combobox-popover-disabled"
          title={channel}
          accessibilityLabel={channel}
          options={channels()}
          value={['wechat']}
          onChange={() => {}}
          disabled
          trigger={<SelectTrigger block value="WeChat Official Account" disabled accessibilityLabel={channel} />}
        />
      </Field>
    </View>
  )
}

type Client = { id: string; name: string }
```

### Loading

Pass loading while the options are on their way: a few gray bars appear instead of “No options”, and the options then take their place. Use the button to switch.

```tsx
import { View, signal } from 'nsh'
import { Button, SelectTrigger, ComboboxPopover } from 'nacre-ui'

const agents = () => {
  const tier1 = 'Tier 1'
  const tier2 = 'Tier 2'
  const tier3 = 'Tier 3'
  return [
    { value: 'a', label: 'Lin Jiayi', group: tier1 },
    { value: 'b', label: 'Chen Zhiyuan', group: tier1 },
    { value: 'c', label: 'Zhou Kexin', group: tier2 },
    { value: 'd', label: 'Michael Wong', group: tier2 },
    { value: 'e', label: 'Former agent', group: tier2, disabled: true },
    { value: 'f', label: 'Wang Yutong', group: tier3 },
    { value: 'g', label: 'Huang Zixuan', group: tier3 },
    { value: 'h', label: 'Christina Lau', group: tier3 },
    { value: 'i', label: 'Ouyang Xiaoqing (HK Institutional Client Services, High-net-worth priority line)', group: tier3 },
    { value: 'j', label: 'Liu Siyuan', group: tier3 },
    { value: 'k', label: 'Zheng Jiahao', group: tier3 },
  ]
}

export function ComboboxLoading() {
  const title = () => 'Transfer to'
  const value = signal<string[]>([])
  const loaded = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <ComboboxPopover
        testID="example-combobox-loading"
        title={title()}
        accessibilityLabel={title()}
        options={loaded() ? agents() : []}
        loading={!loaded()}
        value={value()}
        onChange={(values) => value.set(values)}
        trigger={<SelectTrigger class="w-48" placeholder="Choose an agent" value={agents().find((a) => a.value === value()[0])?.label} accessibilityLabel={title()} />}
      />
      <Button testID="example-combobox-loaded" variant="ghost" onPress={() => loaded.set(!loaded())}>
        {loaded() ? 'Load again' : 'Finish loading'}
      </Button>
    </View>
  )
}

type Client = { id: string; name: string }
```

### Server search

onSearch turns off local filtering: every keystroke calls back, the caller debounces, requests and swaps the results into options; loading is true from the moment the user types: a spinner shows at the end of the search row, and the options of the previous search are dimmed and cannot be chosen, so Enter never picks the wrong person. status is a hint row at the top of the list (searching, nothing found); a hint with an action is selectable and ⏎ runs it (retry) without closing. renderOption draws a custom row (highlight matches with Highlight) while the combobox still gives the current-row fill and the trailing check. With no query it lists a “Recent” group. Try typing “Chen” or “500”.

```tsx
import { View, signal } from 'nsh'
import { Combobox, Highlight, MENU_CURRENT_TEXT, Popover, SelectTrigger, TEXT_SIZE } from 'nacre-ui'

type Client = { id: string; name: string }

const directory = (): Client[] => [
  { id: '10000001', name: 'Chen Siyuan' },
  { id: '10000002', name: 'Chen Jiayi' },
  { id: '10000003', name: 'Michael Wong' },
]

export function ComboboxAsync() {
  const clients = directory()
  const picked = signal('')
  const open = signal(false)
  const query = signal('')
  const loading = signal(false)
  const failed = signal(false)
  const results = signal<Client[]>([])
  const recent = signal<Client[]>([clients[2]])
  let timer: ReturnType<typeof setTimeout> | undefined
  const run = () => {
    if (timer) clearTimeout(timer)
    const q = query().trim()
    failed.set(false)
    loading.set(q !== '')
    if (!q) return
    timer = setTimeout(() => {
      loading.set(false)
      if (q === '500') return failed.set(true)
      results.set(clients.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.id.includes(q)))
    }, 300)
  }
  const browsing = () => query().trim() === ''
  const shown = () => (browsing() ? recent() : loading() || failed() ? [] : results())
  const status = () =>
    failed()
      ? { text: 'Search failed. Press ⏎ to retry', action: run, testID: 'demo-combo-async-retry' }
      : loading()
        ? { text: 'Searching…' }
        : shown().length === 0
          ? { text: 'No customers found' }
          : undefined
  const name = () => clients.find((c) => c.id === picked())?.name
  return (
    <Popover
      surface="menu"
      flush
      open={open()}
      onOpenChange={(next) => open.set(next)}
      trigger={({ open, ref }) => (
        <SelectTrigger
          class="w-48"
          testID="demo-combo-async-trigger"
          accessibilityLabel="Customer"
          placeholder="Search customers"
          value={name()}
          expanded={open()}
          viewRef={ref}
        />
      )}
    >
      <Combobox
        testID="demo-combo-async"
        accessibilityLabel="Customer"
        searchPlaceholder="Name or client ID"
        minWidth={280}
        options={shown().map((c) => ({ value: c.id, label: c.name, group: browsing() ? 'Recent' : undefined }))}
        value={picked() ? [picked()] : []}
        onSearch={(q) => {
          query.set(q)
          run()
        }}
        loading={loading()}
        status={status()}
        renderOption={(option) => (
          <View class="flex-1 min-w-0 flex-row items-center gap-2">
            <Highlight class={`shrink ${TEXT_SIZE.body} text-popover-foreground ${MENU_CURRENT_TEXT}`} text={option.label} keyword={query()} />
            <Highlight class={`shrink-0 ${TEXT_SIZE.small} tabular-nums text-muted-foreground ${MENU_CURRENT_TEXT}`} text={option.value} keyword={query()} />
          </View>
        )}
        onChange={(values) => {
          const client = clients.find((c) => c.id === values[0])
          if (!client) return false
          picked.set(client.id)
          recent.set([client, ...recent().filter((c) => c.id !== client.id)].slice(0, 8))
        }}
        onDone={() => open.set(false)}
      />
    </Popover>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| 输入 | Filter the options and highlight the first one |
| ↑ ↓ | Move between options (skipping disabled ones), starting from the selected one; with none selected, the first ↓ goes to the first option and the first ↑ to the last |
| Return | Select the highlighted option; single selection then closes |
| Return（提示行） | In async mode, on a hint row with an action: run it (retry) and stay open |
| Esc | Clear the query first if there is one, then close |
| Tab / ⇧Tab | In single selection, close and move focus away |

## Accessibility

- The list’s screen reader name is accessibilityLabel (the field name); a ComboboxPopover trigger’s is “field name: current value”.
- With single selection the chosen option gets a checkmark at the end of the row; with multiple selection every row has a checkbox on the left. Neither relies on a fill; the popover is as wide as its longest option, so option text reads in full.
- In async mode the list is announced busy while searching; the hint row is an item in the list, so “Searching” and “Nothing found” are read out.

## Do / Don’t

**Do**

- Show a search field above 10 options
- Write option names in full: the popover widens to the longest one, up to 8 from each side of the window
- Group adjacent options of the same kind under a subheading with group
- For server search use onSearch + status, and give a retryable hint row on failure

**Don’t**

- Show a search field for only a few options
- Use it to trigger actions (use DropdownMenu)
- Keep the previous round’s results selectable by Return while searching (clear or disable stale rows)

## API

### Combobox

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` * | `string` | — | Test identifier for the list. Clear and Apply in multiple selection append `-clear` and `-apply` to it. |
| `options` * | `readonly ComboboxOption[]` | — | Options in display order. |
| `value` * | `readonly string[]` | — | Values of the selected options, an array even for single selection. |
| `multiple` | `boolean` | — | Multiple selection: pressing an item checks it and the popover stays open. |
| `live` | `boolean` | — | Multiple selection takes effect at once (filter conditions): each check is submitted, there is no bottom Clear / Apply, and the popover stays open. When onChange returns false, that check does not count (for example over the limit). By default multiple selection goes into a draft and is submitted on Apply (multiple selection in a form, submitted together after editing). |
| `onChange` * | `(values: string[]) => boolean \| void` | — | Single selection submits on pressing an item. Multiple selection submits on Apply (with live, on each check). Return false to stay in the popover (for example over the limit). |
| `onDone` * | `(reason: 'select' \| 'cancel' \| 'tab') => void` | — | Keep the normal focus order when leaving with Tab. On confirm or cancel you can return focus to the entry point. |
| `searchPlaceholder` | `string` | — | Placeholder of the search field. Defaults to “Search by keyword”. |
| `accessibilityLabel` | `string` | — | Field name, which the screen reader says for the list and search field. |
| `anchorWidth` | `number` | — | Width of the trigger. Without minWidth, the larger of this and the width the content needs is used: options stay fully readable, up to a width that leaves 8 on each side of the window (at least 220 for remote search, loading or no options). |
| `minWidth` | `number` | — | Width set by the caller. When given, content no longer widens it; only anchorWidth can, as the larger of the two wins (then capped at 320). |
| `matchAnchor` | `boolean` | — | Same width as the trigger, widening only when some option can’t be read in full. When minWidth is also given, it is the lower bound. |
| `searchable` | `boolean` | — | Controls whether the search row is visible. By default it shows when there are more than ten options (pass false for purely numeric lists such as hours or page sizes). |
| `leading` | `(value: string) => JSX.Element` | — | To the left of the label in a row (presence dot, avatar). The caller sets the width. |
| `leadingWidth` | `(value: string) => number` | `24` | Width taken by leading on each row (including the gap of 8 to the text; 0 when the row draws no leading): used to tell whether option text will be truncated (the full-text tooltip appears only when truncated) and to estimate the content width. Give it when rows differ (categories indented by level); without it, every row with leading counts as 24 (16 icon + 8). |
| `suffix` | `(value: string) => JSX.Element` | — | Extra element right after the label text (not a status dot: for that use the option’s tone, drawn before the text). The caller sets the width. |
| `trailing` | `(value: string) => JSX.Element` | — | To the right of the label in a row, left of the end-of-row check in single selection (conversation load, full). The caller provides a fixed-width lane. Add `MENU_CURRENT_TEXT` to its text so the current row uses the same body text color. |
| `onSearch` | `(query: string) => void` | — | Async search (answered by the server): when given, the search row always shows and nothing is filtered locally; called on every input (the caller debounces), and the results replace `options`. |
| `loading` | `boolean` | — | Options are still on the way: a spinner at the end of the search row, the screen reader announces busy, and “No options” is not written. With no items and no status, a few gray placeholder rows are drawn first. |
| `status` | `ComboboxStatus` | — | A notice line at the top of the list. With an `action`, ↑↓ can move onto it and ⏎ runs it (retry). |
| `renderOption` | `(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element` | — | Custom row content, replacing leading / label / trailing. The combobox still provides the row height (at least 32), padding, the faint fill of the current row and the selection mark. Add `MENU_CURRENT_TEXT` to the text in the row. |
| `rowHeight` | `(option: ComboboxOption) => number` | `32` | Estimated height of custom rows (pt), used in async mode to work out whether the list will scroll. |
| `focusRef` | `(focus: () => void) => void` | — | Receives a function that puts keyboard focus back on the list (on the search row when there is one): ComboboxPopover hands focus to the trigger first on keyboard selection, and uses this to take it back when onChange rejects (returns false). |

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

### ComboboxPopover

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` * | `string` | — | Test identifier for the list. Clear and Apply in multiple selection append `-clear` and `-apply` to it. |
| `options` * | `readonly ComboboxOption[]` | — | Options in display order. |
| `value` * | `readonly string[]` | — | Values of the selected options, an array even for single selection. |
| `multiple` | `boolean` | — | Multiple selection: pressing an item checks it and the popover stays open. |
| `live` | `boolean` | — | Multiple selection takes effect at once (filter conditions): each check is submitted, there is no bottom Clear / Apply, and the popover stays open. When onChange returns false, that check does not count (for example over the limit). By default multiple selection goes into a draft and is submitted on Apply (multiple selection in a form, submitted together after editing). |
| `onChange` * | `(values: string[]) => boolean \| void` | — | Single selection submits on pressing an item. Multiple selection submits on Apply (with live, on each check). Return false to stay in the popover (for example over the limit). |
| `searchPlaceholder` | `string` | — | Placeholder of the search field. Defaults to “Search by keyword”. |
| `accessibilityLabel` | `string` | — | Field name, which the screen reader says for the list and search field. |
| `searchable` | `boolean` | — | Controls whether the search row is visible. By default it shows when there are more than ten options (pass false for purely numeric lists such as hours or page sizes). |
| `leading` | `(value: string) => JSX.Element` | — | To the left of the label in a row (presence dot, avatar). The caller sets the width. |
| `leadingWidth` | `(value: string) => number` | `24` | Width taken by leading on each row (including the gap of 8 to the text; 0 when the row draws no leading): used to tell whether option text will be truncated (the full-text tooltip appears only when truncated) and to estimate the content width. Give it when rows differ (categories indented by level); without it, every row with leading counts as 24 (16 icon + 8). |
| `suffix` | `(value: string) => JSX.Element` | — | Extra element right after the label text (not a status dot: for that use the option’s tone, drawn before the text). The caller sets the width. |
| `trailing` | `(value: string) => JSX.Element` | — | To the right of the label in a row, left of the end-of-row check in single selection (conversation load, full). The caller provides a fixed-width lane. Add `MENU_CURRENT_TEXT` to its text so the current row uses the same body text color. |
| `onSearch` | `(query: string) => void` | — | Async search (answered by the server): when given, the search row always shows and nothing is filtered locally; called on every input (the caller debounces), and the results replace `options`. |
| `loading` | `boolean` | — | Options are still on the way: a spinner at the end of the search row, the screen reader announces busy, and “No options” is not written. With no items and no status, a few gray placeholder rows are drawn first. |
| `status` | `ComboboxStatus` | — | A notice line at the top of the list. With an `action`, ↑↓ can move onto it and ⏎ runs it (retry). |
| `renderOption` | `(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element` | — | Custom row content, replacing leading / label / trailing. The combobox still provides the row height (at least 32), padding, the faint fill of the current row and the selection mark. Add `MENU_CURRENT_TEXT` to the text in the row. |
| `rowHeight` | `(option: ComboboxOption) => number` | `32` | Estimated height of custom rows (pt), used in async mode to work out whether the list will scroll. |
| `focusRef` | `(focus: () => void) => void` | — | Receives a function that puts keyboard focus back on the list (on the search row when there is one): ComboboxPopover hands focus to the trigger first on keyboard selection, and uses this to take it back when onChange rejects (returns false). |
| `trigger` * | `JSX.Element \| ((open: () => boolean) => JSX.Element)` | — | Trigger (chip, button, SelectTrigger); pressing it opens and closes. If it must change with the open state (`expanded` of SelectTrigger), pass a function that receives the open state. |
| `title` * | `string` | — | Sheet title on touch: the field name. |
| `disabled` | `boolean` | — | Does not open when disabled (the trigger handles its own disabled style). |
| `block` | `boolean` | — | The trigger is a whole row (list row, setting): on touch it fills its row instead of shrinking to content. The desktop Popover host already stretches. |
| `defaultOpen` | `boolean` | — | Open as soon as it mounts (the only required choice in a panel, such as a transfer target). Desktop measures the trigger before opening, so the first frame is already at the final position and width. |

\* required

### TouchComboboxSheet

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` * | `string` | — | Test identifier for the list. Clear and Apply in multiple selection append `-clear` and `-apply` to it. |
| `options` * | `readonly ComboboxOption[]` | — | Options in display order. |
| `value` * | `readonly string[]` | — | Values of the selected options, an array even for single selection. |
| `multiple` | `boolean` | — | Multiple selection: pressing an item checks it and the popover stays open. |
| `live` | `boolean` | — | Multiple selection takes effect at once (filter conditions): each check is submitted, there is no bottom Clear / Apply, and the popover stays open. When onChange returns false, that check does not count (for example over the limit). By default multiple selection goes into a draft and is submitted on Apply (multiple selection in a form, submitted together after editing). |
| `onChange` * | `(values: string[]) => boolean \| void` | — | Single selection submits on pressing an item. Multiple selection submits on Apply (with live, on each check). Return false to stay in the popover (for example over the limit). |
| `onDone` * | `(reason: 'select' \| 'cancel' \| 'tab') => void` | — | Keep the normal focus order when leaving with Tab. On confirm or cancel you can return focus to the entry point. |
| `searchPlaceholder` | `string` | — | Placeholder of the search field. Defaults to “Search by keyword”. |
| `accessibilityLabel` | `string` | — | Field name, which the screen reader says for the list and search field. |
| `anchorWidth` | `number` | — | Width of the trigger. Without minWidth, the larger of this and the width the content needs is used: options stay fully readable, up to a width that leaves 8 on each side of the window (at least 220 for remote search, loading or no options). |
| `minWidth` | `number` | — | Width set by the caller. When given, content no longer widens it; only anchorWidth can, as the larger of the two wins (then capped at 320). |
| `matchAnchor` | `boolean` | — | Same width as the trigger, widening only when some option can’t be read in full. When minWidth is also given, it is the lower bound. |
| `searchable` | `boolean` | — | Controls whether the search row is visible. By default it shows when there are more than ten options (pass false for purely numeric lists such as hours or page sizes). |
| `leading` | `(value: string) => JSX.Element` | — | To the left of the label in a row (presence dot, avatar). The caller sets the width. |
| `leadingWidth` | `(value: string) => number` | `24` | Width taken by leading on each row (including the gap of 8 to the text; 0 when the row draws no leading): used to tell whether option text will be truncated (the full-text tooltip appears only when truncated) and to estimate the content width. Give it when rows differ (categories indented by level); without it, every row with leading counts as 24 (16 icon + 8). |
| `suffix` | `(value: string) => JSX.Element` | — | Extra element right after the label text (not a status dot: for that use the option’s tone, drawn before the text). The caller sets the width. |
| `trailing` | `(value: string) => JSX.Element` | — | To the right of the label in a row, left of the end-of-row check in single selection (conversation load, full). The caller provides a fixed-width lane. Add `MENU_CURRENT_TEXT` to its text so the current row uses the same body text color. |
| `onSearch` | `(query: string) => void` | — | Async search (answered by the server): when given, the search row always shows and nothing is filtered locally; called on every input (the caller debounces), and the results replace `options`. |
| `loading` | `boolean` | — | Options are still on the way: a spinner at the end of the search row, the screen reader announces busy, and “No options” is not written. With no items and no status, a few gray placeholder rows are drawn first. |
| `status` | `ComboboxStatus` | — | A notice line at the top of the list. With an `action`, ↑↓ can move onto it and ⏎ runs it (retry). |
| `renderOption` | `(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element` | — | Custom row content, replacing leading / label / trailing. The combobox still provides the row height (at least 32), padding, the faint fill of the current row and the selection mark. Add `MENU_CURRENT_TEXT` to the text in the row. |
| `rowHeight` | `(option: ComboboxOption) => number` | `32` | Estimated height of custom rows (pt), used in async mode to work out whether the list will scroll. |
| `focusRef` | `(focus: () => void) => void` | — | Receives a function that puts keyboard focus back on the list (on the search row when there is one): ComboboxPopover hands focus to the trigger first on keyboard selection, and uses this to take it back when onChange rejects (returns false). |
| `open` * | `boolean` | — | Whether the sheet is open, kept by the caller. Set it to false in `onDone`. |
| `title` * | `string` | — | Sheet title: the field name. |
| `spokenLabel` | `(value: string) => string \| undefined` | — | What the screen reader says for an option, when it needs to say a little more than the visible text. Without it, the option text is read. |

\* required

### TouchValueRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` | `string` | — | Test identifier, placed on the whole row. |
| `label` * | `string` | — | Field name, at the start of the row. The screen reader reads “field name: current value”. |
| `value` | `string` | — | Current value. When empty the placeholder is shown (gray). |
| `placeholder` | `string` | — | Gray text at the end of the row when there is no value (“Select”). |
| `labelAccessory` | `JSX.Element` | — | Small mark after the label (AI filled). |
| `invalid` | `boolean` | — | Missing or wrong: the field name turns red and it is announced as invalid. Say what to change below the group (`hint` of `TouchGroup`). |
| `disabled` | `boolean` | — | Can’t be changed for now: the content is dimmed and it can’t be opened. State the reason next to it. |
| `onPress` | `() => void` | — | Called when the row is tapped. Open the picker sheet here. Without it the row is read-only, with no chevron. |

\* required

## Related

- Select (select)
- Cascader (cascader)
- FilterBar / FilterChip (filter)
