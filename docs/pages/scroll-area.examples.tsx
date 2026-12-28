import { Text, View, reduceMotion, signal } from 'nsh'
import type { ScrollRef } from 'nsh'
import { Button, CheckRow, ScrollArea, Tag, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { tx } from '../i18n'

const topics = () => [
  tx('开户进度查询', 'Account opening status', '口座開設の進捗確認', '開戶進度查詢'),
  tx('出金未到账', 'Withdrawal not received', '出金が未着', '出金未到賬'),
  tx('修改绑定手机号', 'Change linked phone number', '登録電話番号の変更', '修改綁定手機號'),
  tx('港股打新规则', 'HK IPO subscription rules', '香港株 IPO 申込ルール', '港股打新規則'),
  tx('美股盘前交易', 'US pre-market trading', '米国株プレマーケット取引', '美股盤前交易'),
  tx('账户冻结申诉', 'Account freeze appeal', '口座凍結への異議申立て', '賬戶凍結申訴'),
  tx('佣金套餐咨询', 'Commission plan inquiry', '手数料プランの問い合わせ', '佣金套餐諮詢'),
  tx('资金划转失败', 'Fund transfer failed', '資金振替の失敗', '資金劃轉失敗'),
  tx('登录设备异常', 'Unusual login device', 'ログイン端末の異常', '登錄設備異常'),
  tx('资料补充提醒', 'Document reminder', '書類追加のお知らせ', '資料補充提醒'),
  tx('期权权限开通', 'Options trading permission', 'オプション取引権限の開設', '期權權限開通'),
  tx('结单下载', 'Statement download', '取引報告書のダウンロード', '結單下載'),
  tx('汇率换算', 'Currency conversion', '為替換算', '匯率換算'),
  tx('分红到账时间', 'Dividend payment date', '配当の入金時期', '分紅到賬時間'),
  tx('税表填写', 'Tax form', '税務書類の記入', '稅表填寫'),
  tx('注销账户', 'Close account', '口座の解約', '註銷賬戶'),
]

export function ScrollAreaUsage() {
  const fade = signal(true)
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-65 max-w-full'} gap-2`}>
      <CheckRow testID="demo-scroll-fade" checked={fade()} onChange={(checked) => fade.set(checked)}
        label={tx('显示边缘渐隐', 'Fade scrollable edges', '端をフェード表示', '顯示邊緣漸隱')} />
      {/* 高度停在一行中间，最后一行露一半，看得出下面还有 */}
      <View class={TOUCH ? 'h-45' : 'h-47.5 rounded-xl border border-border'}>
        <ScrollArea testID="demo-scrollarea-v" fade={fade()} focusable accessibilityLabel={tx('咨询主题', 'Inquiry topics', '問い合わせのテーマ', '諮詢主題')} class={TOUCH ? 'flex-1' : 'flex-1 rounded-[13px]'}>
          <View class="p-3 gap-2">
            {topics().map((topic) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{topic}</Text>)}
          </View>
        </ScrollArea>
      </View>
    </View>
  )
}

const transcript = () => [
  tx('客户：你好，我上周五申请的出金到现在还没到账。', 'Customer: Hi, the withdrawal I requested last Friday still hasn’t arrived.', '顧客：こんにちは。先週金曜に申請した出金がまだ届いていません。', '客戶：你好，我上週五申請的出金到現在還沒到賬。'),
  tx('坐席：您好，我帮您查一下。出金申请已于周一审核通过，银行处理一般需要 1–3 个工作日。', 'Agent: Hello, let me check. Your withdrawal was approved on Monday, and banks usually take 1–3 business days to process it.', 'エージェント：お調べします。出金申請は月曜に承認済みで、銀行の処理には通常 1–3 営業日かかります。', '坐席：您好，我幫您查一下。出金申請已於週一審核通過，銀行處理一般需要 1–3 個工作日。'),
  tx('客户：收款银行是汇丰，会不会更慢？', 'Customer: The receiving bank is HSBC. Will it take longer?', '顧客：受取銀行は HSBC ですが、もっと遅くなりますか？', '客戶：收款銀行是匯豐，會不會更慢？'),
  tx('坐席：汇丰通常在 2 个工作日内入账；如果周四还没收到，请把银行流水截图发给我，我为您提交加急工单。', 'Agent: HSBC usually credits within 2 business days; if it hasn’t arrived by Thursday, send me a screenshot of your bank statement and I’ll file an urgent ticket for you.', 'エージェント：HSBC は通常 2 営業日以内に入金されます。木曜までに届かなければ、銀行明細のスクリーンショットを送ってください。至急のチケットを起票します。', '坐席：匯豐通常在 2 個工作日內入賬；如果週四還沒收到，請把銀行流水截圖發給我，我為您提交加急工單。'),
  tx('客户：好的，谢谢。', 'Customer: OK, thanks.', '顧客：わかりました、ありがとうございます。', '客戶：好的，謝謝。'),
  tx('坐席：不客气。另外提醒您，收款账户的姓名要和开户姓名一致，否则银行会退回。', 'Agent: You’re welcome. One more thing: the name on the receiving account must match your account name, or the bank will return the funds.', 'エージェント：どういたしまして。受取口座の名義は口座名義と一致している必要があります。異なる場合は銀行から返金されます。', '坐席：不客氣。另外提醒您，收款賬戶的姓名要和開戶姓名一致，否則銀行會退回。'),
  tx('客户：姓名是一致的。', 'Customer: The names match.', '顧客：名義は一致しています。', '客戶：姓名是一致的。'),
  tx('坐席：好的，那请留意到账短信。', 'Agent: Great. Watch for the credit notification.', 'エージェント：では、入金通知をお待ちください。', '坐席：好的，那請留意到賬短信。'),
]

export function ScrollAreaPlain() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-xl border border-border'} h-44`}>
      <ScrollArea testID="demo-transcript" focusable accessibilityLabel={tx('通话转写', 'Call transcript', '通話の文字起こし', '通話轉寫')} class={TOUCH ? 'flex-1' : 'flex-1 rounded-[13px]'}>
        <View class="p-3 gap-2">
          {transcript().map((line) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{line}</Text>)}
        </View>
      </ScrollArea>
    </View>
  )
}

const replies = () => [
  tx('您好，请问有什么可以帮您？', 'Hello, how can I help you?', 'こんにちは、どのようなご用件でしょうか？', '您好，請問有甚麼可以幫您？'),
  tx('请稍等，我帮您查询一下', 'One moment, let me look that up', '少々お待ちください、お調べします', '請稍等，我幫您查詢一下'),
  tx('已为您提交工单', 'I’ve filed a ticket for you', 'チケットを起票しました', '已為您提交工單'),
  tx('请提供开户手机号', 'Please provide the phone number on your account', '口座開設時の電話番号を教えてください', '請提供開戶手機號'),
  tx('感谢您的耐心等待', 'Thank you for your patience', 'お待たせしました', '感謝您的耐心等待'),
  tx('还有其他问题吗？', 'Anything else I can help with?', 'ほかにご質問はありますか？', '還有其他問題嗎？'),
]

export function ScrollAreaHorizontal() {
  return (
    <View class={TOUCH ? 'w-full' : 'w-80 max-w-full rounded-xl border border-border'}>
      <ScrollArea horizontal fade focusable accessibilityLabel={tx('快捷回复', 'Quick replies', 'クイック返信', '快捷回覆')} class={TOUCH ? undefined : 'rounded-[13px]'} contentClass="flex-row gap-2 p-3">
        {replies().map((text) => <Tag variant="soft" label={text} />)}
      </ScrollArea>
    </View>
  )
}

export function ScrollAreaEdges() {
  let list: ScrollRef | undefined
  let placed = false
  // 第一次排好就停到上次读到的地方，不带动画；之后不再动它
  const place = () => {
    if (placed) return
    placed = true
    list?.scrollTo({ y: 68, animated: false })
  }
  return (
    <View class={TOUCH ? 'gap-4' : 'flex-row flex-wrap gap-4'}>
      <View class={TOUCH ? 'h-42.5' : 'w-50 h-42.5 rounded-xl border border-border'}>
        <ScrollArea testID="demo-scroll-middle" fade focusable accessibilityLabel={tx('上次读到的主题', 'Topics, where you left off', '前回の続きのテーマ', '上次讀到的主題')} scrollRef={(node) => { list = node }} onLayout={place} class={TOUCH ? 'flex-1' : 'flex-1 rounded-[13px]'}>
          <View class="p-3 gap-2">
            {topics().map((topic) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{topic}</Text>)}
          </View>
        </ScrollArea>
      </View>
      <View class={TOUCH ? 'h-42.5' : 'w-50 h-42.5 rounded-xl border border-border'}>
        <ScrollArea testID="demo-scroll-fits" fade focusable accessibilityLabel={tx('常用主题', 'Common topics', 'よく使うテーマ', '常用主題')} class={TOUCH ? 'flex-1' : 'flex-1 rounded-[13px]'}>
          <View class="p-3 gap-2">
            {topics().slice(0, 4).map((topic) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{topic}</Text>)}
          </View>
        </ScrollArea>
      </View>
    </View>
  )
}

export function ScrollAreaOnScroll() {
  let scroll: ScrollRef | undefined
  const offset = signal(0)
  return (
    <View class="w-65 max-w-full gap-2">
      <View class="h-41.5 rounded-xl border border-border">
        <ScrollArea testID="demo-offset-list" focusable accessibilityLabel={tx('会话记录', 'Chat history', '会話記録', '會話記錄')} scrollRef={(node) => { scroll = node }}
          scrollEventThrottle={50} fade class="flex-1 rounded-[13px]" onScroll={(e) => offset.set(Math.round(e.offset.y))}>
          <View class="p-3 gap-2">
            {Array.from({ length: 20 }, (_, i) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('会话记录', 'Chat history', '会話記録', '會話記錄') + ' ' + (i + 1)}</Text>)}
          </View>
        </ScrollArea>
      </View>
      <View class="flex-row">
        <Button testID="demo-scroll-top" size="sm" disabled={offset() <= 0} onPress={() => scroll?.scrollTo({ y: 0, animated: !reduceMotion() })}>
          {tx('回到顶部', 'Back to top', '先頭に戻る', '返回頂部')}
        </Button>
      </View>
      <Text testID="demo-scroll-offset" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{offset() > 0 ? tx('已向下滚动', 'Scrolled down', '下にスクロール済み', '已向下捲動') + ` ${offset()}pt` : tx('在顶部', 'At the top', '先頭', '在頂部')}</Text>
    </View>
  )
}
