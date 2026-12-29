import { Text, View, host, keymap, mount, signal } from 'nsh'
import { Slider, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { SliderMark } from 'nacre-ui'

/**
 * 一段 100 秒的录音，把手能走 300：一秒 3 个点，两头各另留半个把手。标记和初始值由用例给。
 * `bare` 连 marks 都不给。`player`：照录音条的接法，值是播放位置取整，不接 onChange，松手和按标记都在回调里跳，按标记往前多退 2 秒；`plain` 不给 onMarkPress；`still` 一个回调都不给；`slow` 按标记只在 onMarkPress 里跳，100 毫秒后才到，提前 2 秒，`after` 改成落在标记后面几秒；`stuck` 按了标记没跳成；`edge` 滑条从屏幕左边通到右边；`draft` 用 onChange 记「正在拖到哪」，滑条先显示它，跳转以后清掉；`trace` 把每一次 onChange 也写进记录
 */
const params = host.params as { marks?: SliderMark[]; value?: number; disabled?: boolean; late?: boolean; player?: boolean; plain?: boolean; bare?: boolean; still?: boolean; slow?: boolean; after?: number; stuck?: boolean; edge?: boolean; draft?: boolean; trace?: boolean }
const value = signal(params.value ?? 10)
const marks = signal<SliderMark[]>(params.late ? [] : params.marks ?? [])
const log = signal('-')
const say = (what: string) => log.set(log() === '-' ? what : `${log()} ${what}`)
const seek = (to: number) => {
  value.set(to)
  say(`跳${to}`)
}

const late = (mark: SliderMark) => {
  say(`按${mark.key}`)
  if (!params.stuck) setTimeout(() => value.set(mark.value + (params.after ?? -2)), 100)
}

const dragging = signal<number>()
const land = (to: number) => {
  seek(to)
  dragging.set(undefined)
}
const plain = (next: number) => {
  if (params.trace) say(`改${next}`)
  value.set(next)
}

// 不经滑条跳开：点了转写里的一句。用按键触发，焦点还在滑条上
keymap.bind('f2', () => value.set(5))
// 跳到前面一点点，还没到标记
keymap.bind('f4', () => value.set(4))
// 又播了 8 秒
keymap.bind('f5', () => value.update((now) => now + 8))
// 跨段跳转：下一段还在加载时先报段首，加载完才到位
keymap.bind('f3', () => {
  const at = value()
  value.set(at - 8)
  setTimeout(() => value.set(at), 30)
})

mount(() => (
  <View class="flex-1 bg-background py-20 gap-4" classList={{ 'px-10': !params.edge }}>
    <View style={{ width: params.edge ? '100%' : TOUCH ? 324 : 314 }}>
      <If
        when={params.player || params.slow || params.stuck}
        else={params.draft ? (
          <Slider testID="bar" accessibilityLabel="录音进度" max={100} value={dragging() ?? value()} marks={marks()} onChange={(next) => dragging.set(next)} onChangeEnd={land} onMarkPress={(mark) => land(mark.value)} />
        ) : (
          <Slider testID="bar" accessibilityLabel="录音进度" max={100} value={value()} disabled={params.disabled} marks={params.bare ? undefined : marks()}
            onChange={params.still ? undefined : plain} onChangeEnd={params.still ? undefined : (next) => say(`到${next}`)}
            onMarkPress={params.plain || params.still ? undefined : (mark) => say(`按${mark.key}`)} />
        )}
      >
        <Slider testID="bar" accessibilityLabel="录音进度" max={100} value={Math.floor(value())} marks={marks()} onChangeEnd={seek} onMarkPress={params.slow || params.stuck ? late : (mark) => seek(mark.value - 2)} />
      </If>
    </View>
    <Text testID="log" class={TEXT_SIZE.small}>{log()}</Text>
    <Text testID="value" class={TEXT_SIZE.small}>{String(value())}</Text>
    <Text testID="load" class={TEXT_SIZE.small} onPress={() => marks.set(params.marks ?? [])}>标记来了</Text>
  </View>
))
