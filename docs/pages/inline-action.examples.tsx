import { Text, View, signal } from 'nsh'
import { InlineAction, InlineLink, Icon, LinkedText, TEXT_SIZE, joinText } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

export function InlineActionUsage() {
  const opened = signal(0)
  const open = () => opened.update((n) => n + 1)
  return (
    <View class="gap-3 items-start">
      <InlineAction testID="inline-action" tone="quiet" tooltip={tx('打开工单', 'Open ticket', 'チケットを開く', '打開工單')} onPress={open}>
        <Text class={TEXT_SIZE.small}>
          {tx('已创建工单 ', 'Created ticket ', 'チケット作成 ', '已建立工單 ')}
          <Text class="font-medium underline">C20261125</Text>
        </Text>
      </InlineAction>
      <InlineAction accessibilityLabel={tx('回拨 138 0000 0000', 'Call back 138 0000 0000', '138 0000 0000 に折り返す', '回撥 138 0000 0000')} class="flex-row items-center gap-1" onPress={open}>
        <Text class={`${TEXT_SIZE.title} tabular-nums`}>138 0000 0000</Text>
        <Icon name="phone" size={12} />
      </InlineAction>
      <View class="flex-row items-center gap-1.5">
        <InlineAction testID="inline-disabled" disabled onPress={open}>
          <Text class={`${TEXT_SIZE.small} tabular-nums`}>C20261118</Text>
        </InlineAction>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('已合并，不能打开', 'Merged, can’t be opened', '統合済みのため開けません', '已合併，不能打開')}</Text>
      </View>
      <Text testID="inline-count" class={`${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>
        {`${tx('打开次数', 'Times opened', '開いた回数', '打開次數')} ${opened()}`}
      </Text>
    </View>
  )
}

export function InlineLinkUsage() {
  const target = signal('')
  const open = (url: string) => target.set(url)
  return (
    <View class="gap-2 w-80 max-w-full">
      <LinkedText testID="demo-link-paragraph" class={`${TEXT_SIZE.body} text-foreground`}>
        {tx('开户资料要求见 ', 'The documents you need are listed at ', '口座開設の必要書類は ', '開戶資料要求見 ')}
        <InlineLink testID="demo-inline-link" label="example.com/help/account-opening-documents" href="https://example.com/help/account-opening-documents" onOpen={open} />
        {tx('，还有疑问可以看', '. If you still have questions, read the ', ' をご覧ください。ご不明な点は', '，還有疑問可以看')}
        <InlineLink testID="demo-inline-link-faq" label={tx('常见问题', 'FAQ', 'よくある質問', '常見問題')} href="https://example.com/faq" onOpen={open} />
        {tx('。', '.', 'へ。', '。')}
      </LinkedText>
      <Text testID="demo-link-target" class={`${TEXT_SIZE.small} text-muted-foreground`}>{target()}</Text>
    </View>
  )
}

export function InlineLinkTones() {
  const target = signal('')
  const open = (url: string) => target.set(url)
  const site = 'https://example.com/status'
  return (
    <View class="gap-3 items-start">
      <InlineLink testID="demo-link-brand" class={TEXT_SIZE.small} label={tx('下载导入模板', 'Download the import template', 'インポート用テンプレートをダウンロード', '下載匯入範本')} href="https://example.com/template.xlsx" onOpen={open} />
      <InlineLink testID="demo-link-neutral" class={TEXT_SIZE.small} tone="neutral" label="example.com/status" href={site} onOpen={open} />
      <View class="h-7 px-3 rounded-lg bg-primary justify-center">
        <InlineLink testID="demo-link-inverse" class={TEXT_SIZE.small} surface="inverse" label={tx('查看更新说明', 'See what’s new', '更新内容を見る', '查看更新說明')} href="https://example.com/changes" onOpen={open} />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{target()}</Text>
    </View>
  )
}

export function InlineActionTones() {
  const text = tx('查看全部', 'View all', 'すべて表示', '查看全部')
  const states = [
    { label: tx('平常', 'Rest', '通常', '平常'), disabled: false },
    { label: tx('禁用', 'Disabled', '無効', '停用'), disabled: true },
  ]
  return (
    <StateGrid
      testID="inline-action-tones"
      labelWidth={72}
      columns={states.map((state) => state.label)}
      rows={(['neutral', 'quiet', 'brand'] as const).map((tone) => ({
        label: tone,
        cells: states.map((state) => () => (
          <InlineAction tone={tone} disabled={state.disabled} accessibilityLabel={joinText([text, tone, state.label])} onPress={() => {}}>
            <Text class={TEXT_SIZE.small}>{text}</Text>
          </InlineAction>
        )),
      }))}
    />
  )
}
