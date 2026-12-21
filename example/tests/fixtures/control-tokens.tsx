import { View, mount, setTheme, signal } from 'nsh'
import type { Theme } from 'nsh'
import { Button, ChoiceChip, ComboboxPopover, Field, FormActions, IconBadge, IconButton, TimeField, SearchField, Segmented, SelectMenu, SelectTrigger, Switch, Tag, TextField, TOUCH, touchStructureTokens } from 'nacre-ui'
import theme from 'nacre-ui/theme.json'

function apply(height: number, inset: number, gap = 6) {
  setTheme({ cssVars: { ...theme.cssVars, theme: {
    ...theme.cssVars.theme, ...(TOUCH ? touchStructureTokens() : {}),
    'control-gap-sm': `${gap}px`,
    'control-h-md': `${height + 4}px`, 'menu-item-h': TOUCH ? '44px' : `${height}px`,
    'control-h-sm': `${height}px`, 'field-px-sm': `${inset}px`, 'field-inset-sm': `${inset - 1}px`,
  } } } as Theme)
}

const options = [{ value: 'one', label: '设计' }, { value: 'two', label: '开发' }]

mount(() => {
  const current = signal('one')
  const enabled = signal(true)
  const query = signal('')
  return (
    <View class="flex-1 gap-3 p-4">
      <View class="flex-row gap-3 items-center">
        <Button testID="grow" onPress={() => apply(44, 24)}>放大</Button>
        <Button testID="shrink" onPress={() => apply(36, 6, 2)}>缩小</Button>
        <IconButton testID="icon" label="切换" icon="check" onPress={() => enabled.set(!enabled())} />
        <Switch testID="switch" checked={enabled()} accessibilityLabel="通知" onChange={enabled.set} />
      </View>
      <View class="flex-row gap-3 items-center">
        <IconBadge testID="badge" icon="check" label="验证通过" />
        <ChoiceChip testID="chip" checked={enabled()} label="启用" onChange={enabled.set} />
        <TimeField testID="clock" value="09:30" accessibilityLabel="开始时间" onChange={() => {}} />
      </View>
      <Segmented testID="range" fill value={current()} options={options} onChange={current.set} />
      <View testID="title-field"><Field label="标题"><TextField testID="single" accessibilityLabel="标题" /></Field></View>
      <TextField testID="multi" accessibilityLabel="正文" multiline rows={2} />
      <View testID="search-box">
        <SearchField testID="search" value={query()} onChange={query.set} />
      </View>
      <SelectMenu testID="team" block searchable accessibilityLabel="团队"
        options={options} value={current()} onChange={current.set}
        trigger={<SelectTrigger testID="team-field" valueTestID="team-value" block
          value={options.find(option => option.value === current())?.label} accessibilityLabel="团队" />} />
      <ComboboxPopover testID="combo" title="部门" options={options} value={[current()]}
        onChange={values => current.set(values[0])} searchable
        trigger={<SelectTrigger testID="combo-field" valueTestID="combo-value" class="w-60"
          value={options.find(option => option.value === current())?.label} accessibilityLabel="部门" />} />
      <View class="flex-row items-center gap-3">
        <Button testID="spacing" onPress={() => apply(44, 24, 12)}>加宽间距</Button>
        <Tag testID="tag" icon="check" label="已验证" />
      </View>
      <FormActions size="sm" submitTestID="save" cancelTestID="cancel" onSubmit={() => {}} onCancel={() => {}} />
    </View>
  )
})
