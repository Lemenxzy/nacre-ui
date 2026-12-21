import { Text, View, mount, signal } from 'nsh'
import { Button, CommandPalette } from 'nacre-ui'
import type { CommandPaletteItem } from 'nacre-ui'

mount(() => {
  const open = signal(true)
  const items = signal<CommandPaletteItem[]>([
    { id: 'first', label: '甲' }, { id: 'second', label: '乙' },
    { id: 'removed', label: '即将移除' }, { id: 'disabled', label: '即将禁用' },
  ])
  const selected = signal<string[]>([])
  return (
    <View>
      <Button testID="open" onPress={() => open.set(true)}>打开</Button>
      <Text>{`执行：${selected().join(',')}`}</Text>
      <CommandPalette
        testID="pending"
        open={open()}
        items={items()}
        shouldFilter={false}
        renderPreview={(item, select) => <Button testID={`preview-${item.id}`} onPress={select}>查看</Button>}
        resolveSelection={(item) => {
          if (item.id === 'removed') setTimeout(() => items.update((rows) => rows.filter((r) => r.id !== item.id)), 100)
          if (item.id === 'disabled') setTimeout(() => items.update((rows) => rows.map((r) => r.id === item.id ? { ...r, disabled: true } : r)), 100)
          return new Promise((resolve) => setTimeout(() => resolve(item), 400))
        }}
        onClose={() => open.set(false)}
        onSelect={(item) => selected.update((ids) => [...ids, item.id])}
      />
    </View>
  )
})
