import { View, mount } from 'nsh'
import { DateRangeEditor } from 'nacre-ui'

/** 日期筛选按整点选时间（calendar.tsx 的 TimeControl hourly）：时间框定宽 84，下拉浮层 100（dropdown-alignment.test.tsx） */
mount(() => (
  <View class="flex-1 p-4 items-start">
    <DateRangeEditor testID="range" value="2026-12-01 08:00,2026-12-02 23:00" withTime granularity="hour" presets={[]} onApply={() => {}} />
  </View>
))
