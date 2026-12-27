import { Text, View, mount, signal } from 'nsh'
import { Button, DonutChart, OverlayScope } from 'nacre-ui'

/** 图和明细共用一个筛选：点「看电话」就撤走图，换成只看电话的明细 */
const ROWS = [{ key: 'a', label: '电话', value: 2 }, { key: 'b', label: '邮件', value: 3 }]
const picked = signal<string | null>(null)
const detail = signal(false)

mount(() => (
  <OverlayScope main class="flex-1 gap-4 bg-background p-4">
    <If when={!detail()} else={<Text>{`明细：${ROWS.find((row) => row.key === picked())?.label ?? '全部'}`}</Text>}>
      {() => (
        <View class="gap-4">
          <DonutChart testID="ring" size={96} segments={ROWS} active={picked()} onActiveChange={picked.set} describe={(s) => s.label} accessibilityLabel="占比" />
          <Button testID="go" onPress={() => { detail.set(true); picked.set('a') }}>看电话</Button>
        </View>
      )}
    </If>
  </OverlayScope>
))
