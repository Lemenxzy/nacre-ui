import { View, mount } from 'nsh'
import { TouchCascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const tree: CascaderNode[] = [{ value: 'fund', label: '资金', children: [{ value: 'in', label: '入金', children: [] }, { value: 'out', label: '出金', children: [] }] }]

mount(() => (
  <View class="flex-1 bg-background p-6 gap-4">
    <TouchCascader testID="field" label="问题分类" tree={tree} value={['fund', 'in']} onChange={() => {}} />
    <TouchCascader testID="ghost" variant="ghost" label="问题分类" tree={tree} value={['fund', 'in']} onChange={() => {}} />
    <TouchCascader testID="empty" label="处理结果" placeholder="请选择" tree={tree} value={[]} onChange={() => {}} />
    <TouchCascader testID="bare" label="来源渠道" tree={tree} value={[]} onChange={() => {}} />
  </View>
))
