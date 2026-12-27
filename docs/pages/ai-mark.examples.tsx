import { Text, View, cleanup, signal } from 'nsh'
import { AiMark, Button, IconButton, TEXT_SIZE } from 'nacre-ui'
import type { AiMarkProps, ColorToken } from 'nacre-ui'
import { tx } from '../i18n'

export function AiMarkUsage() {
  const states = () => [
    { state: 'rest', label: tx('静止', 'At rest', '待機', '靜止') },
    { state: 'think', label: tx('思考', 'Thinking', '思考中', '思考') },
    { state: 'search', label: tx('查资料', 'Searching', '検索中', '查資料') },
    { state: 'write', label: tx('输出', 'Writing', '出力中', '輸出') },
    { state: 'done', label: tx('完成', 'Done', '完了', '完成') },
    { state: 'fail', label: tx('失败', 'Failed', '失敗', '失敗') },
  ] as const
  return (
    <View class="flex-row flex-wrap gap-6">
      <Each of={states()}>
        {(item) => (
          <View class="items-center gap-2">
            <View class="flex-row items-center gap-3">
              <AiMark testID={`ai-mark-${item().state}`} state={item().state} size={64} />
              <AiMark state={item().state} />
            </View>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{item().label}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}

export function AiMarkSequence() {
  const steps = (): { state: NonNullable<AiMarkProps['state']>; label: string; hold: number }[] => [
    { state: 'rest', label: tx('智能回复', 'Smart reply', 'スマート返信', '智能回覆'), hold: 0 },
    { state: 'think', label: tx('正在思考', 'Thinking', '考えています', '正在思考'), hold: 3400 },
    { state: 'search', label: tx('正在查知识库', 'Searching the knowledge base', 'ナレッジを検索しています', '正在查知識庫'), hold: 2800 },
    { state: 'write', label: tx('正在回答', 'Writing the answer', '回答を書いています', '正在回答'), hold: 3000 },
    { state: 'done', label: tx('回答完成', 'Answer ready', '回答が完了しました', '回答完成'), hold: 0 },
  ]
  const at = signal(0)
  let timer: ReturnType<typeof setTimeout> | undefined
  const go = (index: number) => {
    at.set(index)
    const { hold } = steps()[index]
    if (hold) timer = setTimeout(() => go(index + 1), hold)
  }
  cleanup(() => clearTimeout(timer))
  return (
    <View class="flex-row items-center gap-4">
      <Button testID="ai-mark-play" variant="outline" disabled={steps()[at()].hold > 0} onPress={() => go(1)}>
        {tx('播放', 'Play', '再生', '播放')}
      </Button>
      <View class="flex-row items-center gap-2">
        <AiMark testID="ai-mark-sequence" state={steps()[at()].state} size={20} />
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{steps()[at()].label}</Text>
      </View>
    </View>
  )
}

export function AiMarkInButtons() {
  const busy = signal(false)
  const run = () => {
    busy.set(true)
    setTimeout(() => busy.set(false), 4000)
  }
  const mark = (state: { size: number; color: ColorToken }) => <AiMark size={state.size} color={state.color} />
  const working = (state: { size: number; color: ColorToken }) => <AiMark testID="ai-mark-loading" state="write" size={state.size} color={state.color} />
  return (
    <View class="flex-row items-center gap-2">
      <Button testID="ai-mark-button" icon={mark} loadingIcon={working} loading={busy()} onPress={run}>
        {tx('AI 填写', 'Fill with AI', 'AI で入力', 'AI 填寫')}
      </Button>
      <IconButton testID="ai-mark-icon-button" icon={mark} loadingIcon={(state) => <AiMark state="write" size={state.size} color={state.color} />} loading={busy()} label={tx('AI 生成', 'Generate with AI', 'AI で生成', 'AI 生成')} onPress={run} />
    </View>
  )
}
