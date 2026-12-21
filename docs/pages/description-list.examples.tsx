import { Text, View, signal } from 'nsh'
import { Button, CopyButton, CopyText, DescriptionItem, DescriptionList, RevealableValue, Tag, TEXT_SIZE } from 'nacre-ui'
import { tx } from '../i18n'

export function DescriptionListUsage() {
  return (
    <View class="w-80 max-w-full">
      <DescriptionList testID="desc-usage">
        <DescriptionItem label={tx('会话编号', 'Chat ID', 'チャット ID', '會話編號')} value="C202611050001" copyValue="C202611050001" testID="desc-usage-id" copyTestID="desc-usage-copy" />
        <DescriptionItem label={tx('接入渠道', 'Channel', 'チャネル', '接入渠道')} value={tx('Acme App', 'Acme app', 'Acme アプリ', 'Acme App')} />
        <DescriptionItem label={tx('开始时间', 'Started at', '開始時刻', '開始時間')} value="2026-11-05 09:12:30" detail={tx('排队 45 秒', 'Queued 45s', '待ち時間 45 秒', '排隊 45 秒')} />
        <DescriptionItem label={tx('结束时间', 'Ended at', '終了時刻', '結束時間')} value={undefined} testID="desc-usage-empty" />
      </DescriptionList>
    </View>
  )
}

export function DescriptionListRich() {
  return (
    <View class="w-80 max-w-full">
      <DescriptionList testID="desc-rich">
        <DescriptionItem label={tx('状态', 'Status', 'ステータス', '狀態')} testID="desc-rich-status">
          <Tag variant="dot" size="md" label={tx('处理中', 'In progress', '対応中', '處理中')} tone="info" />
          <Tag label={tx('重大', 'Major', '重大', '重大')} tone="destructive" />
        </DescriptionItem>
        <DescriptionItem label={tx('合并的工单', 'Merged tickets', '統合済みチケット', '合併的工單')}>
          <Button variant="link" size="inline" onPress={() => {}}>
            T20261101002
          </Button>
          <Button variant="link" size="inline" onPress={() => {}}>
            T20261101007
          </Button>
        </DescriptionItem>
        <DescriptionItem
          label={tx('客户诉求', 'Customer demand', 'お客様の要望', '客戶訴求')}
          value={tx(
            '客户反馈港股打新中签后资金未按时到账，要求说明原因并补偿利息损失。',
            'The customer says the funds from a winning HK IPO allotment did not arrive on time and asks for an explanation and compensation for lost interest.',
            '香港株 IPO の当選後に資金が予定どおり入金されなかったため、理由の説明と利息分の補償を求めています。',
            '客戶反饋港股打新中籤後資金未按時到賬，要求說明原因並補償利息損失。',
          )}
          testID="desc-rich-long"
        />
        <DescriptionItem label={tx('手机号', 'Phone', '電話番号', '手機號')} value="138****5678" copyValue="138****5678" masked testID="desc-rich-masked" copyTestID="desc-rich-masked-copy" />
      </DescriptionList>
    </View>
  )
}

export function DescriptionListDensity() {
  return (
    <View class="flex-row flex-wrap gap-8">
      <View class="w-75 max-w-full rounded-lg bg-secondary px-3 py-2.5">
        <DescriptionList testID="desc-compact" density="compact" labelWidth={92}>
          <DescriptionItem label={tx('主工单', 'Main ticket', 'メインチケット', '主工單')} value="T20261101002" />
          <DescriptionItem label={tx('处理人', 'Handler', '担当者', '處理人')} value={tx('林嘉怡', 'Jiayi Lin', 'リン・ジアイー', '林嘉怡')} />
          <DescriptionItem label={tx('关联记录数', 'Related records', '関連レコード数', '關聯記錄數')} value="12" />
        </DescriptionList>
      </View>
      <View class="w-65 max-w-full">
        <DescriptionList testID="desc-truncate" labelWidth={96} truncateLabel>
          <DescriptionItem label={tx('呼叫中心通话编号', 'Contact center call ID', 'コンタクトセンター通話 ID', '呼叫中心通話編號')} value="a1b2c3d4-e5f6-7890-abcd-ef1234567890" copyValue="a1b2c3d4-e5f6-7890-abcd-ef1234567890" truncate testID="desc-truncate-value" />
          <DescriptionItem label={tx('客户号码', 'Customer number', 'お客様の番号', '客戶號碼')} value="+852 9123 4567" copyValue="+852 9123 4567" truncate />
        </DescriptionList>
      </View>
    </View>
  )
}

export function CopyButtonUsage() {
  const chatId = signal('C202611050001')
  return (
    <View class="group flex-row items-center gap-1">
      <Tag label={chatId()} />
      <CopyButton value={chatId()} testID="copy-button-usage" />
      <CopyButton value={chatId()} label={tx('复制会话编号', 'Copy chat ID', 'チャット ID をコピー', '複製會話編號')} reveal testID="copy-button-reveal" />
      <Button size="sm" variant="ghost" testID="copy-next-chat" onPress={() => chatId.set(chatId().endsWith('1') ? 'C202611050002' : 'C202611050001')}>
        {tx('切换会话', 'Switch chat', 'チャットを切り替え', '切換會話')}
      </Button>
    </View>
  )
}

export function RevealableContact() {
  const masked = signal(true)
  return (
    <RevealableValue
      testID="demo-secret" copyTestID="demo-secret-copy" copyable
      value={masked() ? '+852 6****42' : '+852 61234542'}
      masked={masked()}
      toggleLabel={masked() ? tx('查看号码', 'Show number', '番号を表示', '查看號碼') : tx('隐藏号码', 'Hide number', '番号を隠す', '隱藏號碼')}
      onToggle={() => masked.set(!masked())}
    />
  )
}

export function CopyTextUsage() {
  return (
    <View class="flex-row items-center gap-4">
      <CopyText value="1006664209" label={tx('复制客户 ID', 'Copy customer ID', '顧客 ID をコピー', '複製客戶 ID')} testID="copy-text-usage">
        <Text class={`${TEXT_SIZE.body} tabular-nums text-foreground`}>1006664209</Text>
      </CopyText>
      <CopyText value="H17225823" testID="copy-text-account">
        <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>H17225823</Text>
      </CopyText>
    </View>
  )
}

export function DescriptionListTiles() {
  return (
    <View class="w-80 max-w-full">
      <DescriptionList layout="tiles" testID="desc-tiles">
        <DescriptionItem label={tx('证券账号', 'Account', '口座番号', '證券賬號')} value="12008846" copyValue="12008846" testID="desc-tile-account" />
        <DescriptionItem label={tx('真实姓名', 'Legal name', '氏名', '真實姓名')} value="陈＊远" testID="desc-tile-name" />
        <DescriptionItem label={tx('邮箱', 'Email', 'メール', '郵箱')} value="c*****@gmail.com" masked span={2} testID="desc-tile-email" />
      </DescriptionList>
    </View>
  )
}

export function DescriptionListSpread() {
  return (
    <View class="w-80 max-w-full">
      <DescriptionList layout="spread" testID="desc-spread">
        <DescriptionItem icon="chat" label={tx('咨询入口', 'Entry', '入口', '諮詢入口')} value={tx('资产 › 现金 › 帮助', 'Assets › Cash › Help', '資産 › 現金 › ヘルプ', '資產 › 現金 › 幫助')} testID="desc-spread-entry" />
        <DescriptionItem icon="globe" label={tx('客户端 IP', 'Client IP', 'クライアント IP', '客戶端 IP')} value="203.0.113.24" copyValue="203.0.113.24" testID="desc-spread-ip" />
        <DescriptionItem icon="stop" label={tx('结束时间', 'Ended at', '終了時刻', '結束時間')} value={undefined} testID="desc-spread-end" />
      </DescriptionList>
    </View>
  )
}
