import { Text, View, mount, setTheme } from 'nsh'
import type { Theme } from 'nsh'
import { RecordDisclosure, TEXT_SIZE, touchStructureTokens } from 'nacre-ui'
import theme from 'nacre-ui/theme.json'

mount(() => {
  setTheme({ cssVars: { ...theme.cssVars, theme: { ...theme.cssVars.theme, ...touchStructureTokens() } } } as Theme)
  return (
    <View class="flex-1 p-4 gap-4">
      <RecordDisclosure
        title={[{ text: '12-09 18:05', testID: 'part-time' }, { text: '呼入', testID: 'part-kind' }, { text: '香港热线（港股开户与转仓专线）', testID: 'part-line' }]}
        status={<Text>已接通</Text>}
        meta="林佳怡"
        expanded={false}
        onToggle={() => {}}
      />
      {/* 不受约束时的原宽，作对照 */}
      <View class="self-start"><Text testID="ref-time" class={TEXT_SIZE.small}>12-09 18:05</Text></View>
      <View class="self-start"><Text testID="ref-kind" class={TEXT_SIZE.small}>呼入</Text></View>
    </View>
  )
})
