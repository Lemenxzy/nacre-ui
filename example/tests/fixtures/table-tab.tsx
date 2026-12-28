import { Storage, Text, View, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, ColumnSettingsButton, QueryTable } from 'nacre-ui'
import type { ColumnSettings } from 'nacre-ui'

/**
 * 一张表格前后各两个按钮：按 Tab 应该从头走到尾，按 Shift+Tab 应该从尾走到头。focused 记下焦点依次进了哪一块，did 记下打开、操作了哪一行。
 * storage 的 case 决定表格里有什么：行操作（加上「更多」就多到要收进「…」）、排序、列设置、追加失败（底栏有「重试」）、勾选；
 * 「整页」让方向键整页都归表格（工作台的记录页这样用）；「打开着」让第 3 行一直开着
 */
type Row = { id: string; name: string }
const rows: Row[] = Array.from({ length: 30 }, (_, i) => ({ id: `T${i + 1}`, name: `客户${i + 1}` }))
const focused = signal<string[]>([])
const did = signal('')
const kind = signal('')
void Storage.getItem('case').then((v) => kind.set(v ?? ''))

const Spot = (props: { name: string; children: JSX.Element }) => <View onFocusIn={() => focused.update((all) => [...all, props.name])}>{props.children}</View>
const Stop = (props: { name: string }) => <Spot name={props.name}><Button>{props.name}</Button></Spot>

function TableTab() {
  const has = (what: string) => kind().includes(what)
  const settings = signal<ColumnSettings>({})
  const failed = signal(true)
  return (
    <View testID="page" class="flex-1 gap-3 p-4 bg-background">
      <If when={kind()}>
        <Stop name="前1" />
        <Stop name="前2" />
        <Spot name="表">
          <View class="rounded-xl border border-border overflow-hidden" style={{ height: 300 }}>
            <QueryTable
              testID="table"
              columns={[{ key: 'id', title: '工单号', sortable: has('排序') }, { key: 'name', title: '客户' }]}
              rows={rows}
              sort={has('排序') ? null : undefined}
              onSortChange={has('排序') ? () => {} : undefined}
              onOpen={(row) => did.set(`打开 ${row.id}`)}
              arrowKeys={has('整页') ? 'page' : undefined}
              opened={has('打开着') ? 2 : undefined}
              selection={has('勾选') ? { actions: () => [] } : undefined}
              rowActions={has('行操作') ? (row) => ['明细', ...(has('更多') ? ['分配', '完结', '作废'] : [])].map((label) => ({ key: label, label, run: () => did.set(`${label} ${row.id}`) })) : undefined}
              inlineActions={has('行操作') ? 1 : undefined}
              loadMore={has('追加失败') ? { hasMore: true, failed: failed(), loading: !failed(), onLoadMore: () => { failed.set(false); did.set('重试') } } : undefined}
              headerAccessory={has('列设置') ? () => <ColumnSettingsButton variant="icon" columns={[{ key: 'id', title: '工单号' }, { key: 'name', title: '客户' }]} value={settings()} onChange={settings.set} onReset={() => settings.set({})} /> : undefined}
            />
          </View>
        </Spot>
        <Stop name="后1" />
        <Stop name="后2" />
      </If>
      <Text testID="focused">{focused().join(' ')}</Text>
      <Text testID="did">{did() || '没动作'}</Text>
    </View>
  )
}
mount(TableTab)
