import { View, mount, signal } from 'nsh'
import { FilterBar } from 'nacre-ui'
import type { FilterValues } from 'nacre-ui'

mount(() => {
  const values = signal<FilterValues>({})
  const field = signal('name')
  return (
    <View class="flex-1 bg-background p-3">
      <FilterBar
        mode="collapsed"
        fields={[{ key: 'name', label: '名称', type: 'text' }]}
        values={values()} onChange={(next) => values.set(next)}
        keywordField={field()} onKeywordField={(key) => field.set(key)}
      />
    </View>
  )
})
