import { Text, View, mount, signal } from 'nsh'
import { AvatarCropper } from 'nacre-ui'
import type { CropRect } from 'nacre-ui'

// 裁剪框一直开着，按确认报出这时裁的是哪一块。无头测试不加载图片，读不到尺寸时按正方形处理，正好也能看「图片打不开」
mount(() => {
  const result = signal<CropRect | null>(null)
  return (
    <View class="flex-1 gap-2 p-2 bg-background">
      <Text>{result() ? `左 ${result()!.x}` : '还没出结果'}</Text>
      <AvatarCropper testID="crop" src="data:image/png;base64,AAAA" title="裁剪头像" confirmLabel="使用" cancelLabel="取消" zoomLabel="缩放" areaLabel="拖动调整位置"
        onCancel={() => {}} onConfirm={(crop) => result.set(crop)} />
    </View>
  )
})
