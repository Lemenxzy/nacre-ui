import { View, mount, signal } from 'nsh'
import { SortMenu } from 'nacre-ui'
import type { QuerySort } from 'nacre-ui'

// SortMenu 换值不变宽：短字段「号」与长字段「最后更新时间」，方向钮在触发器右边
const sort = signal<QuerySort | null>({ key: 'id', direction: 'descending' })

mount(() => (
  <View class="flex-1 bg-background p-4 flex-row items-start">
    <SortMenu testID="sort" columns={[{ key: 'id', title: '号' }, { key: 'updated', title: '最后更新时间' }]} sort={sort()} onChange={(next) => sort.set(next)} />
  </View>
))
