import { Text, View } from 'nsh'
import { PaneHeader, Pill, SeparatedText, SeparatorDot, TEXT_SIZE, joinText, textTooltip } from 'nacre-ui'
import { tx } from '../i18n'

export function SeparatedTextUsage() {
  const agent = tx('林嘉怡', 'Lin Jiayi', 'リン・ジアイー', '林嘉怡')
  const status = tx('已处理', 'Handled', '対応済み', '已處理')
  return (
    <View class="gap-2">
      <SeparatedText testID="demo-separated-usage" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[agent, '11-24 14:05', status]} />
      {/* 空段（没有客服时）自动跳过，不会留下两个相邻的圆点 */}
      <SeparatedText testID="demo-separated-skip" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={['', '11-24 14:05', status]} />
    </View>
  )
}

export function SeparatedTextSizes() {
  const parts = [tx('会话详情', 'Chat details', 'チャット詳細', '會話詳情'), '#9002', tx('陈智源', 'Chen Zhiyuan', 'チェン', '陳智源')]
  return (
    <View testID="demo-separated-sizes" class="gap-3">
      <SeparatedText testID="demo-separated-12" class={`${TEXT_SIZE.small} text-foreground`} parts={parts} />
      <SeparatedText testID="demo-separated-13" class={`${TEXT_SIZE.body} text-foreground`} parts={parts} />
      <SeparatedText testID="demo-separated-16" class={`${TEXT_SIZE.title} font-medium text-foreground`} parts={parts} />
    </View>
  )
}

export function SeparatedTextTruncate() {
  const parts = [tx('陈智源', 'Chen Zhiyuan', 'チェン', '陳智源'), '2026-12-16 10:23:45', tx('港股开户', 'HK account opening', '香港株口座開設', '港股開戶')]
  return (
    <View class="w-56 max-w-full gap-2">
      <SeparatedText
        testID="demo-separated-truncate"
        class={`truncate ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}
        tooltip={textTooltip(joinText(parts))}
        parts={parts}
      />
      <View class="w-40">
        <SeparatedText testID="demo-separated-wrap" class={`${TEXT_SIZE.small} text-foreground tabular-nums`} parts={[...parts, tx('二线支持', 'Tier 2 support', '二次対応', '二線支援')]} />
      </View>
    </View>
  )
}

export function SeparatedTextLeading() {
  return (
    <View class="flex-row items-center gap-1 min-w-0">
      <Pill label={tx('呼入', 'Inbound', '着信', '呼入')} />
      <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>+852 9123 4567</Text>
      <SeparatedText testID="demo-separated-leading" leading class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[tx('香港', 'Hong Kong', '香港', '香港'), 'UID 10086']} />
    </View>
  )
}

export function SeparatedTextParts() {
  const group = tx('港股', 'HK stocks', '香港株', '港股')
  const item = tx('融资交易', 'Margin trading', '信用取引', '融資交易')
  return (
    <View class="gap-2">
      <SeparatedText
        testID="demo-separated-spans"
        class={`${TEXT_SIZE.body} text-foreground`}
        accessibilityLabel={joinText([group, item])}
        parts={[<Text class="text-muted-foreground">{group}</Text>, item]}
      />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>
        {tx('已选 3 项', '3 selected', '3 件選択', '已選 3 項')}
        <SeparatorDot textSize="small" color="inherit" />
        {tx('共 128 项', '128 in total', '全 128 件', '共 128 項')}
      </Text>
    </View>
  )
}

export function SeparatedTextProps() {
  return (
    <View class="w-96 max-w-full rounded-xl border border-border">
      <PaneHeader
        testID="demo-separated-header"
        size="panel"
        divider={false}
        title={[tx('会话详情', 'Chat details', 'チャット詳細', '會話詳情'), '#9002', tx('陈智源', 'Chen Zhiyuan', 'チェン', '陳智源')]}
        detail={[tx('网页', 'Web', 'Web', '網頁'), tx('已结束', 'Ended', '終了', '已結束')]}
      />
    </View>
  )
}
