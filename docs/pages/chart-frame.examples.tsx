import { ChartFrame, LineChart, Segmented } from 'nacre-ui'
import type { ChartState } from 'nacre-ui'
import { View, signal } from 'nsh'
import { tx } from '../i18n'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)
const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]

export function ChartFrameUsage() {
  const state = signal<ChartState>('loading')
  return (
    <View class="w-110 max-w-full gap-3">
      <Segmented<ChartState>
        testID="frame-state"
        value={state()}
        onChange={(value) => state.set(value)}
        options={[
          { value: 'loading', label: tx('加载', 'Loading', '読み込み', '載入') },
          { value: 'empty', label: tx('没数据', 'No data', 'データなし', '沒數據') },
          { value: 'error', label: tx('出错', 'Error', 'エラー', '出錯') },
          { value: 'pending', label: tx('未就绪', 'Not ready', '準備中', '未就緒') },
          { value: 'ready', label: tx('图', 'Chart', 'グラフ', '圖') },
        ]}
      />
      <ChartFrame testID="frame-usage" class="h-44" state={state()} onRetry={() => state.set('ready')} description={state() === 'pending' ? tx('每天 09:00 更新前一天的数据', 'The previous day is ready at 09:00', '前日分は 09:00 に更新されます', '每天 09:00 更新前一天的數據') : undefined}>
        <LineChart labels={HOUR_LABELS} series={[{ key: 'today', label: tx('今日', 'Today', '今日', '今日'), values: CHATS }]} area accessibilityLabel={tx('今日会话量', 'Chats today', '今日の会話数', '今日會話量')} describe={(i) => `${HOUR_LABELS[i]} ${CHATS[i]}`} />
      </ChartFrame>
    </View>
  )
}
