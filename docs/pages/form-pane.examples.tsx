import { View, signal } from 'nsh'
import { Button, Drawer, DrawerHeader, Field, FormActions, FormPane, Presence, TextField, toast } from 'nacre-ui'
import { tx } from '../i18n'

function QueueFields(props: { value: string; onChange: (value: string) => void }) {
  return (
    <>
      <Field label={tx('队列名称', 'Queue name', 'キュー名', '隊列名稱')} required>
        <TextField testID="demo-form-pane-name" value={props.value} onChange={props.onChange} accessibilityLabel={tx('队列名称', 'Queue name', 'キュー名', '隊列名稱')} />
      </Field>
      <Field label={tx('欢迎语', 'Greeting', 'あいさつ', '歡迎語')}>
        <TextField multiline rows={3} accessibilityLabel={tx('欢迎语', 'Greeting', 'あいさつ', '歡迎語')} />
      </Field>
      <Field label={tx('排队提示', 'Waiting message', '待機メッセージ', '排隊提示')}>
        <TextField multiline rows={3} accessibilityLabel={tx('排队提示', 'Waiting message', '待機メッセージ', '排隊提示')} />
      </Field>
      <Field label={tx('离线提示', 'Offline message', '営業時間外メッセージ', '離線提示')}>
        <TextField multiline rows={3} accessibilityLabel={tx('离线提示', 'Offline message', '営業時間外メッセージ', '離線提示')} />
      </Field>
    </>
  )
}

export function FormPageUsage() {
  const saved = signal(tx('售后', 'After-sales', 'アフターサービス', '售後'))
  const name = signal(saved())
  const saving = signal(false)
  const dirty = () => name() !== saved()
  const save = () => {
    saving.set(true)
    setTimeout(() => {
      saved.set(name())
      saving.set(false)
    }, 900)
  }
  return (
    <View class="w-full h-90 rounded-lg border border-border bg-background overflow-hidden">
      <FormPane
        testID="demo-form-page"
        busy={saving()}
        footer={
          <FormActions
            size="md"
            hint={dirty() ? tx('有未保存的修改', 'Unsaved changes', '未保存の変更があります', '有未儲存的修改') : undefined}
            loading={saving()}
            submitDisabled={!dirty()}
            cancelDisabled={!dirty() || saving()}
            onCancel={() => name.set(saved())}
            onSubmit={save}
          />
        }
      >
        <QueueFields value={name()} onChange={(value) => name.set(value)} />
      </FormPane>
    </View>
  )
}

export function FormDrawerUsage() {
  const room = signal(0)
  const open = signal(true)
  const name = signal('')
  const saving = signal(false)
  const save = () => {
    saving.set(true)
    setTimeout(() => {
      saving.set(false)
      open.set(false)
      toast.show({ tone: 'success', message: tx('已创建队列', 'Queue created', 'キューを作成しました', '已建立隊列') })
    }, 900)
  }
  return (
    <View class="w-full h-90 rounded-lg border border-border bg-background overflow-hidden" onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      <View class="p-3 items-start">
        <Button testID="demo-form-drawer-open" onPress={() => open.set(true)}>{tx('新建队列', 'New queue', 'キューを作成', '新建隊列')}</Button>
      </View>
      <Presence when={open()}>
        {(_, leave) => (
          <Drawer width={420} minWidth={320} room={room()} leave={leave} onDismiss={() => open.set(false)}>
            <FormPane
              testID="demo-form-drawer"
              variant="drawer"
              busy={saving()}
              header={<DrawerHeader testID="demo-form-drawer" title={tx('新建队列', 'New queue', 'キューを作成', '新建隊列')} closeLabel={tx('关闭', 'Close', '閉じる', '關閉')} onClose={() => open.set(false)} />}
              note={tx('创建后立即开始分配会话。', 'Chats are assigned to it as soon as it is created.', '作成するとすぐにチャットの割り当てが始まります。', '建立後立即開始分配會話。')}
              footer={<FormActions size="md" submitLabel={tx('创建', 'Create', '作成', '建立')} loading={saving()} submitDisabled={!name().trim()} cancelDisabled={saving()} onCancel={() => open.set(false)} onSubmit={save} />}
            >
              <QueueFields value={name()} onChange={(value) => name.set(value)} />
            </FormPane>
          </Drawer>
        )}
      </Presence>
    </View>
  )
}

export function FormPaneNarrow() {
  const name = signal(tx('售后', 'After-sales', 'アフターサービス', '售後'))
  return (
    <View class="w-full flex-row flex-wrap gap-4">
      <Each of={['page', 'drawer'] as const}>
        {(variant) => (
          <View class="h-60 rounded-lg border border-border bg-background overflow-hidden" style={{ width: 280 }}>
            <FormPane
              variant={variant()}
              note={tx('保存后立即生效，正在排队的会话会按新的设置重新分配。', 'Takes effect as soon as you save. Chats already waiting are assigned again with the new settings.', '保存するとすぐに反映され、待機中のチャットは新しい設定で割り当て直されます。', '儲存後立即生效，正在排隊的會話會按新的設定重新分配。')}
              footer={<FormActions size="md" hint={tx('有未保存的修改，离开前先保存', 'Unsaved changes. Save before you leave', '未保存の変更があります。移動する前に保存してください', '有未儲存的修改，離開前先儲存')} onCancel={() => {}} onSubmit={() => {}} />}
            >
              <QueueFields value={name()} onChange={(value) => name.set(value)} />
            </FormPane>
          </View>
        )}
      </Each>
    </View>
  )
}
