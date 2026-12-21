import { signal, Text, View, windowSize } from 'nsh'
import type { ViewRef } from 'nsh'
import { Avatar, Button, GrowMenu, GrowMenuFooter, GrowMenuTrigger, Icon, PresenceDot, TEXT_SIZE, joinText } from 'nacre-ui'
import { tx } from '../i18n'

export function GrowMenuUsage() {
  const open = signal(false)
  /** 键盘（Enter / Space）打开时菜单焦点落到第一行 */
  const byKeyboard = signal(false)
  let trigger: ViewRef | undefined
  return (
    <>
      <Button viewRef={(node) => (trigger = node)} variant="outline" pressed={open()} expanded={open()} onPress={(e) => {
        byKeyboard.set(e.clickCount === 0)
        open.set(!open())
      }}>
        {tx('打开账号菜单', 'Open account menu', 'アカウントメニューを開く', '打開賬號選單')}
      </Button>
      <GrowMenu
        testID="demo-grow"
        returnFocus={() => trigger}
        focusFirst={byKeyboard()}
        open={open()}
        onClose={() => open.set(false)}
        left={24}
        bottom={24}
        width={240}
        items={[
          { type: 'heading', label: tx('在线，4 个会话', 'Online, 4 chats', 'オンライン、4 件のチャット', '在線，4 個會話') },
          { label: tx('在线', 'Online', 'オンライン', '在線'), presence: 'online', checked: true, onSelect: () => open.set(false) },
          { label: tx('小休', 'Break', '休憩', '小休'), presence: 'break', onSelect: () => open.set(false) },
          { type: 'separator' },
          {
            label: tx('外观', 'Appearance', '外観', '外觀'),
            icon: 'sun-moon',
            submenu: [
              { label: tx('跟随系统', 'System', 'システムに合わせる', '跟隨系統'), checked: true, onSelect: () => {} },
              { label: tx('浅色', 'Light', 'ライト', '淺色'), onSelect: () => {} },
              { label: tx('深色', 'Dark', 'ダーク', '深色'), onSelect: () => {} },
            ],
          },
          { label: tx('退出登录', 'Log out', 'ログアウト', '登出'), icon: 'logout', destructive: true, onSelect: () => open.set(false) },
        ]}
        footer={
          <GrowMenuFooter
            leading={<Avatar name={tx('智源', 'Zhiyuan', 'Zhiyuan', '智源')} self size={28} />}
            title={tx('智源', 'Zhiyuan', 'Zhiyuan', '智源')}
            subtitle={[tx('在线', 'Online', 'オンライン', '在線'), '00:12:40']}
            onPress={() => open.set(false)}
          />
        }
      />
    </>
  )
}

export function GrowMenuCollapsed() {
  const open = signal(false)
  /** 键盘（Enter / Space）打开时菜单焦点落到第一行 */
  const byKeyboard = signal(false)
  const lang = signal(tx('zh-CN', 'en', 'en', 'zh-HK'))
  let trigger: ViewRef | undefined
  const pick = (value: string) => {
    lang.set(value)
    open.set(false)
  }
  return (
    <>
      <Button viewRef={(node) => (trigger = node)} variant="outline" pressed={open()} expanded={open()} onPress={(e) => {
        byKeyboard.set(e.clickCount === 0)
        open.set(!open())
      }}>
        {tx('从收起的侧栏打开', 'Open from the collapsed sidebar', '折りたたんだサイドバーから開く', '從收起的側欄打開')}
      </Button>
      <GrowMenu
        returnFocus={() => trigger}
        focusFirst={byKeyboard()}
        open={open()}
        onClose={() => open.set(false)}
        left={24}
        bottom={24}
        width={240}
        items={[
          {
            label: tx('语言', 'Language', '言語', '語言'),
            icon: 'translate',
            submenu: [
              { label: '简体中文', mark: '简', checked: lang() === 'zh-CN', onSelect: () => pick('zh-CN') },
              { label: '繁體中文', mark: '繁', checked: lang() === 'zh-HK', onSelect: () => pick('zh-HK') },
              { label: 'English', mark: 'EN', checked: lang() === 'en', onSelect: () => pick('en') },
            ],
          },
          { type: 'separator' },
          { label: tx('退出登录', 'Log out', 'ログアウト', '登出'), icon: 'logout', destructive: true, onSelect: () => open.set(false) },
        ]}
        footer={
          <GrowMenuFooter
            leading={<Avatar name={tx('智源', 'Zhiyuan', 'Zhiyuan', '智源')} self size={28} />}
            title={tx('智源', 'Zhiyuan', 'Zhiyuan', '智源')}
            subtitle={tx('连接中断，正在重连…', 'Connection lost, reconnecting…', '接続が切れました。再接続しています…', '連線中斷，正在重新連線…')}
            subtitleTone="warning"
            onPress={() => open.set(false)}
          />
        }
      />
    </>
  )
}

export function GrowMenuTriggerUsage() {
  const open = signal(false)
  const byKeyboard = signal(false)
  const status = signal<'online' | 'break'>('online')
  const elapsed = signal('02:15')
  const online = () => tx('在线', 'Online', 'オンライン', '在線')
  const resting = () => tx('休息', 'Break', '休憩', '休息')
  const currentLabel = () => status() === 'online' ? online() : resting()
  const anchor = signal({ left: 0, bottom: 0, width: 240 })
  let trigger: ViewRef | undefined
  const label = () => joinText([tx('切换状态', 'Change status', '状態を変更', '切換狀態'), currentLabel()])
  const body = () => <><PresenceDot kind={status()} label={currentLabel()} /><Text class={`${TEXT_SIZE.small} text-foreground`}>{currentLabel()}</Text><Text class={`${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>{elapsed()}</Text><Icon name="chevron-down" size={14} color="muted-foreground" /></>
  return <View>
    <GrowMenuTrigger testID="status-trigger" inset={14} label={label()} expanded={open()} viewRef={(node) => trigger = node} onPress={(e) => {
      byKeyboard.set(e.clickCount === 0)
      trigger?.measure().then((frame) => {
        if (!frame) return
        anchor.set({ left: frame.pagePosition.x - 1, bottom: windowSize().height - frame.pagePosition.y - frame.bounds.size.height - 1, width: 240 })
        open.set(true)
      })
    }}>{body()}</GrowMenuTrigger>
    <GrowMenu testID="status-panel" open={open()} onClose={() => open.set(false)} returnFocus={() => trigger} focusFirst={byKeyboard()} left={anchor().left} bottom={anchor().bottom} width={anchor().width}
      items={[{
        label: status() === 'online' ? resting() : online(),
        presence: status() === 'online' ? 'break' : 'online',
        onSelect: () => {
          status.set(status() === 'online' ? 'break' : 'online')
          elapsed.set('00:00')
        },
      }]}
      footer={<GrowMenuTrigger footer testID="status-close" label={label()} onPress={() => open.set(false)}>{body()}</GrowMenuTrigger>} />
  </View>
}
