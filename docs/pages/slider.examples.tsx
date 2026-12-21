import { Text, View, signal } from 'nsh'
import { Slider, TEXT_SIZE } from 'nacre-ui'
import { tx } from '../i18n'

export function SliderUsage() {
  const progress = signal(40)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <View class="w-65 max-w-full">
        <Slider label={tx('进度', 'Progress', '進捗', '進度')} value={progress()} max={100} onChange={(value) => progress.set(value)} />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{String(progress())}</Text>
    </View>
  )
}

const DURATION = 185
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export function SliderSeek() {
  const dragging = signal(12)
  const playing = signal(12)
  return (
    <View class="w-75 max-w-full gap-1">
      <Slider
        label={tx('通话录音', 'Call recording', '通話録音', '通話錄音')}
        value={dragging()}
        max={DURATION}
        onChange={(value) => dragging.set(value)}
        onChangeEnd={(value) => playing.set(value)}
      />
      <View class="flex-row justify-between">
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`${clock(dragging())} / ${clock(DURATION)}`}</Text>
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`${tx('播放位置', 'Playback position', '再生位置', '播放位置')} ${clock(playing())}`}</Text>
      </View>
    </View>
  )
}

export function SliderStep() {
  const volume = signal(60)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <View class="w-50 max-w-full">
        <Slider label={tx('提示音音量', 'Alert volume', '通知音の音量', '提示音音量')} value={volume()} min={0} max={100} step={10} onChange={(value) => volume.set(value)} />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`${volume()}%`}</Text>
    </View>
  )
}

export function SliderDisabled() {
  return (
    <View class="w-65 max-w-full">
      <Slider label={tx('禁用', 'Disabled', '無効', '停用')} value={30} max={100} disabled />
    </View>
  )
}
