import { Text, View, mount, signal } from 'nsh'
import { Button, CopyButton, Segmented } from 'nacre-ui'

mount(() => {
  const selection = signal<'all' | 'mine'>('all')
  const changes = signal(0)
  const text = signal('')
  return (
    <View class="flex-1 items-start gap-3 p-4 bg-background">
      <Segmented tabs testID="scope" accessibilityLabel="范围" value={selection()}
        options={[{ value: 'all', label: '全部' }, { value: 'mine', label: '我的' }]}
        onChange={(next) => { selection.set(next); changes.update((count) => count + 1) }} />
      <Text testID="changes">{changes()}</Text>
      <CopyButton value={text()} testID="copy" />
      <Button testID="toggle" onPress={() => text.set(text() ? '' : 'C123')}>切换复制内容</Button>
    </View>
  )
})
