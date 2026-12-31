import { Storage, Text, View, cleanup, host, mount, signal, untracked } from 'nsh'
import type { InputRef, JSX, ViewRef } from 'nsh'
import { DocumentTabs } from '../../../src/DocumentTabs'
import { Alert, Button, Cascader, EmptyState, FilterBar, FocusRegion, QueryTable, SearchField, Tag, ToastHost, toast } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'
import { CallPanelHeader } from 'nacre-ui/call'
import { ChatJumpToLatestButton, ChatReplyReference, ComposerFrame } from 'nacre-ui/chat'

/** 按了就消失的钮，一种情形一屏：前后各有一颗按钮，焦点一丢，下一次 Tab 就回到「前」 */
const kind = signal('')
void Storage.getItem('case').then((value) => kind.set(value ?? ''))
const did = signal<string[]>([])
const say = (word: string) => did.update((all) => [...all, word])
const Case = (props: { name: string; children?: JSX.Element }) => <If when={kind() === props.name}>{() => props.children}</If>

const fields: FilterField[] = [
  { key: 'status', label: '状态', type: 'multi', options: [{ value: 'a', label: '甲' }, { value: 'b', label: '乙' }] },
  { key: 'team', label: '小组', type: 'multi', options: [{ value: 'a', label: '丙' }, { value: 'b', label: '丁' }] },
]
const values = signal<FilterValues>({ status: 'a', team: 'b' })
/** 窄处摆不下、清空后会被收进「更多」的一栏：多选、日期、区间，加一条必填的日期 */
const dated: FilterField[] = [
  { key: 'kind', label: '问题类型', type: 'multi', options: [{ value: 'a', label: '入金' }, { value: 'b', label: '出金' }] },
  { key: 'day', label: '创建日期', type: 'dateRange' },
  { key: 'wait', label: '排队时长', type: 'intRange' },
  { key: 'due', label: '统计周期', type: 'dateRange', required: true },
]
const filled = signal<FilterValues>({ kind: 'a', day: '2026-11-01,2026-11-20', wait: '5,30', due: '2026-11-01,2026-11-20' })
/** 第二步是一列选项的两种 */
const lists: FilterField[] = [
  { key: 'kind', label: '问题类型', type: 'multi', options: [{ value: 'a', label: '入金' }, { value: 'b', label: '出金' }] },
  { key: 'group', label: '分类', type: 'tree', options: [{ value: 'p', label: '账户' }, { value: 'p1', label: '开户', parent: 'p' }, { value: 'p2', label: '销户', parent: 'p' }] },
]
const listed = signal<FilterValues>({ kind: 'a', group: 'p1' })
const chips = signal([{ id: 'q1', text: '第一句' }, { id: 'q2', text: '第二句' }])
const text = signal('')
const streaming = signal(false)
const tabs = signal(['一', '二', '三'])
const tab = signal('二')
const path = signal(['a'])
const query = signal('')
const shown = signal(true)
/** 按了 ×，过一会儿才删掉的标签 */
const words = signal(['甲', '乙'])
const crosses = new Map<string, ViewRef>()
const heir = (at: number) => crosses.get(untracked(words)[at] ?? untracked(words)[at - 1] ?? '')
// 等移除结果时只卸掉 ×。请求失败后同一个标签会交出新的节点。
const pending = signal(false)
host.on('reject', () => pending.set(false))
const buttons = new Map<ViewRef, string>()
const register = (word: string) => (node: ViewRef) => {
  buttons.set(node, word)
  cleanup(() => buttons.delete(node))
}
const remove = (word: string) => {
  say(word)
  if (did().length === 1) pending.set(true)
  else words.update((all) => all.filter((item) => item !== word))
}
const send = () => {
  say('发送')
  text.set('')
  streaming.set(true)
}

mount(() => {
  let home: ViewRef | undefined
  let input: InputRef | undefined
  let add: ViewRef | undefined
  return (
    <View class="flex-1 bg-background p-4 gap-3 items-start">
      <Button testID="before" onPress={() => say('前')}>前</Button>
      <Case name="bar"><View class="w-200"><FilterBar fields={fields} values={values()} onChange={values.set} onClear={() => values.set({})} /></View></Case>
      <Case name="collapsed"><View class="w-200"><FilterBar variant="collapsed" fields={fields} values={values()} onChange={values.set} onClear={() => values.set({})} /></View></Case>
      <Case name="narrow"><View class="w-80"><FilterBar fields={dated} values={filled()} onChange={filled.set} onClear={() => filled.set({})} /></View></Case>
      <Case name="dated"><View class="w-200"><FilterBar variant="collapsed" fields={dated} values={filled()} onChange={filled.set} onClear={() => filled.set({ due: '2026-11-01,2026-11-20' })} /></View></Case>
      <Case name="lists"><View class="w-200"><FilterBar variant="collapsed" fields={lists} values={listed()} onChange={listed.set} onClear={() => listed.set({})} /></View></Case>
      <Case name="composer">
        <View class="w-105">
          <ComposerFrame testID="c" accessibilityLabel="问题" value={text()} onChange={text.set} chips={chips()} onRemoveChip={(id) => chips.update((all) => all.filter((one) => one.id !== id))}
            streaming={streaming()} onSend={send} onStop={() => { say('停止'); streaming.set(false) }} canSend={text().trim() !== ''} />
        </View>
      </Case>
      <Case name="tabs">
        <View class="w-150">
          <DocumentTabs variant="document" testID="d" accessibilityLabel="文档" value={tab()} onChange={tab.set} items={tabs().map((value) => ({ value, label: value, closeLabel: `关闭 ${value}` }))}
            onClose={(value) => { tabs.update((all) => all.filter((one) => one !== value)); if (tab() === value) tab.set(tabs()[0]!) }} />
        </View>
      </Case>
      <Case name="cascader">
        <View class="w-60">
          <Cascader testID="k" label="分类" clearable placeholder="请选择" value={path()} onChange={path.set}
            tree={[{ value: 'a', label: '甲', children: [] }, { value: 'b', label: '乙', children: [] }]} />
        </View>
      </Case>
      <Case name="batch">
        <View class="w-150" style={{ height: 200 }}>
          <QueryTable testID="t" columns={[{ key: 'id', title: '编号' }]} rows={[{ id: 'T1' }, { id: 'T2' }]} onOpen={(row) => say(`打开 ${row.id}`)}
            selection={{ actions: () => [{ key: 'x', label: '分配', run: () => {} }] }} />
        </View>
      </Case>
      <Case name="tags">
        <View class="flex-row gap-2">
          <Each of={words()} key={(word) => word}>
            {(word, index) => (
              <Tag testID={`word-${word()}`} variant="soft" label={word()} removeRef={(node) => crosses.set(word(), node)} returnFocus={() => heir(untracked(index)) ?? add}
                onRemove={() => { const gone = word(); setTimeout(() => words.update((all) => all.filter((one) => one !== gone)), 60) }} />
            )}
          </Each>
          <Tag testID="word-add" variant="dashed" icon="plus" label="添加" viewRef={(node) => { add = node }} onPress={() => say('添加')} />
        </View>
      </Case>
      <Case name="retry-tags">
        <View class="flex-row gap-2">
          <Each of={words()} key={(word) => word}>
            {(word) => (
              <Tag testID={`retry-${word()}`} label={word()} removeRef={register(word())}
                returnFocus={() => [...buttons].find(([, name]) => name !== word())?.[0]}
                onRemove={pending() && word() === '乙' ? undefined : () => remove(word())} />
            )}
          </Each>
        </View>
      </Case>
      <Case name="search"><View class="w-60"><SearchField testID="s" value={query()} onChange={query.set} /></View></Case>
      <Case name="alert">
        <If when={shown()}><Alert testID="alert" dismissible onDismiss={() => shown.set(false)} returnFocus={() => home}>有人也在处理</Alert></If>
      </Case>
      <Case name="empty">
        <EmptyState title="没有符合条件的会话" returnFocus={() => home} action={shown() ? <Button testID="empty-clear" onPress={() => shown.set(false)}>清空筛选</Button> : undefined} />
      </Case>
      <Case name="quote">
        <If when={shown()}><View class="w-100"><ChatReplyReference testID="r" variant="composer" prefix="回复" author="林嘉怡" preview="原来那句" onDismiss={() => shown.set(false)} returnFocus={() => home} /></View></If>
      </Case>
      <Case name="jump">
        <View class="relative w-100 h-20"><ChatJumpToLatestButton testID="j" visible={shown()} accessibilityLabel="回到底部" onPress={() => shown.set(false)} returnFocus={() => home} /></View>
      </Case>
      <Case name="call">
        <If when={shown()}><View class="w-80"><CallPanelHeader title="香港热线" returnFocus={() => home} actions={<Button testID="call-hide" onPress={() => shown.set(false)}>收起</Button>} /></View></If>
      </Case>
      <Case name="toast">
        <Button testID="fire" onPress={() => toast.show({ tone: 'destructive', message: '没发出去', duration: 60000, action: { label: '重试', onPress: () => say('重试') } })}>发</Button>
      </Case>
      <Case name="toast-region">
        <FocusRegion id="page" order={1} entry={() => () => input?.focus()}>
          <SearchField testID="s" value={query()} onChange={query.set} inputRef={(node) => { input = node }} />
          <Button testID="fire" onPress={() => toast.show({ tone: 'destructive', message: '没发出去', duration: 60000, action: { label: '重试', onPress: () => say('重试') } })}>发</Button>
        </FocusRegion>
      </Case>
      <Button testID="after" viewRef={(node) => { home = node }} onPress={() => say('后')}>后</Button>
      <Text testID="did">{did().join(' ')}</Text>
      <Text testID="values">{Object.entries(values()).filter(([, value]) => value).map(([key]) => key).join(' ')}</Text>
      <Text testID="filled">{Object.entries(filled()).filter(([, value]) => value).map(([key]) => key).join(' ')}</Text>
      <Text testID="listed">{`${listed().kind}/${listed().group}`}</Text>
      <Text testID="tab">{`${tab()}/${tabs().join('')}`}</Text>
      <If when={kind() === 'toast-region'} else={<ToastHost returnFocus={() => home} />}><ToastHost /></If>
    </View>
  )
})
