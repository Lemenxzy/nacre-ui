import { View, mount, signal } from 'nsh'
import { FilterPicker } from '../../../src/filters/FilterPicker'
import type { FilterField, FilterValues } from 'nacre-ui'

const FIELDS: FilterField[] = [
  { key: 'valid', label: '是否有效', type: 'select', options: [{ value: 'true', label: '是' }, { value: 'false', label: '否' }] },
  {
    key: 'line',
    label: '呼入号码',
    type: 'multi',
    options: [
      { value: 'a', label: '香港客服热线（+852 2300 1234）' },
      { value: 'b', label: '新加坡客服热线（+65 6123 4567）' },
    ],
  },
  { key: 'created', label: '创建时间', type: 'dateRange' },
  { key: 'category', label: '咨询分类', type: 'tree', options: [{ value: 'fund', label: '出入金' }, { value: 'fund-in', label: '入金', parent: 'fund' }] },
]

/** 「筛选 → 选字段」的第二步按内容定宽：短选项（是 / 否）、长选项、日期（内容卡，仍 300）、树形（铺满 300） */
mount(() => {
  const values = signal<FilterValues>({})
  const count = () => Object.values(values()).filter(Boolean).length
  const onValue = (key: string, value: string | undefined) => {
    const next = { ...values() }
    if (value) next[key] = value
    else delete next[key]
    values.set(next)
  }
  return (
    <View class="flex-1 bg-background p-6 items-start gap-6">
      <FilterPicker fields={FIELDS} values={values()} count={count()} onValue={onValue} />
      {/* 贴窗口右缘的那一个：右边只剩约 200（介于 120 与整宽 302 之间），放不下整宽就改右沿对齐 */}
      <View class="self-stretch flex-row justify-end pr-[130px]">
        <FilterPicker testID="filter-menu-right" fields={FIELDS} values={values()} count={count()} onValue={onValue} />
      </View>
    </View>
  )
})
