import { Text, View, signal } from 'nsh'
import { Button, toast, TEXT_SIZE, TOUCH } from 'nacre-ui'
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
