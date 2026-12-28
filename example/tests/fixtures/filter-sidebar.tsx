import { View, mount, signal } from 'nsh'
import { FilterBar, SortMenu } from 'nacre-ui'
import type { FilterValues, QuerySort } from 'nacre-ui'

mount(() => {
  const values = signal<FilterValues>({ visibility: 'public' })
  const field = signal('all')
  const sort = signal<QuerySort | null>(null)
  return (
    <View class="flex-1 bg-background p-3">
      <View class="w-68">
        <FilterBar
          variant="collapsed"
          sidebar={{ searchField: 'all', placeholder: '搜索记录', summaryField: 'visibility' }}
          fields={[
            { key: 'all', label: '全部', type: 'text' },
            { key: 'name', label: '客户姓名', type: 'text' },
            { key: 'visibility', label: '可见范围', type: 'select', options: [{ value: 'public', label: '公开' }] },
          ]}
          values={values()} onChange={(next) => values.set(next)}
          keywordField={field()} onKeywordField={(key) => field.set(key)}
          controls={
            <SortMenu variant="icon" columns={[{ key: 'created', title: '创建时间' }]} sort={sort()} onChange={(next) => sort.set(next)} />
          }
        />
      </View>
    </View>
  )
})
