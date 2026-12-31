import { Text, View, signal } from 'nsh'
import { RecordDisclosure, Tag, TEXT_SIZE, joinRecordParts } from 'nacre-ui'
import { tx } from '../i18n'

const calls = () => [
  {
    id: 'c1',
    title: ['12-09 18:05', tx('呼入', 'Inbound', '着信', '呼入'), tx('香港热线', 'Hong Kong hotline', '香港ホットライン', '香港熱線')],
    meta: [tx('3 分 12 秒', '3 min 12 s', '3 分 12 秒', '3 分 12 秒'), tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')],
    summary: tx('客户已补交地址证明，待审核后回电。', 'The customer sent proof of address; call back after review.', 'お客様が住所証明を提出済み。審査後に折り返し。', '客戶已補交地址證明，待審核後回電。'),
    status: tx('已接通', 'Connected', '通話済み', '已接通'),
    talked: true,
  },
  {
    id: 'c2',
    title: ['12-08 09:40', tx('呼出', 'Outbound', '発信', '呼出')],
    meta: [tx('等待 41 秒', 'Waited 41 s', '待機 41 秒', '等待 41 秒'), tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源')],
    summary: '',
    status: tx('未接通', 'Not connected', '未応答', '未接通'),
    talked: false,
  },
]

export function RecordDisclosureUsage() {
  const open = signal<string | null>(null)
  return (
    <View class="w-80 max-w-full">
      {calls().map((call) => (
        <RecordDisclosure
          testID={`record-${call.id}`}
          toggleTestID={`record-toggle-${call.id}`}
          accessibilityLabel={joinRecordParts([...call.title, call.status])}
          title={call.title}
          meta={call.meta}
          summary={call.summary}
          status={<Tag variant="status" tone={call.talked ? 'success' : 'destructive'} label={call.status} />}
          expanded={open() === call.id}
          onPress={() => open.set(open() === call.id ? null : call.id)}
        >
          <Text testID={`record-detail-${call.id}`} class={`${TEXT_SIZE.small} text-foreground`}>
            {tx('录音、转写与小记放在这里。', 'The recording, transcript and notes go here.', '録音・文字起こし・メモをここに表示します。', '錄音、轉寫與小記放在這裡。')}
          </Text>
        </RecordDisclosure>
      ))}
    </View>
  )
}

export function RecordDisclosurePending() {
  const expanded = signal(false)
  const ready = signal(false)
  return (
    <View class="w-80 max-w-full">
      <RecordDisclosure
        toggleTestID="record-pending-toggle"
        pendingTestID="record-pending-loader"
        title={['12-07 11:20', tx('呼入', 'Inbound', '着信', '呼入')]}
        status={<Tag variant="status" tone="success" label={tx('已接通', 'Connected', '通話済み', '已接通')} />}
        loading={!ready()}
        expanded={expanded()}
        onPress={() => {
          expanded.update((v) => !v)
          if (expanded()) setTimeout(() => ready.set(true), 600)
        }}
      >
        <Text testID="record-pending-detail" class={`${TEXT_SIZE.small} text-foreground`}>
          {tx('详情到了才展开，高度一次到位。', 'Opens once the details arrive, at full height in one go.', '詳細が届いてから一度で開きます。', '詳情到了才展開，高度一次到位。')}
        </Text>
      </RecordDisclosure>
    </View>
  )
}
