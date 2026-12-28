import { View, mount, signal } from 'nsh'
import { TouchTabBar } from 'nacre-ui'
import type { IconName } from 'nacre-ui'
import { applyInitialLocale } from '../../gallery/lang'

applyInitialLocale('zh-CN')

const ICONS: IconName[] = ['chat', 'clipboard-list', 'phone', 'user']
const tabs = (n: number) => ICONS.slice(0, n).map((icon, i) => ({ value: String(i), label: ['会话', '工单', '电话', '我的'][i], icon, disabled: n === 4 && i === 3, testID: `tab-${n}-${i}` }))
const value = signal('0')

mount(() => (
  <View class="flex-1 bg-plane pt-20">
    <Each of={[2, 3, 4]} key={(n) => n}>
      {(n) => (
        <View class="h-30">
          <TouchTabBar testID={`bar-${n()}`} tabs={tabs(n())} value={value()} onChange={(v) => value.set(v)} action={{ icon: 'search', label: '搜索', testID: `action-${n()}`, onPress: () => {} }} />
        </View>
      )}
    </Each>
    <View class="h-30">
      <TouchTabBar testID="bar-alone" tabs={tabs(3).map((tab) => ({ ...tab, testID: undefined }))} value={value()} onChange={(v) => value.set(v)} />
    </View>
  </View>
))
