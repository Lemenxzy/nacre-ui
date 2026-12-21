import { View, mount } from 'nsh'
import { Combobox } from 'nacre-ui'

/** 按层级缩进的分类菜单（知识库分类的写法）：宽 240，行区 216，文字可用 192 − 行首宽 */
const OPTIONS = [
  { value: 'root', label: '根分类名称很长很长很长很长很', depth: 0 },
  { value: 'mid', label: '一级分类', depth: 1 },
  { value: 'deep', label: '二级分类名称很长很长很长X', depth: 2 },
]
const depth = new Map(OPTIONS.map((o) => [o.value, o.depth]))

mount(() => (
  <View class="flex-1 p-4 items-start">
    <Combobox
      testID="leading-tip"
      options={OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
      value={[]}
      onChange={() => {}}
      onDone={() => {}}
      searchable={false}
      minWidth={240}
      leading={(value) => {
        const level = depth.get(value) ?? 0
        return level > 0 ? <View style={{ width: level * 16 - 8 }} /> : undefined
      }}
      leadingWidth={(value) => (depth.get(value) ?? 0) * 16}
    />
  </View>
))
