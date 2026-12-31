import '../../gallery/enableTouchPreview'
import { View, host, mount, signal } from 'nsh'
import { FilterBar, IconButton, setUiLocale } from 'nacre-ui'
import type { FilterValues } from 'nacre-ui'
import { applyInitialTheme, applySeed } from '../../gallery/themes'

const lang = (['zh-CN', 'zh-HK', 'en', 'ja-JP'] as const).find((one) => one === host.params.lang) ?? 'zh-CN'
const words = {
  'zh-CN': { ticket: '工单号', issue: '问题类型', created: '创建日期', deposit: '入金', trade: '交易', export: '导出', way: '渠道', reason: '客户提交这笔申请时填写的原因', result: '人工复核后的结论' },
  'zh-HK': { ticket: '工單號', issue: '問題類型', created: '建立日期', deposit: '入金', trade: '交易', export: '匯出', way: '渠道', reason: '客戶提交這筆申請時填寫的原因', result: '人手覆核後的結論' },
  en: { ticket: 'Ticket ID', issue: 'Issue type', created: 'Created on', deposit: 'Deposit', trade: 'Trading', export: 'Export', way: 'Type', reason: 'Reason for the customer request', result: 'Result of the review' },
  'ja-JP': { ticket: 'チケット番号', issue: '問題の種類', created: '作成日', deposit: '入金', trade: '取引', export: 'エクスポート', way: '種別', reason: 'お客様が申請時に記入した理由', result: '担当者による審査結果' },
}[lang]
setUiLocale(lang)
applyInitialTheme()
if (host.params.compact) applySeed({ density: 'compact' })

// 与文档的平铺示例一样，工具栏末尾留有刷新、清空和导出。刷新恢复初始数据。
// folded：第一枚很短、后两枚名字长、都没选值，后两枚收进「更多」。
mount(() => {
  const folded = host.params.folded === true
  const extra = host.params.extra === true
  const options = [{ value: 'deposit', label: words.deposit }, { value: 'trade', label: words.trade }]
  const initial: FilterValues = folded ? {} : extra ? { issue: 'deposit,trade' } : { issue: 'deposit,trade', created: '2026-11-01,2026-11-20' }
  const values = signal<FilterValues>(initial)
  return (
    <View class="flex-1 p-4 bg-background antialiased">
      <View class="rounded-xl border border-border">
        <FilterBar inset fields={[
          { key: 'ticket', label: words.ticket, type: 'text' },
          ...(folded ? [
            { key: 'way', label: words.way, type: 'multi' as const, options },
            { key: 'reason', label: words.reason, type: 'multi' as const, options },
            { key: 'result', label: words.result, type: 'multi' as const, options },
          ] : [
            { key: 'issue', label: words.issue, type: 'multi' as const, options },
            ...(extra ? [] : [{ key: 'created', label: words.created, type: 'dateRange' as const }]),
          ]),
        ]} values={values()} onChange={values.set} keywordField="ticket" onRefresh={() => values.set(initial)} onClear={() => values.set({})}
          tools={extra ? <IconButton testID="filter-extra" icon="plus" label="+" /> : undefined}
          trailing={<IconButton testID="filter-export" icon="download" label={words.export} />} />
      </View>
    </View>
  )
})
