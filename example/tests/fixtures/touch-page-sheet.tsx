import { Text, View, mount, signal } from 'nsh'
import { Button, TextField, TouchPageSheet } from 'nacre-ui'

// 带顶栏的表单弹层：iOS 是系统弹层与系统顶栏，android 是组件库面板；两端同一份代码
const open = signal(false)
const note = signal('')
const saved = signal('')
mount(() => (
  <View class="p-4 gap-3 flex-1 bg-background">
    <Button testID="open-note" onPress={() => { note.set(''); open.set(true) }}>open</Button>
    <Text testID="saved-note">{saved()}</Text>
    <TouchPageSheet
      testID="note-sheet"
      open={open()}
      onOpenChange={(next) => open.set(next)}
      title="备注"
      left={{ label: '取消', testID: 'note-cancel', onPress: () => open.set(false) }}
      right={{ label: '完成', testID: 'note-done', primary: true, disabled: note().trim() === '', onPress: () => { saved.set(note()); open.set(false) } }}
    >
      <View class="pt-2 px-4">
        <TextField testID="note-input" multiline height={96} accessibilityLabel="备注" value={note()} onChange={(v) => note.set(v)} />
      </View>
    </TouchPageSheet>
  </View>
))
