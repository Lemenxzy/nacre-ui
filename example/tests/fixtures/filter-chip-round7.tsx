import { View, mount, signal } from 'nsh'
import { Combobox, FilterChip, Pager } from 'nacre-ui'
import type { FilterField, FilterRenderProps } from 'nacre-ui'
import { FilterCapsule } from '../../../src/filters/FilterPicker'

/**
 * 下拉对齐边界：
 * - 平铺的短名称树（字段名长、根只有 A / B）：280 里放得下，根节点从菜单左边排；
 * - 按层级缩进的分类（知识库写法）：第二层 13 个全角字，浮层按「文字 + 这一行行首」定宽，不截断；
 * - 被挤得比限宽还窄的芯片与胶囊：值截断时悬停看全文；
 * - 总页数很大、不知道总数的页脚：翻页段的宽带小数，每页条数的触发器仍落在整点
 */
const DEEP = [
  { value: 'root', label: '开户', depth: 0 },
  { value: 'mid', label: '资料', depth: 1 },
  { value: 'deep', label: '香港银行账户资料补充与核验', depth: 2 },
]
const depthOf = new Map(DEEP.map((o) => [o.value, o.depth]))
const leadingWidth = (value: string) => (depthOf.get(value) ?? 0) * 16

function DeepMenu(props: FilterRenderProps) {
  return (
    <Combobox
      testID="deep-options"
      options={DEEP.map((o) => ({ value: o.value, label: o.label }))}
      value={props.value ? [props.value] : []}
      onChange={(values) => props.setValue(values[0])}
      onDone={props.close}
      minWidth={props.width}
      leading={(value) => {
        const level = depthOf.get(value) ?? 0
        return level > 0 ? <View style={{ width: level * 16 - 8 }} /> : undefined
      }}
      leadingWidth={leadingWidth}
    />
  )
}

function Chip(props: { testID: string; field: FilterField; initial: string }) {
  const value = signal(props.initial)
  const open = signal(false)
  return (
    <FilterChip
      testID={props.testID}
      field={props.field}
      value={value()}
      open={open()}
      onOpenChange={(next) => open.set(next)}
      onChange={(next) => value.set(next ?? '')}
      onRemove={() => value.set('')}
    />
  )
}

function Capsule(props: { field: FilterField; initial: string }) {
  const value = signal(props.initial)
  const open = signal(false)
  return (
    <FilterCapsule
      field={props.field}
      value={value()}
      open={open()}
      onOpenChange={(next) => open.set(next)}
      onChange={(next) => value.set(next ?? '')}
      onRemove={() => value.set('')}
    />
  )
}

const SQUEEZED = [{ value: 'v', label: '等待客户补充材料' }]

mount(() => {
  const page = signal(1234)
  const size = signal(20)
  return (
    <View class="flex-1 p-4 gap-3 items-start">
      <Chip testID="flat" field={{ key: 'flat', label: 'Customer classification', type: 'tree', options: [{ value: 'A', label: 'A' }, { value: 'B', label: 'B' }] }} initial="A" />
      <Chip testID="deep" field={{ key: 'deep', label: '分类', type: 'select', options: DEEP, surface: 'menu', leadingWidth, render: (p) => <DeepMenu {...p} /> }} initial="" />
      {/* 外层比芯片限宽窄得多：值被挤到截断 */}
      <View class="w-28">
        <Chip testID="squeezed" field={{ key: 'squeezed', label: '状态', type: 'select', options: SQUEEZED }} initial="v" />
      </View>
      <View class="w-28">
        <Capsule field={{ key: 'capSqueezed', label: '状态', type: 'select', options: SQUEEZED }} initial="v" />
      </View>
      {/* 不知道总数：翻页段写「第 12 页」，宽带小数（真窗口 55.5），只取整范围那段时每页条数落在半点上 */}
      <View class="self-stretch">
        <Pager testID="unknown" page={12} pageSize={20} pageSizes={[20, 50]} hasNext onPage={() => {}} onPageSize={() => {}} />
      </View>
      <View class="self-stretch">
        <Pager testID="big" page={page()} pageSize={size()} pageSizes={[20, 50]} total={98_765_432} onPage={(next) => page.set(next)} onPageSize={(next) => size.set(next)} />
      </View>
    </View>
  )
})
