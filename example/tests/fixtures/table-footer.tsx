import { Button, ContextMenuHost, QueryTable, setUiLocale } from 'nacre-ui'
import { Text, View, mount, signal } from 'nsh'

type Row = { id: string }
const make = (count: number, from = 0): Row[] => Array.from({ length: count }, (_, i) => ({ id: `行 ${from + i + 1}` }))

function Footer() {
  const rows = signal(make(200))
  const total = signal<number | undefined>(450)
  const hasMore = signal(true)
  const loading = signal(false)
  const failed = signal(false)
  const updating = signal(false)
  const updateFailed = signal(false)
  const updatedAt = signal(Date.now())
  const ran = signal('')
  const count = signal(true)
  const english = signal(false)
  setUiLocale(() => (english() ? 'en' : 'zh-CN'))
  const states: Record<string, () => void> = {
    finish: () => { rows.set(make(450)); hasMore.set(false) },
    unknown: () => total.set(undefined),
    loading: () => loading.update((on) => !on),
    failed: () => failed.update((on) => !on),
    updating: () => updating.update((on) => !on),
    'update-failed': () => updateFailed.update((on) => !on),
    fresh: () => updatedAt.set(Date.now()),
    english: () => english.set(true),
    uncounted: () => count.set(false),
    empty: () => { rows.set([]); total.set(0); hasMore.set(false) },
  }
  const action = (key: string, label: string) => ({ key, label, run: () => ran.set(key) })
  return (
    <View class="flex-1 bg-background">
      <View class="flex-row flex-wrap gap-1 p-1">
        <Each of={Object.keys(states)} key={(key) => key}>
          {(key) => <Button size="xs" testID={`set-${key()}`} onPress={() => states[key()]!()}>{key()}</Button>}
        </Each>
        <Text testID="ran">{ran()}</Text>
      </View>
      <View class="flex-1 min-h-0">
        <QueryTable<Row>
          testID="more"
          columns={[{ key: 'id', title: '名称' }]}
          rows={rows()}
          selection={{
            actions: (selected) => (english() ? ['Enable', 'Disable', 'Move to category', 'Export', 'Delete'] : ['启用', '禁用', '修改分类', '导出', '删除']).map((label, i) => {
              const key = ['enable', 'disable', 'move', 'export', 'delete'][i]!
              return key === 'disable' ? { ...action(key, label), confirm: { title: `禁用选中的 ${selected.length} 条？`, description: '禁用后不再展示，可以重新启用。' } } : action(key, label)
            }),
          }}
          loadMore={{ count: count(), hasMore: hasMore(), loading: loading(), failed: failed(), onLoadMore: () => {}, total: total(), updatedAt: updatedAt(), updating: updating(), updateFailed: updateFailed() }}
        />
      </View>
      <View class="flex-1 min-h-0">
        <QueryTable<Row>
          testID="paged"
          columns={[{ key: 'id', title: '名称' }]}
          rows={make(20)}
          selection={{ actions: () => [action('delete', '删除')] }}
          pager={{ page: 1, pageSize: 20, pageSizes: [20, 50], total: total(), hasNext: hasMore(), onPage: () => {}, onPageSize: () => {}, updatedAt: updatedAt(), updating: updating(), updateFailed: updateFailed() }}
        />
      </View>
      <ContextMenuHost />
    </View>
  )
}

mount(Footer)
