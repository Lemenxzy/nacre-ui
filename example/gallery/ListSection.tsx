import { Text, View, signal } from 'nsh'
import { Avatar, Disclosure, DisclosureRow, Icon, IconButton, ListActionRow, ListBox, ListRow, Tag, SeparatedText, joinText, EMPTY_VALUE } from 'nacre-ui'
import { tx } from '../../docs/i18n'
import { StateEcho } from './StateEcho'
import { Section } from './Section'

const PEOPLE = [
  { id: 'a', name: '林嘉怡', group: '港股开户，一线' },
  { id: 'b', name: '陈智源', group: '' },
  { id: 'c', name: 'Michael Wong（客服主管，负责港美股开户与资金问题的二线支持）', group: '二线支持，资金与出入金，港股美股，夜班' },
  { id: 'd', name: '周可欣', group: '一线' },
]

const VIEWS = ['有效会话', '本周差评', '港股开户，未解决，近 30 天，二线']

export function ListSection() {
  const picked = signal<string[]>(['a'])
  const toggle = (id: string) => picked.update((list) => (list.includes(id) ? list.filter((v) => v !== id) : [...list, id]))
  const views = signal<string[]>(VIEWS)
  const applied = signal('')
  const groupOpen = signal(true)
  const hitsOpen = signal(false)
  const call = signal<string | null>('c1')
  return (
    <View class="gap-6">
      <Section title="列表行 ListRow" testID="gallery-list">
        <View class="flex-row flex-wrap gap-3">
          <View class="w-[280px] rounded-xl border border-border">
            <ListBox>
              {PEOPLE.map((p) => (
                <ListRow
                  testID={`list-${p.id}`}
                  title={p.name}
                  subtitle={p.group || undefined}
                  leading={<Avatar name={p.name} size={22} />}
                  selected={picked().includes(p.id)}
                  disabled={p.id === 'd'}
                  onPress={() => toggle(p.id)}
                  trailingWidth={p.id === 'd' ? 44 : 16}
                  trailing={p.id === 'd' ? <Text class="text-caption text-muted-foreground">已在</Text> : picked().includes(p.id) ? <Icon name="check" size={14} color="selection-indicator" /> : undefined}
                />
              ))}
            </ListBox>
          </View>
          <StateEcho testID="gallery-list-state" value={`picked=${picked().join(',')}`} />
        </View>
      </Section>
      <Section title="带行尾操作的行 ListActionRow（常用筛选：点行套用、行尾删除）" testID="gallery-action-row">
        <View class="flex-row flex-wrap items-start gap-3">
          <View class="w-[260px] rounded-xl border border-border p-1.5 gap-1">
            <Each of={views()} key={(name) => name}>
              {(name) => (
                <ListActionRow
                  testID={`action-row-${name()}`}
                  title={name()}
                  onPress={() => applied.set(name())}
                  action={<IconButton icon="close" size="xs" label="删除" testID={`action-row-delete-${name()}`} onPress={() => views.update((list) => list.filter((v) => v !== name()))} />}
                />
              )}
            </Each>
            <ListActionRow title="选中（lg 36）" size="lg" selected onPress={() => {}} action={<IconButton icon="close" size="xs" label="删除" onPress={() => {}} />} />
            <ListActionRow title="禁用" disabled onPress={() => {}} action={<IconButton icon="close" size="xs" label="删除" disabled onPress={() => {}} />} />
          </View>
          <StateEcho testID="action-row-state" value={joinText([`applied=${applied() || EMPTY_VALUE}`, `rows=${views().length}`])} />
        </View>
      </Section>
      <Section title="展开收起 Disclosure / DisclosureRow" testID="gallery-disclosure">
        <View class="flex-row flex-wrap items-start gap-6">
          <View class="w-[260px] gap-2">
            <Disclosure testID="disclosure-group" title={tx('整体结果', 'Overall result', '総合結果', '整體結果')} expanded={groupOpen()} onPress={() => groupOpen.update((v) => !v)} />
            <If when={groupOpen()}>
              <Text class="pl-[18px] text-caption text-muted-foreground">展开后的内容与标题文字对齐（缩进 18）</Text>
            </If>
            <Disclosure testID="disclosure-hits" title={tx('实时命中', 'Live matches', 'リアルタイム検出', '即時命中')} count={3} expanded={hitsOpen()} onPress={() => hitsOpen.update((v) => !v)} />
            <Disclosure title={tx('禁用', 'Disabled', '無効', '停用')} expanded={false} disabled onPress={() => {}} />
          </View>
          <View class="w-[300px] gap-1.5">
            {['c1', 'c2'].map((id) => (
              <View class="rounded-lg bg-card border border-border">
                <DisclosureRow testID={`disclosure-row-${id}`} expanded={call() === id} onPress={() => call.set(call() === id ? null : id)}>
                  <View class="flex-row items-center gap-1.5">
                    <Text class="shrink-0 text-caption text-muted-foreground tabular-nums">{id === 'c1' ? '11-22 14:05' : '11-21 09:40'}</Text>
                    <Tag label={id === 'c1' ? '呼入' : '呼出'} />
                    <View class="flex-1" />
                    <Text class="shrink-0 text-caption text-muted-foreground">已接通</Text>
                    <Icon name={call() === id ? 'chevron-down' : 'chevron-right'} size={10} color="muted-foreground" />
                  </View>
                  <SeparatedText class="truncate text-caption text-muted-foreground" parts={['3 分 12 秒', '林嘉怡', '开户 / 资料补充']} />
                </DisclosureRow>
                <If when={call() === id}>
                  <View class="px-2.5 pb-2.5">
                    <Text class="text-small text-text-secondary">详情：小记、转写、在通话记录中打开</Text>
                  </View>
                </If>
              </View>
            ))}
            <View class="rounded-lg bg-card border border-border">
              <DisclosureRow expanded={false} disabled onPress={() => {}}>
                <Text class="text-caption text-muted-foreground">禁用的记录行</Text>
              </DisclosureRow>
            </View>
          </View>
        </View>
      </Section>
    </View>
  )
}
