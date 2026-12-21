import { Text, View, mount, signal } from 'nsh'
import { FilterChip } from 'nacre-ui'
import type { FilterField } from 'nacre-ui'
import { readableWidthScans } from '../../../src/dropdownFit'

/** 字段 getter 每次新建选项数组（知识库分类按树展开的写法），100 项：开合一次扫选项估宽的次数要是常数 */
const manyField = (): FilterField => ({
  key: 'many',
  label: '分类',
  type: 'select',
  options: Array.from({ length: 100 }, (_, i) => ({ value: `o${i}`, label: `分类 ${i}` })),
})

mount(() => {
  const value = signal('o1')
  const open = signal(false)
  const scans = signal(0)
  // 不靠按钮读：点浮层外面会关掉浮层
  setInterval(() => scans.set(readableWidthScans()), 50)
  return (
    <View class="flex-1 p-4 gap-3">
      {/* 贴着窗口右缘（同知识库右栏）：右边放不下，要问收窄下限、估选项宽 */}
      <View class="flex-row justify-end">
        <FilterChip
          testID="many"
          field={manyField()}
          value={value()}
          open={open()}
          onOpenChange={(next) => open.set(next)}
          onChange={(next) => value.set(next ?? '')}
          onRemove={() => value.set('')}
        />
      </View>
      <Text>{`scans ${scans()}`}</Text>
    </View>
  )
})
