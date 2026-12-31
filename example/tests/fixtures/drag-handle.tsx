import { Text, View, mount, signal } from 'nsh'
import { DragHandle, Icon } from 'nacre-ui'

const starts = signal(0)
mount(() => (
  <View class="p-6 gap-4 flex-1 items-start bg-background">
    <View testID="frame">
      <DragHandle testID="handle" label="拖动面板" dragging={false} onDragStart={() => starts.set(starts() + 1)} onDragMove={() => {}} onDragEnd={() => {}}>
        <Icon name="more" size={14} />
      </DragHandle>
    </View>
    <Text testID="starts">{String(starts())}</Text>
  </View>
))
