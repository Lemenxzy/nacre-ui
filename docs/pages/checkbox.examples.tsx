import { Text, View, signal } from 'nsh'
import { CheckBox, CheckMark, CheckRow, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { tx } from '../i18n'
import { StateGrid } from '../StateGrid'

export function CheckboxUsage() {
  const notify = signal(true)
  return <CheckRow class="self-start" label={tx('同时通知协作人', 'Also notify collaborators', '共同作業者にも通知', '同時通知協作人')} checked={notify()} onChange={(checked) => notify.set(checked)} />
}

export function CheckboxStates() {
  const states = [
    { label: tx('没勾', 'Off', 'オフ', '沒勾'), checked: false },
    { label: tx('勾上', 'On', 'オン', '勾上'), checked: true },
    { label: tx('半选', 'Mixed', '一部選択', '半選'), checked: false, mixed: true },
  ]
  const off = tx('禁用', 'disabled', '無効', '停用')
  const looks = [
    { look: 'box' as const, label: tx('只有框', 'Box only', 'ボックスのみ', '只有框') },
    { look: 'row' as const, label: tx('整行', 'Full row', '行全体', '整行') },
  ]
  const rows = looks.flatMap((row) => [{ ...row, disabled: false }, { ...row, disabled: true }])
  /** 表里的一格，自己记住勾没勾 */
  const draw = (row: (typeof rows)[number], state: (typeof states)[number]) => {
    const on = signal(state.checked)
    const half = signal(state.mixed === true)
    const label = row.disabled ? `${state.label} ${off}` : state.label
    const change = (checked: boolean) => {
      on.set(checked)
      half.set(false)
    }
    return row.look === 'box'
      // 桌面点按区 24、框 16，向左收 4，框和表头、整行的框对齐；手机的框就是 22，点按区补在外面
      ? <CheckBox class={TOUCH ? undefined : '-ml-1'} accessibilityLabel={`${row.label} ${label}`} checked={on()} mixed={half()} disabled={row.disabled} onChange={change} />
      : <CheckRow label={label} checked={on()} mixed={half()} disabled={row.disabled} onChange={change} />
  }
  return (
    <StateGrid cellWidth={128} columns={states.map((state) => state.label)}
      rows={rows.map((row) => ({ label: row.disabled ? `${row.label} ${off}` : row.label, cells: states.map((state) => () => draw(row, state)) }))} />
  )
}

const teams = () => [tx('香港团队', 'Hong Kong team', '香港チーム', '香港團隊'), tx('新加坡团队', 'Singapore team', 'シンガポールチーム', '新加坡團隊'), tx('高净值专线', 'High-net-worth line', '富裕層専用窓口', '高淨值專線')]

export function CheckboxIndeterminate() {
  const TEAMS = teams()
  const picked = signal<string[]>([TEAMS[0]])
  const all = () => picked().length === TEAMS.length
  const some = () => picked().length > 0 && !all()
  const toggle = (team: string, on: boolean) => picked.update((list) => (on ? [...list, team] : list.filter((t) => t !== team)))
  return (
    <View class="w-60 max-w-full gap-1">
      <CheckRow label={tx('全部团队', 'All teams', 'すべてのチーム', '全部團隊')} checked={all()} mixed={some()} onChange={(on) => picked.set(on ? [...TEAMS] : [])} />
      <View class="pl-6 gap-1">
        {TEAMS.map((team) => (
          <CheckRow label={team} checked={picked().includes(team)} onChange={(on) => toggle(team, on)} />
        ))}
      </View>
    </View>
  )
}

export function CheckboxRows() {
  const sound = signal(true)
  const badge = signal(false)
  return (
    <View class="w-65 max-w-full gap-1">
      <CheckRow label={tx('新消息播放提示音', 'Play a sound for new messages', '新着メッセージで通知音を鳴らす', '新訊息播放提示音')} checked={sound()} onChange={(v) => sound.set(v)} />
      <CheckRow label={tx('Dock 显示未读数', 'Show unread count in the Dock', 'Dock に未読数を表示', 'Dock 顯示未讀數')} checked={badge()} onChange={(v) => badge.set(v)} />
      <CheckRow label={tx('由管理员统一设置', 'Set by your administrator', '管理者が一括設定', '由管理員統一設定')} checked={false} disabled onChange={() => {}} />
    </View>
  )
}

export function CheckMarkUsage() {
  const marks = [
    { label: tx('没勾', 'Off', 'オフ', '沒勾'), checked: false },
    { label: tx('勾上', 'On', 'オン', '勾上'), checked: true },
    { label: tx('半选', 'Mixed', '一部選択', '半選'), checked: false, mixed: true },
  ]
  return (
    <View class="flex-row flex-wrap items-center gap-6">
      {marks.map((mark) => (
        <View class="flex-row items-center gap-2">
          <CheckMark checked={mark.checked} mixed={mark.mixed} />
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{mark.label}</Text>
        </View>
      ))}
    </View>
  )
}
