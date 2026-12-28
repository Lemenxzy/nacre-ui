import { Text, View, mount, signal } from 'nsh'
import { Button, Drawer, DrawerHeader, TextField } from 'nacre-ui'

/** 抽屉里整块换内容：第 1 层只有按钮，第 2 层有输入框 */
const level = signal(1)
const note = signal('')

mount(() => (
  <View class="flex-1 bg-background">
    <Text testID="note">{note()}</Text>
    <Drawer testID="drawer" width={320} minWidth={280} room={800} level={level()} onDismiss={() => {}}>
      <DrawerHeader title={`第 ${level()} 层`} closeLabel="关闭" onClose={() => {}} />
      <View class="p-4 gap-2 items-start">
        <If when={level() === 2} else={<Button testID="next" onPress={() => level.set(2)}>下一层</Button>}>
          <TextField testID="field" accessibilityLabel="备注" class="w-40" value={note()} onChange={note.set} />
          <Button testID="back" onPress={() => level.set(1)}>上一层</Button>
        </If>
      </View>
    </Drawer>
  </View>
))
