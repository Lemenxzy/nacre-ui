import { Text, View, signal } from 'nsh'
import { Button, OverlayScope, ToastHost, toast, TEXT_SIZE, TOUCH, useOverlayWindow } from 'nacre-ui'
import { tx } from '../i18n'

export function ToastUsage() {
  return (
    <Button onPress={() => toast.show({ tone: 'success', message: tx('已保存', 'Saved', '保存しました', '已儲存'), essential: TOUCH })}>
      {tx('保存', 'Save', '保存', '儲存')}
    </Button>
  )
}

export function ToastTones() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button variant="outline" onPress={() => toast.show({ message: tx('已复制会话链接', 'Chat link copied', 'チャットのリンクをコピーしました', '已複製會話連結') })}>{tx('提示', 'Info', '情報', '提示')}</Button>
      <Button variant="outline" onPress={() => toast.show({ tone: 'success', message: tx('已转接给陈智源', 'Transferred to Chen Zhiyuan', 'Chen Zhiyuan に転送しました', '已轉接給陳智源'), essential: TOUCH })}>{tx('成功', 'Success', '成功', '成功')}</Button>
      <Button variant="outline" onPress={() => toast.show({ tone: 'warning', message: tx('客户已离线，消息将在上线后送达', 'The customer is offline; the message will be delivered when they’re back online', '顧客はオフラインです。オンラインになったらメッセージが届きます', '客戶已離線，訊息將在上線後送達') })}>{tx('警告', 'Warning', '警告', '警告')}</Button>
      <Button variant="outline" onPress={() => toast.show({ tone: 'destructive', message: tx('发送失败，请检查网络', 'Failed to send. Check your network.', '送信に失敗しました。ネットワークを確認してください', '發送失敗，請檢查網絡') })}>{tx('错误', 'Error', 'エラー', '錯誤')}</Button>
    </View>
  )
}

export function ToastRetry() {
  const attempts = signal(0)
  const send = () => {
    attempts.update((n) => n + 1)
    toast.show({ tone: 'destructive', message: tx('网络异常，消息未发出', 'Network error. The message wasn’t sent.', 'ネットワークエラーのため、メッセージは送信されませんでした', '網絡異常，訊息未發出'), action: { label: tx('重试', 'Retry', '再試行', '重試'), onPress: send } })
  }
  return (
    <View class="flex-row items-center gap-3">
      <Button variant="outline" onPress={send}>{tx('发送消息', 'Send message', 'メッセージを送信', '發送訊息')}</Button>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`${tx('已尝试 ', 'Attempts: ', '試行 ', '已嘗試 ')}${attempts()}${tx(' 次', '', ' 回', ' 次')}`}</Text>
    </View>
  )
}

export function ToastKeyed() {
  return (
    <Button
      variant="outline"
      onPress={() =>
        toast.show({
          tone: 'destructive',
          key: 'customer-profile-error',
          message: tx('客户资料加载失败', 'Failed to load customer profile', '顧客情報を読み込めませんでした', '客戶資料載入失敗'),
          description: tx('服务暂时不可用，请稍后重试；多次失败请联系管理员。', 'The service is temporarily unavailable. Try again later; if it keeps failing, contact your administrator.', 'サービスは一時的に利用できません。しばらくしてから再試行してください。繰り返し失敗する場合は管理者に連絡してください。', '服務暫時不可用，請稍後重試；多次失敗請聯絡管理員。'),
          duration: 10000,
        })
      }
    >
      {tx('加载客户资料', 'Load customer profile', '顧客情報を読み込む', '載入客戶資料')}
    </Button>
  )
}

/** 一次转接三个会话，结果同时回来：三条叠着，失败的那条原因很长 */
export function ToastStacked() {
  const retry = () => toast.show({ tone: 'success', message: tx('李文静的会话已转接给港股开户组', 'Li Wenjing’s chat was transferred to HK Account Opening', 'リー・ウェンジンのチャットを香港株口座開設チームに転送しました', '李文靜的會話已轉接給港股開戶組'), essential: TOUCH })
  const transfer = () => {
    toast.show({ tone: 'success', message: tx('陈智源的会话已转接给港股开户组', 'Chen Zhiyuan’s chat was transferred to HK Account Opening', 'チェン・ジーユエンのチャットを香港株口座開設チームに転送しました', '陳智源的會話已轉接給港股開戶組'), essential: TOUCH })
    toast.show({ tone: 'warning', message: tx('周可欣已离线，上线后再转接', 'Zhou Kexin is offline and will be transferred when back online', 'ジョウ・カーシンはオフラインです。オンラインになったら転送します', '周可欣已離線，上線後再轉接') })
    toast.show({
      tone: 'destructive',
      message: tx('李文静的会话没有转出', 'Li Wenjing’s chat was not transferred', 'リー・ウェンジンのチャットを転送できませんでした', '李文靜的會話沒有轉出'),
      description: tx(
        '港股开户组今天的接待已满 40 个，18:00 后不再接收转接。可以先留在自己名下，明天 9:00 恢复接待后再转；客户着急时，转给同一天值班的综合组，或请组长临时调高接待上限。',
        'HK Account Opening has reached its limit of 40 chats today and takes no transfers after 18:00. Keep the chat for now and transfer it when the team reopens at 9:00 tomorrow. If the customer can’t wait, transfer it to the general team on duty today, or ask the team lead to raise the limit.',
        '香港株口座開設チームは本日の上限 40 件に達し、18:00 以降は転送を受け付けません。いったん自分の担当のままにし、明日 9:00 に受付が再開してから転送してください。お急ぎの場合は本日当番の総合チームに転送するか、リーダーに上限の引き上げを依頼してください。',
        '港股開戶組今天的接待已滿 40 個，18:00 後不再接收轉接。可以先留在自己名下，明天 9:00 恢復接待後再轉；客戶著急時，轉給同一天值班的綜合組，或請組長臨時調高接待上限。',
      ),
      action: { label: tx('重试', 'Retry', '再試行', '重試'), onPress: retry },
    })
  }
  return (
    <Button testID="demo-toast-stacked" variant="outline" onPress={transfer}>
      {tx('转接选中的 3 个会话', 'Transfer the 3 selected chats', '選択した 3 件のチャットを転送', '轉接選中的 3 個會話')}
    </Button>
  )
}

/** 自己开的窗口：内容包一层 OverlayScope，里面挂一次 ToastHost。这一块代替第二个窗口 */
export function ToastHostUsage() {
  return (
    <OverlayScope class="w-90 max-w-full">
      <TicketWindow />
      <ToastHost />
    </OverlayScope>
  )
}

function TicketWindow() {
  const window = useOverlayWindow()
  return (
    <View class="px-4 py-3 flex-row items-center justify-between gap-3 rounded-xl bg-card border border-border">
      <Text class={`${TEXT_SIZE.body} text-foreground tabular-nums`}>{tx('工单 C20261125', 'Ticket C20261125', 'チケット C20261125', '工單 C20261125')}</Text>
      <Button testID="demo-toast-host" onPress={() => toast.show({ message: tx('已复制工单号', 'Ticket number copied', 'チケット番号をコピーしました', '已複製工單號'), window })}>
        {tx('复制工单号', 'Copy ticket number', 'チケット番号をコピー', '複製工單號')}
      </Button>
    </View>
  )
}
