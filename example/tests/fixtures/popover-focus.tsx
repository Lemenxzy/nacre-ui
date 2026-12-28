import { Text, View, mount, signal } from 'nsh'
import type { InputRef } from 'nsh'
import { Button, Popover, TextField } from 'nacre-ui'

// 打开浮层后焦点进哪里、没给名字时叫什么
mount(() => {
  const opened = signal('')
  const at = signal('外面')
  const typed = signal('')
  let own: InputRef | undefined
  const set = (key: string) => (open: boolean) => opened.set(open ? key : '')
  return (
    <View class="flex-1 items-start gap-3 p-4 bg-background">
      <Text class="text-foreground">{`光标在${at()}`}</Text>
      <Popover testID="form" open={opened() === 'form'} onOpenChange={set('form')} trigger={<Button testID="form-trigger">加标签</Button>}>
        <View class="w-60 gap-2">
          <Button testID="form-clear">清空</Button>
          <TextField testID="form-name" accessibilityLabel="标签名" value={typed()} onChange={typed.set} onFocus={() => at.set('标签名')} />
        </View>
      </Popover>
      <Popover testID="locked" open={opened() === 'locked'} onOpenChange={set('locked')} trigger={<Button testID="locked-trigger">写备注</Button>}>
        <View class="w-60 gap-2">
          <TextField accessibilityLabel="编号" value="H1024" readOnly onFocus={() => at.set('编号')} />
          <TextField accessibilityLabel="渠道" value="电话" disabled onFocus={() => at.set('渠道')} />
          <TextField accessibilityLabel="备注" onFocus={() => at.set('备注')} />
        </View>
      </Popover>
      {/* 内容自己拿焦点的两种写法 */}
      <Popover testID="auto" open={opened() === 'auto'} onOpenChange={set('auto')} trigger={<Button testID="auto-trigger">改名</Button>}>
        <TextField accessibilityLabel="新名字" autoFocus value={typed()} onChange={typed.set} />
      </Popover>
      <Popover testID="own" open={opened() === 'own'} onOpenChange={set('own')} onOpen={() => own?.focus()} trigger={<Button testID="own-trigger">找标签</Button>}>
        <TextField accessibilityLabel="关键词" inputRef={(node) => (own = node)} value={typed()} onChange={typed.set} />
      </Popover>
      <Button testID="wipe" onPress={() => typed.set('')}>清掉打的字</Button>
      <Text class="text-foreground">{`打了「${typed()}」`}</Text>
    </View>
  )
})
