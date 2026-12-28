import { View, mount, signal } from 'nsh'
import { MediaButton } from 'nacre-ui'

// 选中框和焦点环只裁掉画面的边：画面自己的位置和大小不能变
function MediaCropFixture() {
  const selected = signal(false)
  return (
    <View class="flex-1 flex-row items-start gap-3 bg-background p-3">
      <MediaButton testID="thumb" label="合同.png" width={72} height={48} selected={selected()} onPress={() => selected.set(true)}>
        <View testID="picture" class="flex-1 bg-primary" />
      </MediaButton>
    </View>
  )
}

mount(MediaCropFixture)
