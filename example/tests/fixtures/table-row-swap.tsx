import { Text, View, mount, signal } from 'nsh'
import { Button, ComboboxPopover, QueryTable, Tag } from 'nacre-ui'
import type { QuerySort } from 'nacre-ui'

type Row = { id: string; name: string; meta: { tag: string } }

/** 30 行，比可视区多：换一批时可视区里的行分几帧换上去（QueryTable 的 shownRows） */
const batch = (prefix: string, tag: string): Row[] => Array.from({ length: 30 }, (_, i) => ({ id: `${prefix}${i}`, name: `${prefix} 客户 ${i}`, meta: { tag } }))
const LONG_TAG = '这是一个很长很长的标签文字会被截断显示'

const OPTIONS = Array.from({ length: 30 }, (_, i) => ({ value: `o${i}`, label: i === 7 ? 'Complaint' : `Option ${i}` }))

/**
 * 表格换行与组合框首帧的夹具：
 * - 表格：「换一批」「换第三批」整批换成新行；「改嵌套字段」只换每行 meta 对象（顶层字段不变）；「重查同样内容」换成内容一样的新行对象；「长标签」把标签换成放不下的长文字；
 * - 「换另一份」进加载（replacing：换的是另一份结果），再按一次另一份到了、整批换成 B
 * - 「切到有缓存的」整批换成 C、同时进加载（缓存行先到，刷新请求还在路上）；再按「加载」结束
 * - 「不传 replacing」之后表格不再收到 replacing（公共组件的老用法）
 * - 加载：切换表格的 loading（加载态里行不能点、不能回车、不能勾选与排序，仍可滚动）；打开的行与行操作写在「opened」里，排序写在「sorted」里
 * - 组合框：30 个选项，打开那一帧先放占位、下一帧挂搜索框与列表
 */
function RowSwap() {
  const rows = signal<Row[]>(batch('A', '短'))
  const picked = signal<string[]>([])
  const loading = signal(false)
  const replacing = signal(false)
  const withReplacing = signal(true)
  const opened = signal('')
  const sort = signal<QuerySort | null>(null)
  return (
    <View testID="swap-page" class="flex-1 gap-2 bg-background p-4">
      <View class="flex-row gap-2">
        <Button testID="swap" onPress={() => rows.set(batch('B', '短'))}>换一批</Button>
        <Button testID="swap-c" onPress={() => rows.set(batch('C', '短'))}>换第三批</Button>
        <Button testID="nested" onPress={() => rows.set(rows().map((row) => ({ ...row, meta: { tag: '新' } })))}>改嵌套字段</Button>
        <Button testID="refetch" onPress={() => rows.set(rows().map((row) => ({ ...row, meta: { ...row.meta } })))}>重查同样内容</Button>
        <Button testID="long" onPress={() => rows.set(rows().map((row) => ({ ...row, meta: { tag: LONG_TAG } })))}>长标签</Button>
        <Button testID="loading" onPress={() => loading.set(!loading())}>{loading() ? '加载中' : '空闲'}</Button>
        <Button
          testID="replace"
          onPress={() => {
            if (!replacing()) {
              replacing.set(true)
              loading.set(true)
              return
            }
            rows.set(batch('B', '短'))
            replacing.set(false)
            loading.set(false)
          }}
        >
          {replacing() ? '另一份到了' : '换另一份'}
        </Button>
        <Button
          testID="cached"
          onPress={() => {
            rows.set(batch('C', '短'))
            loading.set(true)
          }}
        >
          切到有缓存的
        </Button>
        <Button testID="plain" onPress={() => withReplacing.set(false)}>不传 replacing</Button>
        <Text testID="opened">{opened() || '未打开'}</Text>
        <Text testID="sorted">{sort() ? `按 ${sort()?.key} ${sort()?.direction}` : '未排序'}</Text>
        <ComboboxPopover testID="picker" title="选项" options={OPTIONS} value={picked()} onChange={(v) => picked.set(v)} trigger={<Button testID="picker-trigger">选一项</Button>} />
      </View>
      <View class="flex-1">
        <QueryTable
          testID="swap-table"
          columns={[
            { key: 'name', title: '名称', width: 160, sortable: true },
            { key: 'tag', title: '标签', width: 120, render: (row: Row) => <Tag testID={`tag-${row.id}`} label={row.meta.tag} truncate /> },
            // 末列补满剩余宽度：标签列不在末尾，宽度就是给的 120
            { key: 'id', title: '编号' },
          ]}
          rows={rows()}
          loading={loading()}
          replacing={withReplacing() ? replacing() : undefined}
          onOpen={(row: Row) => opened.set(`打开 ${row.name}`)}
          rowActions={(row: Row) => [{ key: 'view', label: `看 ${row.name}`, run: () => opened.set(`操作 ${row.name}`) }]}
          inlineActions={1}
          sort={sort()}
          onSortChange={(next) => sort.set(next)}
          selection={{ actions: () => [] }}
          pager={{ page: 1, pageSize: 30, total: 30, onPage: () => {} }}
        />
      </View>
    </View>
  )
}

mount(RowSwap)
