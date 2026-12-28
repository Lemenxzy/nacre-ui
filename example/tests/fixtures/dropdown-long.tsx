import { View, mount, signal } from 'nsh'
import { Cascader, ComboboxPopover, SelectMenu, SelectTrigger } from 'nacre-ui'

// 最长的一项 23 个字，13 号字 299 宽，比触发器和原先 320 的封顶都长
const LONG = '欧阳晓晴（香港机构客户服务部，高净值专属通道）'
const AGENTS = [
  { value: 'a', label: '林嘉怡', group: '一线' },
  { value: 'b', label: '陈智源', group: '一线' },
  { value: 'c', label: '周可欣', group: '二线' },
  { value: 'long', label: LONG, group: '二线' },
]
const MANY = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: `${(i + 1) * 10} 条` }))
const TREE = [
  {
    value: 'fund',
    label: '资金与账户',
    children: [
      { value: 'in', label: '入金', children: [] },
      { value: 'out', label: '出金一直没有到账，客户要求加急处理', children: [] },
    ],
  },
  ...Array.from({ length: 11 }, (_, i) => ({ value: `t${i + 1}`, label: `分类 ${i + 1}`, children: [] })),
]

const agent = signal('a')
const count = signal('1')
const path = signal<string[]>([])

mount(() => (
  <View class="flex-1 p-6 gap-4 items-start">
    <SelectMenu
      testID="long"
      accessibilityLabel="坐席"
      options={AGENTS}
      value={agent()}
      onChange={(value) => agent.set(value)}
      trigger={<SelectTrigger class="w-48" accessibilityLabel="坐席" value={AGENTS.find((o) => o.value === agent())?.label} />}
    />
    <View class="w-60">
      <SelectMenu
        block
        testID="block"
        accessibilityLabel="负责人"
        options={AGENTS}
        value={agent()}
        onChange={(value) => agent.set(value)}
        trigger={<SelectTrigger block accessibilityLabel="负责人" value={AGENTS.find((o) => o.value === agent())?.label} />}
      />
    </View>
    <ComboboxPopover
      testID="popover"
      title="坐席"
      options={AGENTS}
      value={[agent()]}
      onChange={(values) => agent.set(values[0])}
      trigger={<SelectTrigger class="w-48" accessibilityLabel="坐席" value={AGENTS.find((o) => o.value === agent())?.label} testID="popover-trigger" />}
    />
    <View class="flex-row gap-4">
      <SelectMenu
        testID="many"
        accessibilityLabel="条数"
        searchable={false}
        options={MANY}
        value={count()}
        onChange={(value) => count.set(value)}
        trigger={<SelectTrigger class="w-32" accessibilityLabel="条数" value={MANY.find((o) => o.value === count())?.label} />}
      />
      <ComboboxPopover
        testID="many-popover"
        title="条数"
        options={MANY}
        value={[count()]}
        onChange={(values) => count.set(values[0])}
        trigger={<SelectTrigger class="w-48" accessibilityLabel="条数" value={MANY.find((o) => o.value === count())?.label} testID="many-popover-trigger" />}
      />
    </View>
    <View class="w-60">
      <Cascader testID="tree" label="分类" tree={TREE} value={path()} onChange={(next) => path.set(next)} placeholder="请选择分类" />
    </View>
    <Cascader testID="ghost" variant="ghost" label="分类" tree={TREE} value={path()} onChange={(next) => path.set(next)} placeholder="请选择分类" />
    <View class="self-stretch flex-row justify-end">
      <SelectMenu
        testID="right"
        accessibilityLabel="坐席"
        options={AGENTS}
        value={agent()}
        onChange={(value) => agent.set(value)}
        trigger={<SelectTrigger class="w-24" accessibilityLabel="坐席" value={AGENTS.find((o) => o.value === agent())?.label} />}
      />
    </View>
  </View>
))
