import { View, signal } from 'nsh'
import { CheckBox, CheckRow } from 'nacre-ui'
import { tx } from '../i18n'

export function CheckboxUsage() {
  const notify = signal(true)
  return <CheckRow label={tx('同时通知协作人', 'Also notify collaborators', '共同作業者にも通知', '同時通知協作人')} checked={notify()} onChange={(checked) => notify.set(checked)} />
}

export function CheckboxStates() {
  const on = signal(true)
  const off = signal(false)
  return (
    <View class="flex-row items-center gap-4">
      <CheckBox label={tx('选中', 'Checked', 'オン', '選中')} checked={on()} onChange={(v) => on.set(v)} />
      <CheckBox label={tx('未选', 'Unchecked', 'オフ', '未選')} checked={off()} onChange={(v) => off.set(v)} />
      <CheckBox label={tx('半选', 'Mixed', '一部選択', '半選')} checked={false} mixed onChange={() => {}} />
      <CheckBox label={tx('禁用', 'Disabled', '無効', '停用')} checked disabled onChange={() => {}} />
    </View>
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
