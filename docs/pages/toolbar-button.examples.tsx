import { Text, View, signal } from 'nsh'
import { Icon, ToolbarButton, TEXT_SIZE, joinText } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

export function ToolbarButtonUsage() {
  const translating = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-0.5">
      <ToolbarButton icon="zap" label={tx('快捷语', 'Quick replies', '定型文', '快捷語')} shortcut="⌘/" />
      <ToolbarButton icon="translate" label={tx('自动翻译', 'Auto-translate', '自動翻訳', '自動翻譯')} pressed={translating()} onPress={() => translating.update((v) => !v)} />
      <ToolbarButton icon="sparkles" label={tx('写作助手', 'Writing assistant', '文章アシスタント', '寫作助手')} />
    </View>
  )
}

export function ToolbarButtonCompact() {
  const quoted = signal(true)
  return (
    <View class="flex-row flex-wrap items-center gap-0.5">
      <ToolbarButton display="icon" icon="quote" label={tx('引用', 'Quote', '引用', '引用')} pressed={quoted()} onPress={() => quoted.update((v) => !v)} />
      <ToolbarButton display="icon" icon="pencil" label={tx('编辑', 'Edit', '編集', '編輯')} />
      <ToolbarButton display="icon" icon="zap" label={tx('快捷语', 'Quick replies', '定型文', '快捷語')} shortcut="⌘/" />
      <ToolbarButton display="icon" icon="eraser" label={tx('清除格式', 'Clear formatting', '書式をクリア', '清除格式')} />
    </View>
  )
}

export function ToolbarButtonStates() {
  const open = signal(false)
  return (
    <View class="gap-2">
      <View class="flex-row flex-wrap items-center gap-0.5">
        <ToolbarButton display="icon" icon="more" label={tx('更多格式', 'More formatting', 'その他の書式', '更多格式')} pressed={open()} expanded={open()} onPress={() => open.update((v) => !v)} />
        <ToolbarButton icon="sparkles" label={tx('写作助手', 'Writing assistant', '文章アシスタント', '寫作助手')} tooltip={tx('先输入一段文字', 'Type something first', '先に文字を入力してください', '先輸入一段文字')} disabled />
        <ToolbarButton
          icon="star"
          label={tx('邀请评价', 'Invite rating', '評価を依頼', '邀請評價')}
          tooltip={tx('客户已完成评价', 'The customer has rated', 'お客様は評価済みです', '客戶已完成評價')}
          disabled
        />
      </View>
      <If when={open()}>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('弹出的面板开着', 'The panel it opens is showing', '開いたパネルを表示中', '彈出的面板開著')}</Text>
      </If>
    </View>
  )
}

/** 反色按钮下面垫的那块底，圆角和按钮同心：xs 按钮圆角 8，让出 6；其余 10，让出 4 */
const GROUND = { xs: 'p-1.5 -mx-1.5 rounded-xl', sm: 'p-1 -mx-1 rounded-xl', md: 'p-1 -mx-1 rounded-xl' }

export function ToolbarButtonTable() {
  const name = tx('静音', 'Mute', 'ミュート', '靜音')
  const looks = [
    { label: 'toolbar', props: {} },
    { label: 'control', props: { variant: 'control' as const } },
    { label: 'inverse', ground: 'bg-primary', props: { surface: 'inverse' as const } },
  ]
  const states = [
    { label: tx('平常', 'Rest', '通常', '平常'), props: {} },
    { label: tx('开着', 'On', 'オン', '開著'), props: { pressed: true } },
    { label: tx('禁用', 'Disabled', '無効', '停用'), props: { disabled: true } },
    { label: tx('开着又禁用', 'On and disabled', 'オンかつ無効', '開著又停用'), props: { pressed: true, disabled: true } },
  ]
  const displays = ['labeled', 'icon'] as const
  return (
    <View class="gap-6">
      <Each of={['xs', 'sm', 'md'] as const}>
        {(size) => (
          <StateGrid labelWidth={120} cellWidth={112} columns={[size(), ...states.slice(1).map((state) => state.label)]}
            rows={looks.flatMap((look) => displays.map((display) => ({
              label: joinText([look.label, display]),
              cells: states.map((state) => () => <View class={look.ground ? `${GROUND[size()]} ${look.ground}` : ''}><ToolbarButton size={size()} display={display} icon="volume" pressedIcon="volume-off" label={name} {...look.props} {...state.props} /></View>),
            })))} />
        )}
      </Each>
    </View>
  )
}

export function ToolbarButtonCustomIcon() {
  return (
    <View class="flex-row flex-wrap items-center gap-0.5">
      <ToolbarButton
        label={tx('邀请评价', 'Invite rating', '評価を依頼', '邀請評價')}
        icon={(state) => (
          <View class="items-center justify-center">
            <Icon name="star" size={state.size} color={state.color} />
            <View class="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-primary" />
          </View>
        )}
      />
    </View>
  )
}

export function ToolbarButtonEmoji() {
  const picked = signal('')
  return (
    <View class="gap-2">
      <View class="flex-row">
        {['😊', '🙏', '👍', '❤️', '🎉', '👋'].map((emoji) => (
          <ToolbarButton display="icon" label={emoji} onPress={() => picked.set(emoji)}>
            {emoji}
          </ToolbarButton>
        ))}
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{picked() ? `${tx('已插入', 'Inserted', '挿入しました', '已插入')} ${picked()}` : tx('点一个表情', 'Pick an emoji', '絵文字を選んでください', '點一個表情')}</Text>
    </View>
  )
}

export function ToolbarButtonInverse() {
  const muted = signal(false)
  const held = signal(true)
  return (
    <View class="w-70 max-w-full p-1 rounded-xl bg-primary flex-row gap-1">
      <ToolbarButton surface="inverse" class="flex-1 min-w-0" icon="volume" pressedIcon="volume-off" label={tx('静音', 'Mute', 'ミュート', '靜音')} pressed={muted()} onPress={() => muted.update((v) => !v)} />
      <ToolbarButton surface="inverse" class="flex-1 min-w-0" icon="pause" label={tx('保持', 'Hold', '保留', '保持')} pressed={held()} onPress={() => held.update((v) => !v)} />
      <ToolbarButton surface="inverse" class="flex-1 min-w-0" icon="phone" label={tx('转接', 'Transfer', '転送', '轉接')} />
    </View>
  )
}

export function ToolbarButtonKeypad() {
  const typed = signal('')
  return (
    <View class="w-60 max-w-full gap-2">
      <Text class={`h-6 ${TEXT_SIZE.title} tabular-nums text-foreground`}>{typed()}</Text>
      <Each of={[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['*', '0', '#']]}>
        {(row) => (
          <View class="flex-row gap-2">
            <Each of={row()}>
              {(key) => (
                <ToolbarButton size="keypad" display="icon" class="flex-1" label={key()} tooltip={null} onPress={() => typed.update((v) => (v + key()).slice(-16))}>
                  {key()}
                </ToolbarButton>
              )}
            </Each>
          </View>
        )}
      </Each>
    </View>
  )
}

export function ToolbarButtonControl() {
  const muted = signal(true)
  const held = signal(false)
  return (
    <View class="w-70 max-w-full p-[3px] rounded-xl border border-border bg-secondary flex-row gap-1">
      <ToolbarButton variant="control" class="flex-1 min-w-0" icon="volume" pressedIcon="volume-off" label={tx('静音', 'Mute', 'ミュート', '靜音')} pressed={muted()} onPress={() => muted.update((v) => !v)} />
      <ToolbarButton variant="control" class="flex-1 min-w-0" icon="pause" label={tx('保持', 'Hold', '保留', '保持')} pressed={held()} onPress={() => held.update((v) => !v)} />
    </View>
  )
}
