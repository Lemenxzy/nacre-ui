import { Text, View, effect, mount, setTheme, signal } from 'nsh'
import { Button, FilterChip, Tag } from 'nacre-ui'
import base from '../../../theme.json'
import { SKINS } from '../color'

const names = Object.keys(SKINS)
const at = signal(0)
const TONES = ['neutral', 'quiet', 'success', 'warning', 'destructive', 'info', 'brand'] as const

mount(() => {
  effect(() => {
    const { light, dark } = SKINS[names[at()]]
    setTheme({ cssVars: { theme: base.cssVars.theme, light, dark } } as Parameters<typeof setTheme>[0])
  })
  return (
    <View class="flex-1 p-4 gap-4 items-start bg-background">
      <Text testID="skin">{names[at()]}</Text>
      <Button testID="next" onPress={() => at.set((at() + 1) % names.length)}>next</Button>
      <View class="flex-row gap-2">
        <Button testID="ink" size="xs" variant="ghost" ink="brand" onPress={() => {}}>编辑</Button>
        <Button testID="ink-open" size="xs" variant="ghost" ink="brand" pressed onPress={() => {}}>编辑</Button>
        <Button testID="ink-off" size="xs" variant="ghost" ink="brand" disabled onPress={() => {}}>编辑</Button>
        <Button testID="ink-danger" size="xs" variant="ghost" ink="brand" tone="destructive" onPress={() => {}}>编辑</Button>
        <Button testID="plain" size="xs" variant="ghost" onPress={() => {}}>编辑</Button>
      </View>
      {['', '开户'].map((value) => (
        <FilterChip testID={value ? 'chip-on' : 'chip-off'} field={{ key: 'kind', label: '类型', type: 'text' }} value={value} open={false} onOpenChange={() => {}} onChange={() => {}} onRemove={() => {}} />
      ))}
      {(['status', 'level', 'category'] as const).map((variant) => (
        <View class="flex-row gap-2">
          {TONES.map((tone) => <Tag testID={`${variant}-${tone}`} size="md" variant={variant} tone={tone} label="标签" />)}
        </View>
      ))}
    </View>
  )
})
