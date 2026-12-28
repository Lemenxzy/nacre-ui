import { Text, View, mount, signal } from 'nsh'
import { AvatarCropper } from 'nacre-ui'

// 按确认就开始上传，一直传不完
mount(() => {
  const loading = signal(false)
  const submits = signal(0)
  const cancels = signal(0)
  return (
    <View class="flex-1 gap-2 p-2 bg-background">
      <Text>{`提交 ${submits()} 次`}</Text>
      <Text>{`取消 ${cancels()} 次`}</Text>
      <AvatarCropper testID="crop" src="data:image/png;base64,AAAA" title="裁剪头像" confirmLabel="使用" cancelLabel="取消" zoomLabel="缩放" areaLabel="拖动调整位置"
        loading={loading()} onCancel={() => cancels.update((n) => n + 1)} onConfirm={() => { submits.update((n) => n + 1); loading.set(true) }} />
    </View>
  )
})
