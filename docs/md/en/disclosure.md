# Disclosure

> Put the content inside Disclosure as children. It handles expansion, indentation and spacing below the heading. Use DisclosureContent when the body sits separately below it. Use DisclosureRow for a whole record that opens on press.

Status: stable, Components: Disclosure, DisclosureContent, DisclosureRow

## Import

```tsx
import { Disclosure, DisclosureContent, DisclosureRow } from 'nacre-ui'
```

## Usage

Store the expanded state and toggle it in onPress. The content mounts on first expansion and stays mounted when closed. Rows below move with it. Press again midway to reverse from the current height.

```tsx
import { signal } from 'nsh'
import { Disclosure, TEXT_SIZE, SeparatedText } from 'nacre-ui'

export function DisclosureUsage() {
  const open = signal(true)
  return (
    <Disclosure class="w-80 max-w-full" title="QA results" expanded={open()} onPress={() => open.update((v) => !v)}>
      <SeparatedText parts={['Service attitude 5', 'Issue resolved', 'No prohibited language']} class={`${TEXT_SIZE.small} text-muted-foreground`} />
    </Disclosure>
  )
}
```

## Examples

### Multiple groups

Each group opens and closes on its own; expand the most-used group by default, and give the count with count (not in the heading: a narrow heading truncates first, the count stays whole and is read out too); a disabled group can’t be clicked.

```tsx
import { Text, View, signal } from 'nsh'
import { Disclosure, TEXT_SIZE } from 'nacre-ui'

export function DisclosureGroups() {
  const result = signal(true)
  const hits = signal(false)
  return (
    <View class="w-80 max-w-full gap-1">
      <Disclosure title="Overall result" expanded={result()} onPress={() => result.update((v) => !v)}>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Chat satisfaction 4.8, first response in 12 s</Text>
      </Disclosure>
      <Disclosure title="Live matches" count={3} expanded={hits()} onPress={() => hits.update((v) => !v)}>
        <View class="gap-1">
          {['Account opening', 'Withdrawal', 'Complaint'].map((word) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Matched keyword: ${word}`}</Text>)}
        </View>
      </Disclosure>
      <Disclosure title="Disabled group" expanded={false} disabled onPress={() => {}} />
    </View>
  )
}
```

### Secondary lines

variant="subtle" + chevron="end": a leading icon, a regular-weight muted heading and a chevron at the row end, placed beside body text (reasoning, tools, references). Put a tool’s status icon in trailing, left of the chevron. Give the blocks in one place the same look.

```tsx
import { Text, View, signal } from 'nsh'
import { Disclosure, Icon, TEXT_SIZE, SeparatedText } from 'nacre-ui'

export function DisclosureSubtle() {
  const reasoning = signal(false)
  const tool = signal(false)
  const sources = signal(false)
  return (
    <View class="w-80 max-w-full gap-1">
      <Disclosure
        testID="subtle-reasoning"
        variant="subtle"
        chevron="end"
        leading={<Icon name="sparkles" size={14} color="muted-foreground" />}
        title="Thought for 4 s"
        expanded={reasoning()}
        onPress={() => reasoning.update((v) => !v)}
      >
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Check the account opening progress first, then whether the documents are complete.</Text>
      </Disclosure>
      <Disclosure
        testID="subtle-tool"
        variant="subtle"
        chevron="end"
        leading={<Icon name="wrench" size={14} color="muted-foreground" />}
        title="query_account_status"
        trailing={<Icon name="check" size={14} color="muted-foreground" />}
        expanded={tool()}
        onPress={() => tool.update((v) => !v)}
      >
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Account approved</Text>
      </Disclosure>
      <Disclosure
        testID="subtle-sources"
        variant="subtle"
        chevron="end"
        leading={<Icon name="file" size={14} color="muted-foreground" />}
        title="Used 3 sources"
        expanded={sources()}
        onPress={() => sources.update((v) => !v)}
      >
        <SeparatedText parts={['Application', 'Review history', 'Customer profile']} class={`${TEXT_SIZE.small} text-muted-foreground`} />
      </Disclosure>
    </View>
  )
}
```

### Content below the heading

Use variant="section" and chevron="end" for a section heading with a count and trailing details. Pass the same value to DisclosureContent.open and Disclosure.expanded. Match variant and chevron, and pass the icon width from iconSize(14) as leading. When closed, the body stays in the layout at zero height. Give it pt-* for spacing. A gap-* on the parent would leave extra space.

```tsx
import { Text, View, signal } from 'nsh'
import { Disclosure, DisclosureContent, Icon, TEXT_SIZE, iconSize, SeparatedText } from 'nacre-ui'

export function DisclosureSection() {
  const open = signal(true)
  return (
    <View class="w-80 max-w-full">
      <Disclosure
        testID="section-remark"
        variant="section"
        chevron="end"
        leading={<Icon name="sparkles" size={14} color="muted-foreground" />}
        title="Service notes"
        count={3}
        trailing={<SeparatedText parts={['Lin Jiayi', '11-24 14:05']} class={`shrink min-w-0 truncate ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`} />}
        expanded={open()}
        onPress={() => open.update((v) => !v)}
      />
      <DisclosureContent open={open()} variant="section" chevron="end" leading={iconSize(14)} class="pt-1">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>The customer has submitted proof of address; call back after review.</Text>
      </DisclosureContent>
    </View>
  )
}
```

### Group heading with an action

variant="group" + size="sm": a list’s group heading (size sets the fixed height and horizontal padding, so you don’t write heights yourself), with the count in count (shown as a separator dot followed by N, and included in the screen reader name); an action such as Clear goes in actions, outside the toggle button, so pressing it doesn’t expand or collapse.

```tsx
import { View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Disclosure } from 'nacre-ui'

export function DisclosureActions() {
  const active = signal(true)
  const ended = signal(true)
  const endedCount = signal(12)
  // 「清空」按完自己收走，键盘焦点交给这一组的标题
  let header: ViewRef | undefined
  return (
    <View class="w-80 max-w-full">
      <Disclosure
        testID="group-active"
        variant="group"
        size="sm"
        title="Active"
        count={5}
        expanded={active()}
        onPress={() => active.update((v) => !v)}
      />
      <Disclosure
        testID="group-ended"
        viewRef={(node) => { header = node }}
        variant="group"
        size="sm"
        title="Ended"
        count={endedCount()}
        actions={
          <If when={endedCount() > 0}>
            <Button testID="group-ended-clear" variant="subtle" size="sm" returnFocus={() => header} onPress={() => endedCount.set(0)}>
              Clear
            </Button>
          </If>
        }
        expanded={ended()}
        onPress={() => ended.update((v) => !v)}
      />
    </View>
  )
}
```

### Sizes

size sets the desktop heading row’s height and horizontal padding: the height is the control height token of the same size (by default xs 24 / sm 28 / md 32 / lg 36), with 12 padding for lg and 8 for the rest, following the theme density; use one size for the group headings in a list. It has no effect on phones.

Phone: Phones don’t size the row with size: the heading is as tall as its text, and hitSlop extends the tap area to 44.

```tsx
import { View, signal } from 'nsh'
import { Disclosure } from 'nacre-ui'

export function DisclosureSizes() {
  const open = signal<string | null>('md')
  return (
    <View class="w-80 max-w-full">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <Disclosure
          testID={`size-${size}`}
          variant="group"
          size={size}
          title={'Group' + ' ' + size}
          count={size.length}
          expanded={open() === size}
          onPress={() => open.set(open() === size ? null : size)}
        />
      ))}
    </View>
  )
}
```

### Record rows

DisclosureRow sits in a card as the head of a call record: the caller lays out the time, tag, status and summary, and ends the row with a Chevron. Use Collapse for the details and open one record at a time. When the row touches the card’s edge, give it the card radius minus the border (rounded-[13px] in a 14 card) so the corners stay concentric. Pass loading while the details are on their way.

```tsx
import { Text, View, signal } from 'nsh'
import { Chevron, Collapse, DisclosureRow, Tag, TEXT_SIZE, SeparatedText, joinText } from 'nacre-ui'

const calls = () => [
  { id: 'c1', time: 'Today 14:05', direction: 'Inbound', status: 'Connected', summary: ['3 min 12 s', 'Lin Jiayi', 'Account opening / Additional documents'] },
  { id: 'c2', time: 'Yesterday 09:40', direction: 'Outbound', status: 'Not connected', summary: ['Follow-up', 'Chen Zhiyuan', 'Withdrawal not received'] },
]

export function DisclosureRows() {
  const open = signal<string | null>(null)
  return (
    <View class="w-80 max-w-full gap-1.5">
      {calls().map((call) => (
        <View class="rounded-xl bg-card border border-border">
          <DisclosureRow
            testID={`call-row-${call.id}`}
            class="rounded-[13px]"
            accessibilityLabel={joinText([call.time, call.direction, call.status])}
            expanded={open() === call.id}
            onPress={() => open.set(open() === call.id ? null : call.id)}
          >
            <View class="flex-row items-center gap-1.5">
              <Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{call.time}</Text>
              <Tag label={call.direction} />
              <View class="flex-1" />
              <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.caption} text-muted-foreground`}>{call.status}</Text>
              <Chevron expanded={open() === call.id} />
            </View>
            <SeparatedText class={`truncate ${TEXT_SIZE.caption} text-muted-foreground`} parts={call.summary} />
          </DisclosureRow>
          <Collapse open={open() === call.id}>
            <View class="px-2.5 pt-1 pb-2">
              <Text class={`${TEXT_SIZE.small} text-text-secondary`}>Notes: The customer has submitted proof of address; call back after review.</Text>
            </View>
          </Collapse>
        </View>
      ))}
    </View>
  )
}
```

### Long heading

The heading truncates to one line, with the full text on hover; even in a narrow column it doesn’t wrap or grow taller.

Phone: The title truncates to one line and shows in full once expanded; it never wraps or grows taller on narrow screens.

```tsx
import { Text, signal } from 'nsh'
import { Disclosure, TEXT_SIZE, joinText } from 'nacre-ui'

export function DisclosureLongTitle() {
  const open = signal(false)
  return (
    <Disclosure class="w-50 max-w-full" title={joinText(['HK stock account opening', 'Unresolved', 'Last 30 days', 'Tier 2 support'])} expanded={open()} onPress={() => open.update((v) => !v)}>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>12 chats</Text>
    </Disclosure>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus the heading or record row; with actions, the next Tab stops on the action |
| Space / Return | Toggle expanded and collapsed |

## Accessibility

- The role is button, and the state reads as expanded / collapsed. Screen readers and Tab skip controls inside a closed section.
- Disclosure’s screen reader name defaults to its heading; without accessibilityLabel, DisclosureRow reads the text in the row, so give a short screen reader name when the row holds a lot.
- Disabled items are not in the Tab order, and are 40% transparent.
- leading, suffix and trailing sit inside the toggle button, and screen readers read only its name (count is added to the name automatically; a count written in suffix or trailing is not); put a state that must be read (a failed tool) into accessibilityLabel.
- actions sit outside the button, each its own Tab stop and screen reader element; don’t put pressable controls in leading, suffix or trailing.
- When a Clear in actions goes away once pressed, hand the focus to the heading: take its node with viewRef and pass it to returnFocus of that button.

## Do / Don’t

**Do**

- Expand the most-used group by default
- Put the content inside Disclosure whenever possible. For a separate body, pass expanded to DisclosureContent.open
- Expand only one record row at a time
- Give the collapsible headings in one place the same variant, size and chevron position
- Put actions on a group heading (Clear, New) in actions

**Don’t**

- Collapse the only content there is
- Space DisclosureContent with a parent gap-* or remove it with If before it finishes closing
- Use Disclosure for navigation (use the sidebar or tabs)
- Put buttons in a DisclosureRow (put them in the expanded details)
- Put buttons or segmented controls in suffix / trailing (they end up inside the toggle button)

## API

### Disclosure

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `string` | — | Group title, truncated to one line. The full text shows on hover only when truncated. |
| `expanded` * | `boolean` | — | Whether the group is expanded. The caller controls this value. |
| `children` | `JSX.Element` | — | Content below the heading. Disclosure handles expansion, indentation and spacing. The body mounts on first expansion and stays mounted. For a separate body, pass expanded to DisclosureContent.open. |
| `onPress` * | `() => void` | — | Called when the title is pressed. Toggle `expanded` here. |
| `disabled` | `boolean` | — | Can’t be expanded: fades to 40%, ignores presses and leaves the Tab order. State the reason next to it. |
| `variant` | `DisclosureVariant` | `'default'` | Appearance. Defaults to `default`. |
| `size` | `DisclosureSize` | — | Fixed height and horizontal padding of the title row on desktop. Heights follow the control height tokens of the same name (by default xs 24 / sm 28 / md 32 / lg 36); padding is 12 for lg and 8 for the others. Without it the row height follows the content and `class` sets the padding. Phones are unaffected (the press area is topped up with hitSlop). |
| `chevron` | `'start' \| 'end'` | — | Chevron at the start of the row (the Finder disclosure triangle, the default) or at the end (extra explanation rows, panel section headers). |
| `leading` | `JSX.Element` | — | Icon or any node before the title (icons are 14, `muted-foreground`). |
| `count` | `number` | — | Count after the title (tabular figures, muted color, included in the accessible name). `group` draws a separator dot before it, in the same color and weight as the title; other variants show only the number (12 pt). Hidden when omitted; to hide a 0, the caller passes undefined. The testID is `<testID>-count`. |
| `suffix` | `JSX.Element` | — | Other small text right after the title (badge, status). Use `count` for counts. |
| `trailing` | `JSX.Element` | — | Extra content aligned to the end of the row, to the left of an end chevron: status icon, metadata text. It shrinks first when space is narrow. |
| `actions` | `JSX.Element` | — | Separate actions (clear, new) on the title row but outside the expand button. Pressing them does not toggle expansion. |
| `accessibilityLabel` | `string` | — | Accessible name. Without it the title is read. |
| `tooltip` | `string` | — | Tooltip when hovering the expand button (such as “Collapse” / “Expand”). Truncated title text still shows in full on hover. |
| `viewRef` | `(node: ViewRef) => void` | — | Receives the node of the title button. When a “Clear” in `actions` goes away once pressed, hand the focus to it: `returnFocus={() => header}`. |
| `testID` | `string` | — | Test identifier. |
| `class` | `string` | — | Layout classes for the root (margin, width). |

\* required

### DisclosureContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | Use the same value as Disclosure.expanded. Omit to keep the body visible. The closed body stays in the layout at zero height, so use pt-* on it and avoid gap-* on the parent. |
| `variant` | `DisclosureVariant` | `'default'` | Match the variant of the Disclosure above. Defaults to `default`. |
| `size` | `DisclosureSize` | — | Match the size of the Disclosure above. Rows with a fixed height have their own horizontal padding, so the body is indented to match. |
| `chevron` | `'start' \| 'end'` | `'start'` | Match the chevron of the Disclosure above. Defaults to `start`. |
| `leading` | `number` | — | When the Disclosure above has leading, pass its width (for an icon, the icon size; `iconSize(n)` on phones). Do not use this to align with an arbitrary node whose width cannot be measured. |
| `returnFocus` | `() => ViewRef \| undefined` | — | Used with `open`. If focus is still inside when the body closes, it moves to this node, usually the title button from `viewRef`. Without it the next Tab starts from the top of the window. |
| `class` | `string` | — | Layout classes (spacing, width). The component computes the left indent, so do not add one. |
| `testID` | `string` | — | Test identifier. |
| `children` | `JSX.Element` | — | Content shown when expanded. |

\* required

### DisclosureRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `expanded` * | `boolean` | — | Whether it is expanded now, kept by the caller. |
| `onPress` * | `() => void` | — | Called when the row is pressed. Toggle `expanded` here. |
| `disabled` | `boolean` | — | Can’t be expanded: fades to 40%, ignores presses and leaves the Tab order. |
| `loading` | `boolean` | — | The expanded content is still loading: announced as busy to screen readers. The row can still be pressed (press again to collapse). |
| `accessibilityLabel` | `string` | — | Accessible name. Without it the screen reader reads the text in the row. |
| `testID` | `string` | — | Test identifier. |
| `viewRef` | `(node: ViewRef) => void` | — | Receives the node of this row. Pass it to `returnFocus` of `Collapse`, so focus goes back to the row when its details close. |
| `class` | `string` | — | Layout classes for the root. |
| `children` | `JSX.Element` | — | Content of the row (time, tags, status, summary), laid out by the caller. Put the expanded details outside the row. |

\* required

## Related

- List (list)
- Card (card)
- Motion (motion)
