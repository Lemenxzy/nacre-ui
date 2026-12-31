import { Text, View, signal } from 'nsh'
import { Tag, joinText } from 'nacre-ui'
import { StateEcho } from './StateEcho'
import { Section } from './Section'

const WORDS = ['需回电', '已转二线', '资料待补', 'VIP', '投诉倾向']

/** 标签的可交互形态：可点（定位）、可选 + 可删（备注标签）、描边小操作（+N / 收起）、虚线添加钮；静态变体见按钮与操作的第一行 */
export function TagSection() {
  const words = signal<string[]>(WORDS)
  const picked = signal<string[]>(['需回电'])
  const more = signal(false)
  const presses = signal(0)
  const toggle = (word: string) => picked.update((list) => (list.includes(word) ? list.filter((w) => w !== word) : [...list, word]))
  return (
    <Section title="标签 Tag：可点 / 可选 / 可删 / 描边 / 虚线" testID="gallery-tag">
      <View class="gap-3">
        <View class="flex-row flex-wrap items-center gap-2">
          <Text class="w-24 text-caption text-muted-foreground">静态变体</Text>
          <Tag label="未登录" />
          <Tag variant="status" tone="success" label="已解决" />
          <Tag variant="text" tone="warning" label="重大" />
          <Tag variant="soft" tone="info" label="系统通知" />
          <Tag variant="soft" tone="neutral" label="免排队" size="md" />
          <Tag variant="outline" label="描边" />
          <Tag variant="dashed" icon="plus" label="虚线" />
        </View>
        <View class="flex-row flex-wrap items-center gap-2">
          <Text class="w-24 text-caption text-muted-foreground">可点</Text>
          <Tag variant="level" testID="tag-press" tone="destructive" label="AI 差错，未致歉" onPress={() => presses.update((n) => n + 1)} />
          <Tag variant="soft" tone="warning" label="实时命中 2" onPress={() => presses.update((n) => n + 1)} />
          <Tag testID="tag-more" variant="outline" expanded={more()} onPress={() => more.update((v) => !v)} label={more() ? '收起' : '+3'} />
          <StateEcho testID="tag-presses" value={`presses=${presses()}`} />
        </View>
        <View class="flex-row flex-wrap items-center gap-1">
          <Text class="w-24 mr-1 text-caption text-muted-foreground">可选 + 可删</Text>
          <Each of={words()} key={(word) => word}>
            {(word) => (
              <Tag
                testID={`tag-pick-${word()}`}
                label={word()}
                selected={picked().includes(word())}
                onPress={() => toggle(word())}
                onRemove={picked().includes(word()) ? undefined : () => words.update((list) => list.filter((w) => w !== word()))}
              />
            )}
          </Each>
          <Tag testID="tag-add" variant="dashed" icon="plus" label="添加标签" onPress={() => words.update((list) => (list.includes('新标签') ? list : [...list, '新标签']))} />
        </View>
        <StateEcho testID="tag-picked" value={joinText([`picked=${picked().join(',')}`, `words=${words().length}`])} />
      </View>
    </Section>
  )
}
