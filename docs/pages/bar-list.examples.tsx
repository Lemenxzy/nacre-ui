import { BarList, SeparatedText, TEXT_SIZE } from 'nacre-ui'
import type { BarListItem } from 'nacre-ui'
import { View, signal } from 'nsh'
import { tx } from '../i18n'

const LEVELS = (): BarListItem[] => [
  { key: '5', label: tx('非常满意', 'Very satisfied', 'とても満足', '非常滿意'), ratio: 0.538, value: '53.8%', trailing: '14', tone: 'brand', testID: 'bar-5' },
  { key: '4', label: tx('满意', 'Satisfied', '満足', '滿意'), ratio: 0.269, value: '26.9%', trailing: '7', tone: 'brand', soft: true, testID: 'bar-4' },
  { key: '3', label: tx('一般', 'Neutral', '普通', '一般'), ratio: 0.077, value: '7.7%', trailing: '2', testID: 'bar-3' },
  { key: '2', label: tx('不满意', 'Dissatisfied', '不満', '不滿意'), ratio: 0.077, value: '7.7%', trailing: '2', tone: 'warning', testID: 'bar-2' },
  { key: '1', label: tx('非常不满意', 'Very dissatisfied', 'とても不満', '非常不滿意'), ratio: 0.038, value: '3.8%', trailing: '1', tone: 'destructive', testID: 'bar-1' },
]

export function BarListUsage() {
  const active = signal<number | null>(null)
  const unit = () => tx(' 条评价', ' ratings', ' 件の評価', ' 條評價')
  const readout = () => {
    const i = active()
    return i === null ? [tx('全部', 'All', 'すべて', '全部'), `26${unit()}`] : [LEVELS()[i].label, `${LEVELS()[i].trailing}${unit()}`]
  }
  return (
    <View class="w-100 max-w-full gap-3">
      <SeparatedText testID="bar-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <BarList testID="bar-usage" items={LEVELS()} onActiveChange={(i) => active.set(i)} />
    </View>
  )
}

export function BarTargetUsage() {
  const teams = [
    { key: 'a', label: tx('一组', 'Team 1', '1組', '一組'), score: 94 },
    { key: 'b', label: tx('二组', 'Team 2', '2組', '二組'), score: 88 },
    { key: 'c', label: tx('三组', 'Team 3', '3組', '三組'), score: 81 },
    { key: 'd', label: tx('四组', 'Team 4', '4組', '四組'), score: 72 },
  ]
  return (
    <View class="w-110 max-w-full">
      <BarList testID="bar-target" items={teams.map((t) => ({ key: t.key, label: t.label, ratio: t.score / 100, value: `${t.score}%` }))} target={{ label: tx('目标', 'Target', '目標', '目標'), ratio: 0.85, value: '85%' }} />
    </View>
  )
}

export function BarTargetValueUsage() {
  const people = [
    { key: 'a', label: 'Maya', score: 96 },
    { key: 'b', label: 'Leo', score: 93 },
    { key: 'c', label: 'Yuki', score: 84 },
    { key: 'd', label: 'Alex', score: 78 },
  ]
  return (
    <View class="w-110 max-w-full">
      <BarList testID="bar-target-value" legend={false} items={people.map((p) => ({ key: p.key, label: p.label, ratio: p.score / 100, value: `${p.score}%`, tone: 'neutral' }))} target={{ label: tx('目标', 'Target', '目標', '目標'), ratio: 0.85, value: '85%', missed: 'value' }} />
    </View>
  )
}
