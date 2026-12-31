import { Text, View, mount, signal } from 'nsh'
import { Activity, Button, setUiLocale, setUiText, uiLocale } from 'nacre-ui'

const busy = signal(false), done = signal(false), pressed = signal(0)
// 无头读不到读屏播报，记下两颗按钮各自在什么时候取「完成」的文案
const spoken = signal('')
setUiText((key) => {
  if (key === 'ui.common.done') spoken.update((log) => log + uiLocale() + ' ')
  return undefined
})
const settle = (ok: boolean) => () => { busy.set(false); done.set(ok) }
// 从一整行数据里取值的：别的字段变了，这一行也会重来一遍
const row = signal({ busy: false, done: false, seen: 0 })
// 当场做完的，给成功了几次
const times = signal(0)
const shown = signal(true)
const far = signal({ busy: false, done: false })

mount(() => (
  <View class="flex-1 p-4 gap-3 bg-background">
    <View class="flex-row items-center gap-2">
      <Button testID="save" labelTestID="save-label" loading={busy()} done={done()} onPress={() => { pressed.update((n) => n + 1); done.set(false); busy.set(true) }}>保存设置</Button>
      <Button testID="upload" icon="download" loading={busy()} done={done()}>上传</Button>
      <Button testID="next">{`旁边 ${pressed()}`}</Button>
    </View>
    <View class="flex-row items-center gap-2">
      <Button testID="ok" onPress={settle(true)}>做完了</Button>
      <Button testID="fail" onPress={settle(false)}>没做成</Button>
      {/* 一打开就是做完的 */}
      <Button testID="already" labelTestID="already-label" done>早就做完</Button>
    </View>
    <View class="flex-row items-center gap-2">
      <Button testID="success" onPress={() => done.set(true)}>已成功</Button>
      <Button testID="finish" onPress={() => busy.set(false)}>停转</Button>
      <Button testID="again" onPress={() => busy.set(true)}>忘了重置</Button>
      <Button testID="locale" onPress={() => setUiLocale('en')}>英文</Button>
      <Text testID="spoken">{spoken()}</Text>
    </View>
    <View class="flex-row items-center gap-2">
      <Button testID="row" loading={row().busy} done={row().done}>一行数据</Button>
      <Button testID="row-ok" onPress={() => row.update((r) => ({ ...r, busy: false, done: true }))}>这行成了</Button>
      <Button testID="row-seen" onPress={() => row.update((r) => ({ ...r, seen: r.seen + 1 }))}>别的字段</Button>
      <Button testID="times" done={times()} onPress={() => times.update((n) => n + 1)}>再来一次</Button>
    </View>
    <View class="flex-row items-center gap-2">
      <Button testID="hide" onPress={() => shown.update((v) => !v)}>切走</Button>
      <Button testID="far-busy" onPress={() => far.set({ busy: true, done: false })}>那页在忙</Button>
      <Button testID="far-ok" onPress={() => far.set({ busy: false, done: true })}>那页成了</Button>
      <Activity active={shown()}><Button testID="paged" loading={far().busy} done={far().done}>别的页</Button></Activity>
    </View>
  </View>
))
