import { View, mount, setTheme } from 'nsh'
import type { Theme } from 'nsh'
import { Button, ChoiceChip, ColumnChart, CommandTrigger, DEFAULT_SEED, FilterChip, IconButton, LineChart, SearchField, Segmented, Switch, Tag, TextField, TOUCH, structureTokens, touchStructureTokens } from 'nacre-ui'
import theme from 'nacre-ui/theme.json'

function apply(square: boolean) {
  const seed = square ? { ...DEFAULT_SEED, radius: 'none' as const } : DEFAULT_SEED
  const tokens = TOUCH ? touchStructureTokens(seed) : structureTokens(seed)
  setTheme({ cssVars: { ...theme.cssVars, theme: { ...theme.cssVars.theme, ...tokens } } } as Theme)
}

mount(() => {
  if (TOUCH) apply(false)
  return (
    <View class="flex-1 gap-3 p-4">
      <SearchField testID="search" value="" onChange={() => {}} />
      <TextField testID="note" accessibilityLabel="备注" multiline rows={2} />
      <TextField testID="message" accessibilityLabel="消息" multiline size="md" rows={2} />
      <CommandTrigger testID="command" label="查找命令" onPress={() => {}} />
      <LineChart testID="line" class="h-40" labels={['周一', '周二']} max={10}
        accessibilityLabel="工单量" describe={i => i === 0 ? '周一 0 件' : '周二 10 件'}
        series={[{ key: 'tickets', label: '工单', values: [0, 10] }]} formatValue={v => v + '件'} />
      <View class="flex-row items-center gap-3">
        <Button testID="button" onPress={() => apply(true)}>直角</Button>
        <IconButton testID="icon" label="还原" icon="undo" onPress={() => apply(false)} />
        <ChoiceChip testID="choice" label="全部" checked onChange={() => {}} />
        <Switch testID="switch" accessibilityLabel="提醒" checked onChange={() => {}} />
      </View>
      <View class="w-[180px] h-16 flex-row">
        <ColumnChart testID="columns" data={Array.from({ length: 24 }, (_, i) => ({ key: String(i), label: String(i), value: i + 1 }))} describe={d => d.label} accessibilityLabel="每小时会话" />
      </View>
      <View class="flex-row items-center gap-3">
        <Tag label="状态" testID="tag" onPress={() => {}} />
        <FilterChip testID="filter" field={{ key: 'name', type: 'text', label: '姓名' }} value="" open={false}
          onOpenChange={() => {}} onChange={() => {}} onRemove={() => {}} />
        <Segmented testID="range" value="week" options={[{ value: 'week', label: '周' }, { value: 'month', label: '月' }]} onChange={() => {}} />
      </View>
    </View>
  )
})
