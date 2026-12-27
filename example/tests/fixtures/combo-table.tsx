import { Text, View, mount } from 'nsh'
import { ComboChart } from 'nacre-ui'

/** 又窄又矮、16 个系列：读数和图例合成一张表，在表里滚动 */
mount(() => (
  <View class="flex-1 bg-card p-3 gap-2">
    <ComboChart
      testID="t"
      class="h-56 w-60"
      labels={['N1', 'N2', 'N3', 'N4', 'N5']}
      series={Array.from({ length: 16 }, (_, i) => ({ key: `s${i}`, label: `分类 ${i}`, mark: 'line' as const, values: [10, 12, 14, 16, 18].map((v) => v + i) }))}
      accessibilityLabel="表格"
    />
    <Text testID="outside">图的外面</Text>
  </View>
))
