import { Text, View, mount, signal } from 'nsh'
import { Button, ScrollArea, TextField } from 'nacre-ui'

mount(() => {
  const fade = signal(false)
  const stop = signal(true)
  const plainHeight = signal(0)
  const fadeHeight = signal(0)
  return (
    <View>
      <ScrollArea fade={fade()} class={fade() ? 'h-28' : 'h-24'} onLayout={(e) => fadeHeight.set(e.bounds.size.height)}>
        <TextField testID="draft" accessibilityLabel="草稿" />
      </ScrollArea>
      <ScrollArea class={fade() ? 'h-10' : 'h-8'} onLayout={(e) => plainHeight.set(e.bounds.size.height)}>
        <Text>正文</Text>
      </ScrollArea>
      <ScrollArea focusable={stop()} accessibilityLabel="备注" class="h-12">
        <TextField testID="note" accessibilityLabel="备注" />
      </ScrollArea>
      <Button testID="toggle-stop" onPress={() => stop.update((v) => !v)}>切换能不能停</Button>
      <Button testID="toggle-fade" onPress={() => fade.update((v) => !v)}>切换渐隐</Button>
      <Text testID="heights">{`${plainHeight()} / ${fadeHeight()}`}</Text>
    </View>
  )
})
