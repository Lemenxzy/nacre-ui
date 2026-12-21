import { Text, View, signal } from 'nsh'
import { Button, FormGroup, FormRow, SelectMenu, SelectTrigger, SwatchPicker, Switch, TextField } from 'nacre-ui'
import { tx } from '../i18n'

const LANGS = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'zh-HK', label: '繁體中文' },
  { value: 'en', label: 'English' },
]

export function FormGroupUsage() {
  const desktop = signal(true)
  const lang = signal('zh-CN')
  return (
    <FormGroup testID="form-group-basic" title={tx('通知', 'Notifications', '通知', '通知')} hint={tx('改了即生效。', 'Changes apply right away.', '変更はすぐに反映されます。', '改了即生效。')}>
      <FormRow testID="form-row-a" label={tx('接收桌面通知', 'Desktop notifications', 'デスクトップ通知', '接收桌面通知')} description={tx('新消息到达时弹出系统通知', 'Show a system notification for new messages', '新着メッセージをシステム通知で表示', '新訊息到達時彈出系統通知')} trailing={<Switch testID="form-switch-a" accessibilityLabel={tx('接收桌面通知', 'Desktop notifications', 'デスクトップ通知', '接收桌面通知')} checked={desktop()} onChange={(v) => desktop.set(v)} />} />
      <FormRow testID="form-row-b" label={tx('邮箱', 'Email', 'メール', '郵箱')} detail="agent@example.com" />
      <FormRow
        testID="form-row-c"
        label={tx('翻译语言', 'Translation language', '翻訳言語', '翻譯語言')}
        trailing={
          <SelectMenu
            testID="form-lang-select"
            accessibilityLabel={tx('翻译语言', 'Translation language', '翻訳言語', '翻譯語言')}
            options={LANGS}
            value={lang()}
            minWidth={192}
            onChange={(v) => lang.set(v)}
            trigger={<SelectTrigger size="md" class="w-48" testID="form-lang" accessibilityLabel={tx('翻译语言', 'Translation language', '翻訳言語', '翻譯語言')} value={LANGS.find((l) => l.value === lang())?.label ?? ''} />}
          />
        }
      />
    </FormGroup>
  )
}

export function FormGroupLayout() {
  const a = signal(true)
  const b = signal(false)
  return (
    <View class="w-96 max-w-full">
      <FormGroup testID="form-group-layout">
        <FormRow testID="form-row-note" label={tx('通知权限', 'Notification permission', '通知の許可', '通知權限')} description={tx('会弹出一次系统授权，之后可随时在系统设置里关闭。', 'macOS asks once. You can turn it off any time in System Settings.', 'macOS が一度だけ許可を求めます。', '會彈出一次系統授權，之後可隨時在系統設定裡關閉。')} trailing={<Switch testID="form-switch-note" accessibilityLabel="note" checked={a()} onChange={(v) => a.set(v)} />} />
        <FormRow testID="form-row-plain" label={tx('声音提醒', 'Sound alerts', 'サウンド通知', '聲音提醒')} trailing={<Switch testID="form-switch-plain" accessibilityLabel="plain" checked={b()} onChange={(v) => b.set(v)} />} />
        <FormRow testID="form-row-long" label={tx('当前会话收到新消息时，即使窗口在后台也播放提示音，并在程序坞显示角标，方便你在处理其他窗口、查阅资料或开会共享屏幕时，也不会漏掉任何一条新消息', 'Play a sound and show a Dock badge when the current chat gets a new message, even while the window is in the background', '現在の会話に新着メッセージが届いたとき、ウィンドウがバックグラウンドでも通知音を鳴らし Dock にバッジを表示する', '當前會話收到新訊息時，即使視窗在背景也播放提示音，並在 Dock 顯示角標，方便你在處理其他視窗、查閱資料或開會共享螢幕時，也不會漏掉任何一則新訊息')} trailing={<Switch testID="form-switch-long" accessibilityLabel="long" checked={b()} onChange={(v) => b.set(v)} />} />
        <FormRow testID="form-row-error" label={tx('昵称', 'Nickname', 'ニックネーム', '暱稱')} description={tx('客户看到的名字', 'Name clients see', '顧客に表示される名前', '客戶看到的名字')} error={tx('请输入昵称', 'Enter a nickname', 'ニックネームを入力してください', '請輸入暱稱')} errorTestID="form-row-error-msg" trailing={<View class="w-64"><TextField size="md" testID="form-nickname" value="" invalid onChange={() => {}} /></View>} />
      </FormGroup>
    </View>
  )
}

export function FormGroupContent() {
  const lit = signal(false)
  const skin = signal('olo')
  return (
    <View class="gap-3">
      <FormGroup testID="form-group-content" title={tx('显示', 'Display', '表示', '顯示')}>
        <FormRow
          testID="form-row-content-labeled"
          label={tx('主题色', 'Theme color', 'テーマカラー', '主題色')}
          description={tx('主按钮、焦点环与选中项的颜色', 'Used for primary buttons, focus rings and selection', '主要ボタン、フォーカスリング、選択項目の色', '主按鈕、焦點環與選中項的顏色')}
          highlighted={lit()}
          content={<View testID="form-content-labeled"><SwatchPicker accessibilityLabel="swatch" options={[{ value: 'olo', label: 'Olo', color: '#6e56cf' }, { value: 'whale', label: 'Whale', color: '#00a3a3' }]} value={skin()} onChange={(v) => skin.set(v)} /></View>}
        />
        <FormRow testID="form-row-content-bare" accessibilityLabel={tx('主题', 'Theme', 'テーマ', '主題')} content={<Text>{tx('预览卡', 'Preview cards', 'プレビュー', '預覽卡')}</Text>} />
      </FormGroup>
      <Button testID="form-row-flash-toggle" size="sm" variant="outline" onPress={() => lit.set(!lit())}>{tx('切换高亮', 'Toggle highlight', 'ハイライト切替', '切換高亮')}</Button>
    </View>
  )
}
