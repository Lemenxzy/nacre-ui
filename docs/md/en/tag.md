# Tag

> A small square-cornered label for status and markers. Each tag uses one channel only (fill, text color, dot or icon): dot for status, text for levels and warnings, soft for a fully tinted tag (neutral is a gray fill for categories), and outline / dashed for small actions in a tag row. It can be pressable, selectable and removable. Use the rounded Pill for people and groups.

Status: stable, Components: Tag, ToneDot

## Import

```tsx
import { Tag, ToneDot } from 'nacre-ui'
```

## Usage

```tsx
import { View } from 'nsh'
import { Tag } from 'nacre-ui'

export function TagUsage() {
  return (
    <View class="flex-row items-center gap-2">
      <Tag variant="dot" tone="success" label="Resolved" />
      <Tag tone="warning" label="Major" />
      <Tag variant="soft" tone="info" label="System notice" />
    </View>
  )
}
```

## Examples

### Variants

dot is a colored dot with body-color text and no fill, so a status looks the same in lists and details. text is status-colored text with no fill; soft is a faint status-colored fill with text of the same hue, and neutral is a gray fill with body-color text. A read-only gray tag has a translucent fill, so it shows on hovered rows, open rows and cards; a pressable one has a solid fill, so hover and press can each go a step darker. Don’t stack channels (a gray fill plus a dot, or a gray fill plus colored text, says the same thing twice); outline is “+N / Show less”, and also a static marker that needs a visible outline on a gray or selected fill; dashed is “+ Add tag”, or marks something missing (a language a knowledge-base article lacks); surface sits on a colored surface such as a chat bubble (soft’s gray fill is only slightly darker than the bubble and outline’s border is too faint): a page-background block with body-color text, no tone. sm is 20 high (default) and goes inline, md is 22 high for tables and details.

Phone: On phones read-only tags are 20 (sm) / 24 (md) with radius 5. Interactive tags use the theme radius and default to 32 high with a 44 tap target. dot, text, soft, outline, dashed and surface are used as on desktop.

```tsx
import { Text, View } from 'nsh'
import { Tag, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, chatTextClass } from 'nacre-ui/chat'

export function TagVariants() {
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="dot" tone="warning" label="In progress" />
        <Tag variant="text" tone="destructive" label="Major" />
        <Tag variant="soft" tone="neutral" label="Not logged in" />
        <Tag variant="soft" tone="destructive" label="Timed out" />
        <Tag variant="outline" label="+3" />
        <Tag variant="dashed" icon="plus" label="Add tag" />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="dot" tone="warning" size="md" label="In progress" />
        <Tag testID="demo-dot-uncolored" variant="dot" size="md" label="Unspecified" />
        <Tag testID="demo-dot-plain" variant="dot" tone="warning" size="md" label="Awaiting authorization" />
        <Tag variant="text" tone="destructive" size="md" label="Major" />
        <Tag variant="soft" tone="neutral" size="md" label="Not logged in" />
        <Tag variant="soft" tone="destructive" size="md" label="Timed out" />
      </View>
      <View class="flex-row items-start gap-3">
        <ChatBubble side="incoming" first last variant="attachment" time="10:42">
          <View class="w-50 gap-2">
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>Quick service</Text>
            <View class="flex-row flex-wrap gap-1.5">
              <Tag testID="demo-surface-a" variant="surface" label="Fast reply" />
              <Tag variant="surface" label="Friendly" />
            </View>
          </View>
        </ChatBubble>
        <ChatBubble side="outgoing" first last variant="attachment" time="10:43">
          <View class="w-50 gap-2">
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>Handled for you</Text>
            <View class="flex-row flex-wrap gap-1.5">
              <Tag variant="surface" label="Resolved" />
            </View>
          </View>
        </ChatBubble>
      </View>
    </View>
  )
}
```

### Tones

Six tones: neutral / success / warning / destructive / info / brand. quiet is for “default values” (like a regular case) and takes no fill. icon goes before the text.

```tsx
import { View } from 'nsh'
import { Tag } from 'nacre-ui'

export function TagTones() {
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="dot" tone="neutral" label="Unassigned" />
        <Tag variant="dot" tone="success" label="Completed" />
        <Tag variant="dot" tone="warning" label="In progress" />
        <Tag variant="dot" tone="destructive" label="Timed out" />
        <Tag variant="dot" tone="info" label="Transferred" />
        <Tag variant="dot" tone="brand" label="AI" />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag tone="quiet" label="Regular" />
        <Tag tone="warning" label="Major" />
        <Tag tone="destructive" label="Severe" />
        <Tag tone="info" label="Inquiry" />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="soft" tone="success" label="Configured" />
        <Tag variant="soft" tone="warning" icon="warning-filled" label="Missing callback URL" />
        <Tag variant="soft" tone="info" label="System notice" />
        <Tag variant="soft" tone="brand" label="AI suggestion" />
      </View>
    </View>
  )
}
```

### Pressable and expandable

With onPress the tag is pressable (a QA tag jumps to its entry). A text tag becomes soft, because colored words alone don’t look pressable. Tinted tags get a thin border of the same hue on hover and a stronger one on press; gray ones darken a step. Tags that control expansion, like “+N / Show less”, pass expanded.

Phone: With onPress it is tappable (a QA tag jumps to its entry) and darkens on press; tags that expand or collapse (“+N / Less”) pass expanded.

```tsx
import { Text, View, signal } from 'nsh'
import { Tag, TEXT_SIZE } from 'nacre-ui'

export function TagPressable() {
  const located = signal(0)
  const more = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Tag testID="tag-press" tone="destructive" label="AI error, No apology" onPress={() => located.update((n) => n + 1)} />
      <Tag variant="soft" tone="warning" label="Live hits 2" onPress={() => located.update((n) => n + 1)} />
      <Tag testID="tag-more" variant="outline" label={more() ? 'Show less' : '+3'} expanded={more()} onPress={() => more.update((v) => !v)} />
      <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`Located ${located()} times`}</Text>
    </View>
  )
}
```

### Selectable, removable, add

Note tags: selected changes the fill and adds a checkmark at the end; unselected tags get a remove button via onRemove. The checkmark and remove button share one slot, so the width doesn’t change when toggling. A dashed tag at the end adds a tag. After a removal, removeRef hands the focus to a neighboring tag’s remove button; once none is left, viewRef hands it to the add tag, so the keyboard can keep going. Give a wrapping row a line gap of 8 so taps don’t land on the wrong line.

```tsx
import { View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Tag, TEXT_SIZE, SeparatedText } from 'nacre-ui'

export function TagSelectable() {
  const words = signal(['Call back', 'Escalated to tier 2', 'Docs pending', 'VIP', 'Complaint risk'])
  const picked = signal(['Call back'])
  const toggle = (word: string) => picked.update((list) => (list.includes(word) ? list.filter((w) => w !== word) : [...list, word]))
  const removeButtons = new Map<string, ViewRef>()
  let addTag: ViewRef | undefined
  /** 删掉后焦点交给后面（没有就前面）最近一个可删标签的删除钮，都没有给「添加标签」，键盘连删不丢焦点 */
  const remove = (word: string) => {
    const index = words().indexOf(word)
    const rest = words().filter((w) => w !== word)
    const removable = (w: string) => !picked().includes(w)
    const next = rest.slice(index).find(removable) ?? rest.slice(0, index).reverse().find(removable)
    removeButtons.delete(word)
    words.set(rest)
    const target = (next !== undefined && removeButtons.get(next)) || addTag
    target?.focus()
  }
  const add = () => {
    const word = 'New tag'
    words.update((list) => (list.includes(word) ? list : [...list, word]))
  }
  return (
    <View class="w-90 max-w-full gap-2">
      <View class="flex-row flex-wrap items-center gap-x-1 gap-y-2">
        <Each of={words()} key={(word) => word}>
          {(word) => (
            <Tag
              testID={`tag-pick-${word()}`}
              label={word()}
              selected={picked().includes(word())}
              onPress={() => toggle(word())}
              onRemove={picked().includes(word()) ? undefined : () => remove(word())}
              removeRef={(node) => removeButtons.set(word(), node)}
            />
          )}
        </Each>
        <Tag testID="tag-add" variant="dashed" icon="plus" label="Add tag" onPress={add} viewRef={(node) => { addTag = node }} />
      </View>
      <SeparatedText class={`${TEXT_SIZE.caption} text-muted-foreground`} parts={[`Selected: ${picked().join(', ') || 'None'}`, `${words().length} total`]} />
    </View>
  )
}
```

### Just the dot

ToneDot is the 6 pt dot of a dot tag for rows you lay out yourself. Always put text next to it. Select options with a tone draw it on their own.

```tsx
import { Text, View } from 'nsh'
import { TEXT_SIZE, ToneDot } from 'nacre-ui'

export function TagToneDots() {
  const rows = () => [
    { tone: 'success' as const, label: 'Online', count: 8 },
    { tone: 'warning' as const, label: 'On break', count: 2 },
    { tone: 'neutral' as const, label: 'Offline', count: 5 },
  ]
  return (
    <View class="flex-row items-center gap-4">
      <Each of={rows()} key={(row) => row.tone}>
        {(row) => (
          <View class="flex-row items-center gap-1.5">
            <ToneDot tone={row().tone} />
            <Text class={`${TEXT_SIZE.small} text-foreground`}>{row().label}</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{String(row().count)}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus a pressable tag; on a removable tag, the remove button is a separate stop |
| Space / Return | Press (toggle selection, expand); on a remove button, remove the tag and move the focus to a neighboring tag’s remove button (removeRef). When the removal waits for a request, returnFocus takes the focus as the tag goes away; after a confirmation dialog, set returnFocus on confirmDialog instead |

## Accessibility

- Without a tone, dot renders text alone. Agent presence is a different status.
- Only pressable tags are buttons, with label as the accessible name; static tags are just text.
- A selectable / removable tag is not a single button: the text part is a button, and the remove button is a separate button beside it, named “Remove” plus the tag’s text by default (change it with removeLabel).
- selected announces the selected state and expanded the expanded state; selection adds a checkmark instead of relying on color alone.

## Do / Don’t

**Do**

- Use dot for status, text for levels and warnings, soft to tell blocks apart, soft + neutral for categories
- Use one channel per tag
- Show a checkmark on selected tags
- Give statuses in one column the same look and size

**Don’t**

- Use color as the only distinction
- Use Tag for people, skills or groups (use Pill)
- Use Tag as an ordinary button

## API

### Tag

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — | Text on the tag: a short word or a count. Nothing is drawn for an empty string. |
| `tone` | `TagTone` | `'neutral'` | Status color. `quiet` is for “default values” (such as a routine complaint): subdued body text with no fill. |
| `variant` | `TagVariant` | `'text'` | Appearance. See `TagVariant` for what each is for. |
| `size` | `'sm' \| 'md'` | `'sm'` | sm is 20 high, for inline use; md is 22 high, for statuses in tables and details. On phones they are 20 / 24, and anything that can be pressed or removed is 32. |
| `icon` | `IconName` | — | Small icon (12) before the text, in a neutral color: use it only when the icon itself carries information, not stacked on a status color. |
| `truncate` | `boolean` | `false` | Truncate with an ellipsis when it doesn’t fit, showing the full text on hover. Without it the tag keeps its own width. |
| `tooltip` | `string` | — | Hover tooltip. A truncated tag shows its full text by default. |
| `onPress` | `() => void` | — | What pressing does (a quality-check tag jumps to the entry). The tag is a button, with hover and pressed states, only when this is given. |
| `selected` | `boolean` | — | Whether a selectable tag (note tags) is selected: selected gets a darker fill and body-color text, with a check mark in a 16 wide slot at the end; the weight stays the same. The slot is shared with `onRemove`, so the width is the same whether it is unselected and removable or selected and checked. |
| `expanded` | `boolean` | — | Expanded state reported to screen readers for a tag that controls expansion (“+N / Collapse”). |
| `onRemove` | `() => void` | — | Remove this tag. When given, a 16 remove button sits at the end. |
| `removeLabel` | `string` | `「移除」加标签上的字` | Accessible name and tooltip of the remove button. Defaults to “Remove” plus the text of the tag. |
| `removeRef` | `(node: ViewRef) => void` | — | Node of the remove button: after removing one, move focus to the remove button of the neighboring tag (or the input), so repeated keyboard removal doesn’t lose focus. |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | Who gets keyboard focus if the remove button still has it when the tag goes away. For removals that wait for a request, where the tag stays on screen for a while; when the tag goes away at once, `removeRef` is enough. If a confirmation dialog stays open until the tag is gone, set `returnFocus` on `confirmDialog` instead. A mouse press does not move focus. |
| `viewRef` | `(node: ViewRef) => void` | — | Receives the node of the tag itself (a pressable tag can take focus): once the last tag of a group is removed, move focus to the add tag; when the tag triggers a `Popover`, pass its `ref` here. |
| `testID` | `string` | — | Test identifier for the tag body. The remove button is `${testID}-remove`. |
| `class` | `string` | — | Layout only: margin, flex. |
| `medium` | `boolean` | — | Deprecated. |

\* required

### ToneDot

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` * | `TagTone` | — | Status color, the same colors as the dot of `Tag`. |
| `testID` | `string` | — | Identifier for the dot. |
| `class` | `string` | — | Layout only: outer margin. |

\* required

## Related

- Presence (presence)
- Badge (badge)
- Button (button)
