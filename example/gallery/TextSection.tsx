import { Text, View } from 'nsh'
import { Card, TEXT_SIZE, TOUCH, SeparatedText } from 'nacre-ui'
import { Section } from './Section'
import { tx } from '../../docs/i18n'
import { DESKTOP_SCALE, TOUCH_SCALE } from './typeScale'

type Name = (typeof DESKTOP_SCALE)[number]['name'] | (typeof TOUCH_SCALE)[number]['name']

const classOf = (name: Name) => (name === 'metric' ? 'text-metric' : name === 'large' ? 'text-m-large' : TEXT_SIZE[name])
const TITLES: readonly Name[] = ['metric', 'large', 'heading', 'title']

/** 各档的典型用途和一句样字 */
function usage(name: Name): [use: string, sample: string] {
  switch (name) {
    case 'metric': return [tx('指标数字', 'Dashboard figures', '指標の数値', '指標數字'), '1,284']
    case 'large': return [tx('页面大标题', 'Large page titles', 'ページの大見出し', '頁面大標題'), tx('会话', 'Chats', '会話', '會話')]
    case 'heading': return [tx('页面标题', 'Page titles', 'ページの見出し', '頁面標題'), tx('会话记录', 'Conversation history', '会話履歴', '會話記錄')]
    case 'title': return [tx('区块、对话框标题', 'Section and dialog titles', 'セクション、ダイアログの見出し', '區塊、對話框標題'), tx('通知方式', 'Notifications', '通知方法', '通知方式')]
    case 'bodyLg': return [tx('md、lg 输入框，卡片标题', 'md and lg inputs, card titles', 'md、lg の入力欄、カードの見出し', 'md、lg 輸入框，卡片標題'), tx('客户资料', 'Customer profile', '顧客情報', '客戶資料')]
    case 'body': return [tx('正文、列表、控件', 'Body text, lists, controls', '本文、リスト、コントロール', '正文、清單、控件'), tx('港股开户需要准备身份证与地址证明', 'You need an ID and proof of address to open an account', '口座開設には本人確認書類と住所証明が必要です', '港股開戶需要準備身份證與地址證明')]
    case 'small': return [tx('次要信息、表头、标签', 'Secondary text, table headers, tags', '補足情報、表の見出し、タグ', '次要資訊、表頭、標籤'), tx('二线支持，资金与出入金', 'Tier 2 support, deposits and withdrawals', '二次サポート、入出金', '二線支援，資金與出入金')]
    case 'smallLoose': return [tx('两行以上的小字', 'Small text over two lines or more', '2 行以上の小さな文字', '兩行以上的小字'), tx('客户已补交住址证明，待二线复核后开户', 'Proof of address received, waiting for a tier 2 review', '住所証明を受領済み、二次確認待ち', '客戶已補交住址證明，待二線覆核後開戶')]
    case 'caption': return [tx('时间、计数、角标', 'Times, counts, badges', '時刻、件数、バッジ', '時間、計數、角標'), '2026-11-23 14:05']
  }
}

export function TextSection() {
  return (
    <View class="gap-6">
      <Section title={tx('字阶', 'Type scale', '文字サイズ', '字階')} testID="gallery-type-scale">
        <Card variant="outline" size="sm" gap={0}>
          <Each of={[...(TOUCH ? TOUCH_SCALE : DESKTOP_SCALE)]} key={(row) => row.name}>
            {(row, index) => {
              const [use, sample] = usage(row().name)
              return (
                // 行间分隔线画在下一行顶上：最后一行底下不留线（卡片自己有边）。手机上样字放到说明下面，不跟说明抢宽
                <View class={TOUCH ? 'gap-1 py-3' : 'flex-row items-baseline gap-4 py-2.5'} classList={{ 'border-t border-border': index() > 0 }}>
                  <View class={TOUCH ? 'gap-0.5' : 'w-[264px] shrink-0 gap-0.5'}>
                    <Text class={`${TEXT_SIZE.small} font-medium text-foreground`}>{row().name}</Text>
                    <SeparatedText class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`} parts={[row().spec, use]} />
                  </View>
                  <Text class={`${TOUCH ? '' : 'flex-1'} min-w-0 text-foreground ${classOf(row().name)}`} classList={{ 'tabular-nums': row().name === 'metric' || row().name === 'caption', 'font-semibold': TITLES.includes(row().name) }}>
                    {sample}
                  </Text>
                </View>
              )
            }}
          </Each>
        </Card>
      </Section>
      <Section title={tx('字重和数字', 'Weight and numerals', '太さと数字', '字重和數字')} testID="gallery-type-weight">
        <View class="flex-row flex-wrap gap-4">
          <Card variant="outline" size="sm" class="grow basis-[240px]">
            <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('400 正文', '400 Body text', '400 本文', '400 正文')}</Text>
            <Text class={`${TEXT_SIZE.body} font-medium text-foreground`}>{tx('500 按钮、表头、标签', '500 Buttons, table headers, tags', '500 ボタン、表の見出し、タグ', '500 按鈕、表頭、標籤')}</Text>
            <Text class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{tx('600 标题', '600 Titles', '600 見出し', '600 標題')}</Text>
          </Card>
          <Card variant="outline" size="sm" class="grow basis-[240px]">
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{tx('tabular-nums，上下行对齐', 'tabular-nums keeps rows aligned', 'tabular-nums で上下の行がそろう', 'tabular-nums，上下行對齊')}</Text>
            <Text class={`${TEXT_SIZE.body} text-foreground tabular-nums text-right`}>1,111.10</Text>
            <Text class={`${TEXT_SIZE.body} text-foreground tabular-nums text-right`}>88,888.88</Text>
          </Card>
        </View>
      </Section>
    </View>
  )
}
