import { Scroll, Text, View, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { BarList, Button, setUiLocale } from 'nacre-ui'
import type { BarListItem } from 'nacre-ui'

/** 带目标线的横条：满意度（越高越好）、等待时长（越低越好）、窄卡、自选颜色、不带目标可点 */
const NAMES = ['网页', '电话', '邮件', '微信公众号与小程序的在线客服会话', '应用内', '门店']
const turn = signal(0)
const opened = signal('无')
const english = signal(false)
setUiLocale(() => (english() ? 'en' : 'zh-CN'))
const open = (key: string) => opened.set(key)
const scores = () => NAMES.map((label, i) => ({ key: `n${i}`, label, score: 96 - ((i * 7 + turn() * 11) % 41) })).sort((a, b) => b.score - a.score)
const items = (): BarListItem[] => scores().map((r) => ({ key: r.key, label: r.label, ratio: r.score / 100, value: `${r.score}%`, testID: `row-${r.key}` }))

function Card(props: { title: string; width: number; children: JSX.Element }) {
  return (
    <View class="rounded-lg border border-border bg-card px-4 py-3 gap-3" style={{ width: props.width }}>
      <Text class="text-body-lg font-medium text-card-foreground">{props.title}</Text>
      {props.children}
    </View>
  )
}

mount(() => (
  <View class="flex-1 bg-background">
    <View class="flex-row gap-2 px-4 pt-3 items-center">
      <Button testID="shuffle" size="sm" variant="outline" onPress={() => turn.set(turn() + 1)}>换一组数据</Button>
      <Button testID="english" size="sm" variant="outline" onPress={() => english.set(true)}>英文</Button>
      <Text class="text-caption text-foreground">{`打开了 ${opened()}`}</Text>
    </View>
    <Scroll class="flex-1">
      <View class="flex-row flex-wrap gap-4 p-4 items-start">
        <Card title="各渠道满意度" width={520}>
          <BarList testID="score" items={items()} target={{ label: '目标', ratio: 0.85, value: '85%' }} onOpen={open} />
        </Card>
        <Card title="平均等待" width={520}>
          <BarList testID="wait" items={[['a', '网页', 24], ['b', '电话', 58], ['c', '邮件', 90]].map(([key, label, s]) => ({ key: `w${key}`, label: String(label), ratio: Number(s) / 120, value: `${s} 秒`, trailing: `${Number(s) * 3} 个`, testID: `wait-${key}` }))} target={{ label: '上限', ratio: 0.5, value: '60 秒', goal: 'below' }} />
        </Card>
        <Card title="窄卡，目标贴着右边" width={250}>
          <BarList testID="narrow" items={items().slice(0, 4).map((item) => ({ ...item, testID: undefined }))} target={{ label: '目标', ratio: 1, value: '100%' }} />
        </Card>
        <Card title="自选颜色" width={250}>
          <BarList testID="colors" items={[{ key: 'x', label: '网页', ratio: 0.9, value: '90%', color: '#16a34a' }, { key: 'y', label: '电话', ratio: 0.4, value: '40%', color: '#7c3aed' }]} target={{ label: '目标', ratio: 0.6, value: '60%' }} />
        </Card>
        <Card title="只标数值，不要图例" width={250}>
          <BarList testID="quiet" legend={false} items={[{ key: 'x', label: '网页', ratio: 0.9, value: '90%' }, { key: 'y', label: '电话', ratio: 0.4, value: '40%', testID: 'quiet-y' }]} target={{ label: '目标', ratio: 0.6, value: '60%', missed: 'value' }} />
        </Card>
        <Card title="未回复率，取补数算出来的" width={520}>
          <BarList testID="rate" items={[['a', '网页', 94], ['b', '电话', 95]].map(([key, label, done]) => ({ key: `r${key}`, label: String(label), ratio: 1 - Number(done) / 100, value: `${100 - Number(done)}%`, testID: `rate-${key}` }))} target={{ label: '上限', ratio: 0.05, value: '5%', goal: 'below' }} />
        </Card>
        <Card title="没有目标，可以点" width={520}>
          <BarList testID="plain" onOpen={open} items={[{ key: 'p1', label: '满意', ratio: 0.6, value: '60%', trailing: '12', color: '#16a34a', testID: 'plain-1' }, { key: 'p2', label: '不满意', ratio: 0.4, value: '40%', trailing: '8', testID: 'plain-2' }]} />
        </Card>
      </View>
    </Scroll>
  </View>
))
