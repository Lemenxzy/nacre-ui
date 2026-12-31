import { Text, View, cleanup, signal, token } from 'nsh'
import { AiMark, Avatar, Button, Card, CheckRow, Field, Icon, SectionHeader, Tag, TEXT_SIZE, TextField, joinText } from 'nacre-ui'
import { ChatBubble, chatTextClass } from 'nacre-ui/chat'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

export function ButtonUsage() {
  const count = signal(0)
  return (
    <View class="flex-row items-center gap-2">
      <Button variant="primary" onPress={() => count.update((n) => n + 1)}>
        {tx('保存', 'Save', '保存', '儲存')}
      </Button>
      <Text testID="demo-button-count" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
        {count() ? `${tx('已保存次数', 'Times saved', '保存回数', '已儲存次數')} ${count()}` : tx('还没保存过', 'Not saved yet', 'まだ保存していません', '還沒儲存過')}
      </Text>
    </View>
  )
}

export function ButtonVariants() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button variant="primary">{tx('主按钮', 'Primary', 'プライマリ', '主按鈕')}</Button>
      <Button variant="secondary">{tx('次按钮', 'Secondary', 'セカンダリ', '次按鈕')}</Button>
      <Button variant="outline">{tx('描边', 'Outline', 'アウトライン', '描邊')}</Button>
      <Button variant="ghost">{tx('幽灵', 'Ghost', 'ゴースト', '幽靈')}</Button>
      <Button variant="subtle">{tx('次要', 'Subtle', '控えめ', '次要')}</Button>
      <Button tone="destructive">{tx('删除', 'Delete', '削除', '刪除')}</Button>
      <Button variant="link">{tx('链接', 'Link', 'リンク', '連結')}</Button>
      <Button variant="accent" trailingIcon="chevron-right">{tx('全部', 'All', 'すべて', '全部')}</Button>
    </View>
  )
}

export function ButtonTones() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button tone="warning" icon="pencil">{tx('写小记 00:42', 'Write note 00:42', 'メモを書く 00:42', '寫小記 00:42')}</Button>
      <Button tone="destructive" variant="primary" icon="phone-off">{tx('挂断', 'Hang up', '切断', '掛斷')}</Button>
      <Button tone="destructive" icon="trash">{tx('删除', 'Delete', '削除', '刪除')}</Button>
      <Button ink="brand" variant="ghost">{tx('编辑', 'Edit', '編集', '編輯')}</Button>
      <Button tone="destructive" variant="ghost">{tx('移除', 'Remove', '取り除く', '移除')}</Button>
    </View>
  )
}

export function ButtonSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <Button size={size}>{`${size} ${Number(token(`control-h-${size}`))}`}</Button>
      ))}
    </View>
  )
}

export function ButtonWithIcon() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button variant="primary" icon="plus">
        {tx('新增分类', 'New category', 'カテゴリを追加', '新增分類')}
      </Button>
      <Button variant="outline" icon="export" trailingIcon="chevron-down">
        {tx('导出', 'Export', 'エクスポート', '匯出')}
      </Button>
      <Button variant="secondary" icon="sparkles">
        {tx('AI 填写', 'Fill with AI', 'AI で入力', 'AI 填寫')}
      </Button>
    </View>
  )
}

function mockSave() {
  const state = signal<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const save = (fail = false) => {
    // 每次保存先清掉上次的成功和错误，只有这次成功才让 done 变成 true
    state.set('saving')
    timer = setTimeout(() => state.set(fail ? 'failed' : 'saved'), 1500)
  }
  return { state, save }
}

export function ButtonLoading() {
  const { state, save } = mockSave()
  return (
    <View class="flex-row items-center gap-2">
      <Button variant="primary" loading={state() === 'saving'} onPress={() => save()}>
        {tx('保存', 'Save', '保存', '儲存')}
      </Button>
      <Button testID="demo-button-sync" variant="outline" loading>
        {tx('同步', 'Sync', '同期', '同步')}
      </Button>
      <Button testID="demo-button-generate" loading loadingIcon={(state) => <AiMark state="write" size={state.size} color={state.color} />}>
        {tx('生成', 'Generate', '生成', '產生')}
      </Button>
    </View>
  )
}

export function ButtonDone() {
  const { state, save } = mockSave()
  const fail = signal(false)
  return (
    <View class="gap-2 items-start">
      <CheckRow testID="demo-button-fail" label={tx('模拟保存失败', 'Simulate a failed save')} checked={fail()} disabled={state() === 'saving'} onChange={(v) => fail.set(v)} />
      <View class="flex-row flex-wrap items-center gap-2">
        <Button testID="demo-button-done" variant="primary" loading={state() === 'saving'} done={state() === 'saved'} onPress={() => save(fail())}>
          {tx('保存', 'Save')}
        </Button>
        <If when={state() === 'failed'}>
          <Text accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-destructive-text`}>{tx('保存失败，请重试', 'Couldn’t save. Try again.')}</Text>
        </If>
      </View>
    </View>
  )
}

export function ButtonDisabled() {
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-2">
        <Button variant="primary" disabled>{tx('发布', 'Publish', '公開', '發佈')}</Button>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('先填写标题', 'Add a title first', '先にタイトルを入力', '先填寫標題')}</Text>
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Button variant="outline" icon="export" disabled>{tx('导出', 'Export', 'エクスポート', '匯出')}</Button>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('没有可导出的记录', 'Nothing to export', 'エクスポートする記録がありません', '沒有可匯出的記錄')}</Text>
      </View>
    </View>
  )
}

export function ButtonStates() {
  const name = tx('保存', 'Save', '保存', '儲存')
  const looks = [
    { label: 'primary', variant: 'primary' as const },
    { label: 'secondary', variant: 'secondary' as const },
    { label: 'outline', variant: 'outline' as const },
    { label: 'ghost', variant: 'ghost' as const },
    { label: 'plain', variant: 'plain' as const },
    { label: 'subtle', variant: 'subtle' as const },
    { label: 'float', variant: 'float' as const },
    { label: 'link', variant: 'link' as const },
    { label: 'accent', variant: 'accent' as const },
    { label: 'tone="destructive"', tone: 'destructive' as const },
    { label: 'primary + destructive', variant: 'primary' as const, tone: 'destructive' as const },
    { label: 'tone="warning"', tone: 'warning' as const },
  ]
  const states = [
    { label: tx('平常', 'Rest', '通常', '平常'), props: {} },
    { label: tx('打开着', 'Open', '開いている', '打開著'), props: { pressed: true, expanded: true } },
    { label: tx('加载', 'Loading', '読み込み中', '載入'), props: { loading: true } },
    { label: tx('禁用', 'Disabled', '無効', '停用'), props: { disabled: true } },
    { label: tx('加载又禁用', 'Loading and disabled', '読み込み中かつ無効', '載入又停用'), props: { loading: true, disabled: true } },
  ]
  return (
    <View class="gap-6">
      <Each of={['xs', 'sm', 'md', 'lg', 'inline'] as const}>
        {(size) => (
          <StateGrid labelWidth={160} columns={[size(), ...states.slice(1).map((state) => state.label)]}
            rows={looks.map((look) => ({ label: look.label, cells: states.map((state) => () => <Button size={size()} variant={look.variant} tone={look.tone} {...state.props}>{name}</Button>) }))} />
        )}
      </Each>
    </View>
  )
}

export function ButtonCustomIcon() {
  return (
    <View class="w-70 max-w-full gap-2">
      <Button
        variant="primary"
        size="md"
        icon={(state) => (
          <View class="items-center justify-center">
            <Icon name="phone" size={state.size} color={state.color} />
            <View class="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-primary-foreground" />
          </View>
        )}
      >
        {tx('接听', 'Answer', '応答', '接聽')} <Text class={`${TEXT_SIZE.small} text-primary-foreground`}>00:12</Text>
      </Button>
      <Button tone="warning" align="start" testID="button-align-start" icon={(state) => <Icon name="pencil" size={state.size} color={state.color} />}>
        {tx('话后处理 01:29', 'After-call work 01:29', '後処理 01:29', '話後處理 01:29')}
      </Button>
      <Button tone="warning" align="start" class="min-w-0" icon={(state) => <Icon name="pencil" size={state.size} color={state.color} />}>
        {joinText([tx('话后处理 01:29', 'After-call work 01:29', '後処理 01:29', '話後處理 01:29'), tx('回到这通电话写服务小记', 'back to this call to write the note', 'この通話に戻ってメモを書く', '回到這通電話寫服務小記')])}
      </Button>
    </View>
  )
}

export function ReplyEditor() {
  const gap = () => Number(token('control-gap-sm'))
  const initial = {
    name: 'Maya',
    message: tx('你好！有什么可以帮你的吗？', 'Welcome! How can I help you?', 'こんにちは。どのようなご用件ですか？', '你好！有甚麼可以幫到你？'),
  }
  const name = signal(initial.name)
  const message = signal(initial.message)
  const versions = signal<(typeof initial)[]>([])
  const saved = () => versions().at(-1)
  const changed = () => name() !== saved()?.name || message() !== saved()?.message
  const valid = () => !!name().trim() && !!message().trim()
  const canUndo = () => !!saved() || name() !== initial.name || message() !== initial.message
  const undo = () => {
    if (!changed()) versions.update(list => list.slice(0, -1))
    const previous = saved() ?? initial
    name.set(previous.name)
    message.set(previous.message)
  }
  const save = () => versions.update(list => [...list, { name: name(), message: message() }])
  const hint = () => !name().trim() ? tx('先填写客服昵称', 'Add an agent name', '担当者名を入力', '先填寫客服暱稱')
    : !message().trim() ? tx('先填写消息内容', 'Add a message', '本文を入力', '先填寫訊息內容')
    : !changed() ? tx('没有新的修改', 'No new changes', '新しい変更はありません', '沒有新的修改')
    : `${tx('已保存版本', 'Saved versions', '保存済みの版', '已儲存版本')} ${versions().length}`
  return (
    <Card variant="tile" class="w-96 max-w-full">
      <SectionHeader title={tx('自动欢迎语', 'Welcome message', 'あいさつメッセージ', '自動歡迎語')}
        action={<Tag variant="status" tone={changed() ? 'warning' : 'success'}
          label={changed() ? tx('草稿', 'Draft', '下書き', '草稿') : tx('已保存', 'Saved', '保存済み', '已儲存')} />} />
      <Field size="sm" label={tx('客服昵称', 'Agent name', '担当者名', '客服暱稱')}>
        <TextField value={name()} maxLength={20} onChange={name.set} />
      </Field>
      <Field size="sm" label={tx('消息内容', 'Message', '本文', '訊息內容')}>
        <TextField multiline rows={2} maxLength={80} counter value={message()} onChange={message.set} />
      </Field>
      <View class="flex-row items-end py-2" style={{ gap: gap() + 2 }}>
        <Avatar size={32} name={name().trim() || '?'} />
        <View class="shrink min-w-0">
          <ChatBubble side="incoming" first last author={name().trim()}>
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')} line-clamp-3`}>{message().trim() || '…'}</Text>
          </ChatBubble>
        </View>
      </View>
      <View class="flex-row items-center" style={{ gap: gap() + 2 }}>
        {/* 按钮点不了时，原因写在同一行左边 */}
        <Text testID="demo-reply-hint" class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{hint()}</Text>
        <Button variant="secondary" disabled={!canUndo()} onPress={undo}>
          {tx('撤销', 'Undo', '元に戻す', '復原')}
        </Button>
        <Button variant="primary" disabled={!changed() || !valid()} onPress={save}>
          {tx('保存', 'Save', '保存', '儲存')}
        </Button>
      </View>
    </Card>
  )
}
