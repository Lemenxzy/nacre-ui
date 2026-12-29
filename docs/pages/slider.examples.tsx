import { Text, View, signal } from 'nsh'
import { ListBox, ListRow, Slider, TEXT_SIZE, joinText } from 'nacre-ui'
import type { SliderMark } from 'nacre-ui'
import { tx } from '../i18n'
import { StateGrid } from '../StateGrid'

export function SliderUsage() {
  const progress = signal(40)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <View class="w-65 max-w-full">
        <Slider accessibilityLabel={tx('进度', 'Progress', '進捗', '進度')} value={progress()} max={100} onChange={(value) => progress.set(value)} />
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
        accessibilityLabel={tx('通话录音', 'Call recording', '通話録音', '通話錄音')}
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

/** 录音里命中的几处：拖动时只跟着显示，松手、按标记、点清单里的一行都走同一个 seek，跳过去接着播 */
export function SliderMarks() {
  const dragging = signal(12)
  const playing = signal(12)
  const seek = (seconds: number) => {
    dragging.set(seconds)
    playing.set(seconds)
  }
  const mark = (key: string, value: number, tone: SliderMark['tone'], name: string): SliderMark => ({ key, value, tone, label: joinText([name, clock(value)]) })
  const marks = [
    mark('identity', 38, 'destructive', tx('未核实身份', 'Identity not verified', '本人確認なし', '未核實身份')),
    mark('speed', 96, 'warning', tx('语速过快', 'Speaking too fast', '話すのが速い', '語速過快')),
    mark('fee', 141, 'neutral', tx('提到费用', 'Fees mentioned', '手数料に言及', '提到費用')),
  ]
  return (
    <View class="w-75 max-w-full gap-1">
      <Slider
        testID="slider-marks"
        accessibilityLabel={tx('质检录音', 'Reviewed recording', '品質確認の録音', '質檢錄音')}
        value={dragging()}
        max={DURATION}
        marks={marks}
        onChange={(value) => dragging.set(value)}
        onChangeEnd={seek}
        onMarkPress={(pressed) => seek(pressed.value)}
      />
      <View class="flex-row justify-between">
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`${clock(dragging())} / ${clock(DURATION)}`}</Text>
        <Text testID="slider-marks-playing" class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`${tx('播放位置', 'Playback position', '再生位置', '播放位置')} ${clock(playing())}`}</Text>
      </View>
      <ListBox variant="framed" class="mt-2 w-full">
        {marks.map((item) => (
          <ListRow testID={`slider-marks-row-${item.key}`} title={item.label} onPress={() => seek(item.value)} />
        ))}
      </ListBox>
    </View>
  )
}

export function SliderStep() {
  const volume = signal(60)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <View class="w-50 max-w-full">
        <Slider accessibilityLabel={tx('提示音音量', 'Alert volume', '通知音の音量', '提示音音量')} value={volume()} min={0} max={100} step={10} onChange={(value) => volume.set(value)} />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`${volume()}%`}</Text>
    </View>
  )
}

export function SliderDisabled() {
  return (
    <View class="w-65 max-w-full gap-1">
      <Slider accessibilityLabel={tx('通话录音，不能播放', 'Call recording, unavailable', '通話録音、再生不可', '通話錄音，不能播放')} value={0} max={100} disabled />
      <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{tx('录音还在转码，稍后再听', 'The recording is still being processed', '録音を変換中です。しばらくお待ちください', '錄音還在轉碼，稍後再聽')}</Text>
    </View>
  )
}

/** 状态表里的一格，自己记住拖到哪 */
function StateCell(props: { label: string; value: number; disabled?: boolean }) {
  const value = signal(props.value)
  return <Slider accessibilityLabel={props.label} value={value()} max={100} disabled={props.disabled} onChange={(next) => value.set(next)} />
}

export function SliderTable() {
  const values = [
    { label: tx('最小', 'Minimum', '最小', '最小'), value: 0 },
    { label: tx('中间', 'Middle', '中間', '中間'), value: 50 },
    { label: tx('最大', 'Maximum', '最大', '最大'), value: 100 },
  ]
  const off = tx('禁用', 'Disabled', '無効', '停用')
  return (
    <StateGrid labelWidth={72} cellWidth={160} columns={values.map((item) => item.label)}
      rows={[
        { label: tx('平常', 'Default', '通常', '平常'), cells: values.map((item) => () => <StateCell label={item.label} value={item.value} />) },
        { label: off, cells: values.map((item) => () => <StateCell label={`${off} ${item.label}`} value={item.value} disabled />) },
      ]} />
  )
}
