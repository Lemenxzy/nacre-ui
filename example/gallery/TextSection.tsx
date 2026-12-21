import { Text, View } from 'nsh'
import { Card, uiText, SeparatedText } from 'nacre-ui'
import { Section } from './Section'

/** 字阶样张：nsh.json tailwind.fontSize 的桌面各档（字号 / 行高），配各自的典型用途；代码里经 TEXT_SIZE 取 */
const SCALE = [
  { cls: 'text-metric', name: 'metric', spec: '34 / 40', use: '指标数字', sample: '1,284' },
  { cls: 'text-heading', name: 'heading', spec: '21 / 28', use: '页面标题', sample: '会话记录' },
  { cls: 'text-title', name: 'title', spec: '16 / 24', use: '区块、弹窗标题', sample: '通知方式' },
  { cls: 'text-body', name: 'body', spec: '13 / 20', use: '正文、列表、输入', sample: '港股开户需要准备身份证与地址证明' },
  { cls: 'text-small', name: 'small', spec: '12 / 16', use: '次要信息、表头、标签', sample: '二线支持，资金与出入金' },
  { cls: 'text-small-loose', name: 'smallLoose', spec: '12 / 18', use: '两行以上的小号正文：摘要、小记、说明', sample: '客户已补交住址证明，待二线复核后开户' },
  { cls: 'text-caption', name: 'caption', spec: '11 / 14', use: '角标、时间戳、说明', sample: '2026-11-23 14:05' },
] as const

export function TextSection() {
  return (
    <View class="gap-6">
      <Section title="字阶 Type scale" testID="gallery-type-scale">
        <Card variant="outline" size="sm" gap={0}>
          <Each of={[...SCALE]} key={(row) => row.name}>
            {(row, index) => (
              // 行间分隔线画在下一行顶上：最后一行底下不留线（卡片自己有边）
              <View class="flex-row items-baseline gap-4 py-2.5" classList={{ 'border-t border-border': index() > 0 }}>
                <View class="w-[200px] shrink-0 gap-0.5">
                  <Text class="text-small font-medium text-foreground">{row().name}</Text>
                  <SeparatedText class="text-caption text-muted-foreground tabular-nums" parts={[row().spec, row().use]} />
                </View>
                <Text class={`flex-1 min-w-0 truncate text-foreground ${row().cls}`} classList={{ 'tabular-nums font-medium': row().name === 'metric', 'font-semibold': row().name === 'heading' || row().name === 'title' }}>
                  {row().sample}
                </Text>
              </View>
            )}
          </Each>
        </Card>
      </Section>
      <Section title="字重 Weight 与数字 Numerals" testID="gallery-type-weight">
        <View class="flex-row flex-wrap gap-4">
          <Card variant="outline" size="sm" class="w-[240px]">
            <Text class="text-body text-foreground">400 正文：港股开户</Text>
            <Text class="text-body font-medium text-foreground">500 按钮、表头、标签</Text>
            <Text class="text-body font-semibold text-foreground">600 标题</Text>
          </Card>
          <Card variant="outline" size="sm" class="w-[240px]">
            <Text class="text-caption text-muted-foreground">tabular-nums：列对齐</Text>
            <Text class="text-body text-foreground tabular-nums text-right">1,111.10</Text>
            <Text class="text-body text-foreground tabular-nums text-right">88,888.88</Text>
          </Card>
        </View>
      </Section>
      <Section title="文案 uiText" testID="gallery-text">
        <View class="flex-row flex-wrap gap-3">
          <Text testID="gallery-text-total" class="text-small text-foreground tabular-nums">{uiText('ui.table.total_items', { value: 120 })}</Text>
          <Text class="text-small text-foreground">{uiText('ui.common.more')}</Text>
          <Text class="text-small text-foreground">{uiText('ui.common.reset')}</Text>
          <Text class="text-small text-foreground tabular-nums">{uiText('ui.table.page_size', [20])}</Text>
        </View>
      </Section>
    </View>
  )
}
