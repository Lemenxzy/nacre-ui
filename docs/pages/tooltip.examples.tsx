import { Text, View, cleanup, keymap } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, HelpTip, IconButton, ToolbarButton, TooltipLabel, textTooltip, TEXT_SIZE } from 'nacre-ui'
import { tx } from '../i18n'

export function TooltipUsage() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <IconButton icon="copy" label={tx('复制', 'Copy', 'コピー', '複製')} />
      <Button variant="outline" icon="export" tooltip={tx('导出当前筛选结果', 'Export current filtered results', '現在の絞り込み結果をエクスポート', '匯出當前篩選結果')} shortcut="⇧⌘E">
        {tx('导出', 'Export', 'エクスポート', '匯出')}
      </Button>
    </View>
  )
}

export function TooltipTruncated() {
  const company = tx('Acme 证券（香港）有限公司机构客户服务部大中华区高净值客户专属服务通道二级子账户', 'Acme Securities (Hong Kong) Limited Institutional Client Services Greater China High-Net-Worth Client Dedicated Service Channel Secondary Sub-account', 'Acme 証券（香港）有限公司 機関顧客サービス部 大中華圏 富裕層顧客専用サービス窓口 第二サブアカウント', 'Acme 證券（香港）有限公司機構客戶服務部大中華區高淨值客戶專屬服務通道二級子賬戶')
  return (
    <View class="w-60 max-w-full flex-row items-baseline gap-2">
      <Text class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground`}>{tx('客户', 'Customer', '顧客', '客戶')}</Text>
      <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-foreground`} tooltip={textTooltip(company)}>
        {company}
      </Text>
    </View>
  )
}

export function TooltipHelpTip() {
  return (
    <View class="flex-row items-center gap-1">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('首次响应时长', 'First response time', '初回応答時間', '首次響應時長')}</Text>
      <HelpTip text={tx('从客户第一条消息到坐席首次回复，不含排队', 'From the customer’s first message to the agent’s first reply, excluding queue time', '顧客の最初のメッセージからエージェントの初回返信まで（待ち時間を除く）', '從客戶第一條訊息到坐席首次回覆，不含排隊')} />
    </View>
  )
}

export function TooltipPlacement() {
  const synced = tx('最后同步：今天 14:05', 'Last synced: today 14:05', '最終同期：今日 14:05', '最後同步：今天 14:05')
  const labels = [
    { label: tx('已同步', 'Synced', '同期済み', '已同步'), tooltip: synced },
    { label: tx('已同步（提示在上方）', 'Synced (tooltip above)', '同期済み（ツールチップは上）', '已同步（提示在上方）'), tooltip: synced, placement: 'top' as const },
    { label: tx('下一个会话', 'Next chat', '次のチャット', '下一個會話'), tooltip: tx('切到下一个会话', 'Go to next chat', '次のチャットへ', '切到下一個會話'), shortcut: '⌘]' },
    { label: '14:05', tooltip: tx('2026 年 12 月 25 日 14:05:32', 'December 25, 2026 at 14:05:32', '2026 年 12 月 25 日 14:05:32', '2026 年 12 月 25 日 14:05:32'), size: 'sm' as const },
  ]
  const targets: ViewRef[] = []
  let unbind: (() => void) | undefined
  const release = () => { unbind?.(); unbind = undefined }
  cleanup(release)
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      {labels.map((item, index) => (
        <View onFocusOut={release} onFocusIn={() => {
          release()
          unbind = keymap.bind({ left: () => targets[index - 1]?.focus(), right: () => targets[index + 1]?.focus() })
        }}>
          <TooltipLabel testID={`demo-tooltip-label-${index + 1}`} viewRef={(node) => (targets[index] = node)}
            label={item.label} tooltip={item.tooltip} placement={item.placement} shortcut={item.shortcut} size={item.size} />
        </View>
      ))}
    </View>
  )
}

export function TooltipShortcuts() {
  return (
    <ToolbarButton testID="demo-tip-shortcuts" icon="sparkles" label={tx('写作助手', 'Writing assistant', '文章アシスタント', '寫作助手')}
      tooltip={[
        { label: tx('翻译', 'Translate', '翻訳', '翻譯'), shortcut: '⌥T' },
        { label: tx('润色', 'Polish', '推敲', '潤色'), shortcut: '⌥P' },
      ]} />
  )
}
