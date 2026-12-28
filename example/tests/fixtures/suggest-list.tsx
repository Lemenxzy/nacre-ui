import { Text, View, mount, signal, untracked } from 'nsh'
import type { InputRef, ScrollRef } from 'nsh'
import { ListBox, ListRow, ScrollArea, SearchField, SectionList } from 'nacre-ui'
import type { SectionListHandle } from 'nacre-ui'

/** 建议列表：焦点一直在上面的框里，↑↓ 换当前项，列表跟着滚；指针指到哪行，当前项也跟到哪行 */
const items = Array.from({ length: 14 }, (_, i) => ({ id: `r${i}`, name: `候选 ${i}` }))
const at = signal(0)
const word = signal('')
const picked = signal('')
let area: ScrollRef | undefined
let search: InputRef | undefined
let rows: SectionListHandle | undefined
const ROW = 34
const step = (delta: number) => {
  at.set(Math.max(0, Math.min(items.length - 1, untracked(at) + delta)))
  area?.scrollTo({ y: Math.max(0, untracked(at) * ROW - 3 * ROW), animated: false })
}

mount(() => (
  <View class="flex-1 p-4 gap-3 bg-background">
    <SearchField testID="word" accessibilityLabel="找候选" value="" onChange={() => {}} onArrowDown={() => step(1)} />
    <View class="w-60 h-36">
      <ScrollArea testID="suggest" class="flex-1" scrollRef={(node) => (area = node)}>
        <ListBox>
          <Each of={items} key={(item) => item.id}>
            {(item, index) => (
              <ListRow testID={`row-${index()}`} size="md" title={item().name} focusable={false} current={at() === index()} currentTone="strong"
                onPointerMove={() => at.set(index())} onPress={() => {}} />
            )}
          </Each>
        </ListBox>
      </ScrollArea>
    </View>
    <Text testID="at">{String(at())}</Text>
    <SearchField testID="search" accessibilityLabel="找人" value={word()} onChange={word.set} inputRef={(node) => (search = node)} onArrowDown={() => {
      rows?.reveal(0)
      rows?.focus(0)
    }} />
    <View class="w-60 h-40">
      <SectionList testID="people" items={items} rowHeight={32} rowKey={(item) => item.id} handle={(next) => (rows = next)} onOpen={(item) => picked.set(item.id)}
        onMovePastStart={() => search?.focus()} renderRow={(item) => ({ content: <Text class="text-foreground">{item.name}</Text> })} />
    </View>
    <Text testID="word-now">{word()}</Text>
    <Text testID="picked">{picked()}</Text>
  </View>
))
