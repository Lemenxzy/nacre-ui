import { Text, View, signal } from 'nsh'
import { Button, Card, Slider } from 'nacre-ui'
import { tx } from '../../docs/i18n'
import { examplesForDevice } from '../../docs/types'
import { AvatarUsage } from '../../docs/pages/avatar.examples'
import { SegmentedUsage } from '../../docs/pages/segmented.examples'
import { SwitchUsage } from '../../docs/pages/switch.examples'
import { TagUsage } from '../../docs/pages/tag.examples'
import { ButtonUsage } from '../../docs/pages/button.examples'
import { DESKTOP_PAGES } from './pages'
import { pageLabel } from './lang'

const docs = DESKTOP_PAGES.flatMap((p) => p.doc?.kind === 'component' ? [p.doc] : [])
const families = docs.length
const examples = docs.reduce((n, d) => n + examplesForDevice(d, 'desktop').length, 0)

function Volume() {
  const value = signal(65)
  return (
    <View class="flex-row gap-3 items-center w-48 max-w-full">
      <View class="flex-1">
        <Slider value={value()} max={100} accessibilityLabel={tx('音量', 'Volume', '音量', '音量')} onChange={(v) => value.set(v)} />
      </View>
      <Text class="text-small tabular-nums text-muted-foreground">{`${value()}%`}</Text>
    </View>
  )
}

const previews = [
  { key: 'button', render: ButtonUsage },
  { key: 'segmented', render: SegmentedUsage },
  { key: 'avatar', render: AvatarUsage },
  { key: 'switch', render: SwitchUsage },
  { key: 'slider', render: Volume },
  { key: 'tag', render: TagUsage },
]

export function Overview(props: { onNavigate: (key: string) => void }) {
  const columns = signal(3)
  return (
    <View testID="gallery-page-overview" class="gap-6" onLayout={(e) => {
      const width = e.bounds.size.width
      columns.set(width >= 828 ? 3 : width >= 540 ? 2 : 1)
    }}>
      <View class="flex-row flex-wrap items-center gap-4 pt-1">
        <View class="flex-1 min-w-[220px] gap-2">
          <Text class="text-heading font-semibold text-foreground">{tx('组件总览', 'Components', 'コンポーネント一覧', '元件總覽')}</Text>
          <Text class="text-body text-muted-foreground">{tx(
            `${families} 个组件家族，${examples} 个桌面示例。`, `${families} component families and ${examples} desktop examples.`,
            `${families} のコンポーネント群と ${examples} 件のデスクトップ使用例。`, `${families} 個元件家族，${examples} 個桌面範例。`,
          )}</Text>
        </View>
        <View class="flex-row gap-2">
          <Button testID="gallery-home-ai" size="sm" icon="sparkles" variant="outline" onPress={() => props.onNavigate('ai')}>
            {tx('AI 接入', 'AI integration', 'AI 連携', 'AI 接入')}
          </Button>
          <Button testID="gallery-start" size="sm" variant="secondary" trailingIcon="arrow-right" onPress={() => props.onNavigate('quick-start')}>
            {tx('快速开始', 'Quick start', 'クイックスタート', '快速開始')}
          </Button>
        </View>
      </View>
      <View class="gap-3">
        <Each of={Array.from({ length: previews.length / columns() }, (_, i) => i)} key={(i) => i}>
          {(row) => (
            <View class="flex-row gap-3">
              <Each of={previews.slice(row() * columns(), (row() + 1) * columns())} key={(p) => p.key}>
                {(preview) => {
                  const key = preview().key
                  const Demo = preview().render
                  const doc = docs.find((d) => d.key === key)!
                  return (
                    <Card variant="outline" size="sm" class="flex-1 min-w-0">
                      <View class="flex-row">
                        <Button testID={`gallery-home-${key}`} size="sm" variant="ghost" trailingIcon="chevron-right" onPress={() => props.onNavigate(key)}>
                          {pageLabel(key, doc.title)}
                        </Button>
                      </View>
                      <View class="min-h-20 items-center justify-center pb-3">
                        <Demo />
                      </View>
                    </Card>
                  )
                }}
              </Each>
            </View>
          )}
        </Each>
      </View>
      <Text class="text-title font-semibold text-foreground">{tx('组件基线', 'Component baseline', '表示の基準', '元件基準')}</Text>
    </View>
  )
}
