import { Storage, Text, View, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, ContextMenuHost, Dialog, MediaViewer, ToastHost, TouchPageSheet, TouchSheet } from 'nacre-ui'

/** 手机上正在收起的对话框、底部弹层、看大图还接不接点按。内容给得高：收到一半时按钮还在屏幕里 */
const kind = signal('')
void Storage.getItem('case').then((value) => kind.set(value ?? ''))
const log = signal<string[]>([])
const note = (word: string) => log.update((all) => [...all, word])
const on = signal(false)
const close = () => {
  note('关')
  on.set(false)
}
const Yes = () => <Button testID="yes" onPress={() => { note('执行'); on.set(false) }}>执行</Button>
const Tall = () => <View class="p-4" style={{ height: 460 }}><Yes /></View>
const only = (name: string, body: () => JSX.Element) => <If when={kind() === name}>{body()}</If>

mount(() => (
  <View class="flex-1 bg-background p-4 pt-20 gap-3 items-start">
    <View testID="page" class="absolute inset-0" onPress={() => note('漏')} />
    <Button testID="go" onPress={() => on.set(true)}>打开</Button>
    {only('dialog', () => <Dialog open={on()} onClose={close} title="确定结束吗？" footer={<Yes />} />)}
    {only('sheet', () => <TouchSheet testID="sheet" title="选一个" open={on()} onClose={close} contentHeight={120}><Tall /></TouchSheet>)}
    {only('page', () => <TouchPageSheet testID="sheet" title="选一个" open={on()} onOpenChange={(next) => { if (!next) close() }}><Tall /></TouchPageSheet>)}
    {/* 手机上只有视频页有 ×，图是点一下关 */}
    {only('viewer', () => <MediaViewer items={[{ key: 'a', kind: 'video', src: 'https://example.invalid/a.mp4', title: '录像' }]} index={on() ? 0 : null} onIndexChange={() => {}} onClose={close} />)}
    <Text testID="log" class="text-body text-foreground">{log().join(' ')}</Text>
    <ContextMenuHost />
    <ToastHost />
  </View>
))
