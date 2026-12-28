import { View, mount, signal } from 'nsh'
import { Dialog } from 'nsh/base'
import { Button, ToastHost, ToastLayer, toast } from 'nacre-ui'
import { applyInitialLocale } from '../../gallery/lang'

applyInitialLocale('zh-CN')

/** 页面上挂着 ToastHost；另有一个应用自己用 nsh/base 搭的弹层，里面放了 ToastLayer */
const open = signal(false)
let sent = 0
const say = () => {
  sent += 1
  toast.show({ message: `第 ${sent} 条` })
}
mount(() => (
  <View class="flex-1 bg-background">
    <View class="pt-60 p-4 gap-2 items-start">
      <Button testID="say" onPress={say}>提示</Button>
      <Button testID="say-later" onPress={() => setTimeout(say, 300)}>稍后提示</Button>
      <Button testID="fail" onPress={() => toast.show({ tone: 'destructive', message: '发送失败' })}>发送</Button>
      <Button testID="fail-long" onPress={() => toast.show({ tone: 'destructive', message: '转接失败', description: '港股开户组今天的接待已满，明天 9:00 恢复', action: { label: '重试', onPress: () => {} } })}>转接</Button>
      <Button testID="open-layer" onPress={() => open.set(true)}>打开</Button>
    </View>
    <Dialog open={open()} animation="none" accessibilityLabel="编辑资料" onOpenChange={(next) => open.set(next.open)} class="absolute inset-0">
      <View testID="layer" class="absolute inset-0 pt-60 p-4 gap-2 items-start bg-background">
        <Button testID="layer-fail" onPress={() => toast.show({ tone: 'destructive', message: '保存失败' })}>保存</Button>
        <Button testID="layer-close" onPress={() => open.set(false)}>关闭</Button>
        <ToastLayer open={open()} />
      </View>
    </Dialog>
    <ToastHost />
  </View>
))
