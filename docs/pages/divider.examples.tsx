import { Text, View } from 'nsh'
import { Button, Card, Divider, Icon, IconButton, SectionHeader, TEXT_SIZE, SeparatedText } from 'nacre-ui'
import { tx } from '../i18n'

export function DividerUsage() {
  return (
    <View class="w-80 max-w-full gap-3">
      <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('进行中的会话', 'Ongoing chats', '対応中のチャット', '進行中的會話')}</Text>
      <Divider testID="demo-divider-h" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('已结束的会话', 'Ended chats', '終了したチャット', '已結束的會話')}</Text>
    </View>
  )
}

export function DividerVertical() {
  return (
    <View class="h-7 flex-row items-center gap-2">
      <IconButton icon="copy" size="sm" label={tx('复制', 'Copy', 'コピー', '複製')} />
      <IconButton icon="reply" size="sm" label={tx('引用回复', 'Quote reply', '引用して返信', '引用回覆')} />
      <Divider testID="demo-divider-v" vertical />
      <IconButton icon="trash" size="sm" label={tx('撤回', 'Revoke', '送信取消', '撤回')} />
    </View>
  )
}

export function DividerFixed() {
  return (
    <View class="h-10 flex-row items-center gap-2">
      <IconButton icon="minus" label={tx('缩小', 'Zoom out', '縮小', '縮小')} />
      <IconButton icon="plus" label={tx('放大', 'Zoom in', '拡大', '放大')} />
      <Divider testID="demo-divider-fixed" vertical length="md" />
      <IconButton icon="trash" label={tx('删除', 'Delete', '削除', '刪除')} />
    </View>
  )
}

export function DividerMeta() {
  return (
    <View class="flex-row items-center gap-2">
      <View class="flex-row items-center gap-1">
        <Icon name="history" size={12} color="muted-foreground" />
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>11-22 14:05</Text>
      </View>
      <Divider testID="demo-divider-meta" vertical length="sm" />
      <View class="flex-row items-center gap-1">
        <Icon name="globe" size={12} color="muted-foreground" />
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{tx('网页', 'Web', 'Web', '網頁')}</Text>
      </View>
      <Divider vertical length="sm" />
      <View class="flex-row items-center gap-1">
        <Icon name="user" size={12} color="muted-foreground" />
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源')}</Text>
      </View>
    </View>
  )
}

export function DividerInCard() {
  return (
    <Card size="sm">
      <SectionHeader title={tx('客户资料', 'Customer info', '顧客情報', '客戶資料')} action={<Button testID="demo-divider-edit" size="sm" variant="outline">{tx('编辑', 'Edit', '編集', '編輯')}</Button>} />
      <View class="gap-1">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('姓名：林嘉怡', 'Name: Lin Jiayi', '氏名：Lin Jiayi', '姓名：林嘉怡')}</Text>
        <SeparatedText parts={[tx('账户：港股', 'Accounts: HK stocks', '口座：香港株', '帳戶：港股'), tx('美股', 'US stocks', '米国株', '美股')]} class={`${TEXT_SIZE.small} text-muted-foreground`} />
      </View>
      <Divider testID="demo-divider-card" />
      <View class="gap-1">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('最近来访：11-22 14:05', 'Last visit: 11-22 14:05', '最終来訪：11-22 14:05', '最近來訪：11-22 14:05')}</Text>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('服务坐席：陈智源', 'Agent: Chen Zhiyuan', '担当オペレーター：Chen Zhiyuan', '服務坐席：陈智源')}</Text>
      </View>
    </Card>
  )
}
