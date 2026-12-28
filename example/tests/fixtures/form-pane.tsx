import { Text, View, host, mount, signal } from 'nsh'
import { Button, Drawer, DrawerHeader, Field, FormActions, FormPane, Presence, TextField } from 'nacre-ui'

/** 抽屉表单与整页表单：正文滚动、操作行固定、保存中关不掉；接口由测试应答（宿主消息 reply，带 reason 就是失败） */
function Fields(props: { count: number; onEdit: () => void }) {
  return (
    <Each of={Array.from({ length: props.count }, (_, i) => i)} key={(i) => i}>
      {(i) => (
        <Field label={`字段 ${i() + 1}`}>
          <TextField testID={`field-${i()}`} accessibilityLabel={`字段 ${i() + 1}`} onChange={props.onEdit} />
        </Field>
      )}
    </Each>
  )
}

mount(() => {
  const mode = signal<'drawer' | 'page'>('drawer')
  const open = signal(true)
  const count = signal(12)
  const saving = signal(false)
  const dirty = signal(false)
  const saves = signal(0)
  const closes = signal<string[]>([])
  host.on('reply', () => saving.set(false))
  // 不用页面上的按钮：点抽屉外面会把抽屉关掉
  host.on('few', () => count.set(2))
  const save = () => {
    saves.set(saves() + 1)
    saving.set(true)
  }
  const close = (from: string) => {
    closes.set([...closes(), from])
    open.set(false)
  }
  const actions = () => (
    <FormActions
      size="md"
      testID="actions"
      submitTestID="save"
      cancelTestID="cancel"
      hint={dirty() ? '有未保存的修改' : undefined}
      loading={saving()}
      cancelDisabled={saving()}
      onCancel={mode() === 'drawer' ? () => close('cancel') : () => dirty.set(false)}
      onSubmit={save}
    />
  )
  return (
    <View class="flex-1 bg-background">
      <View class="flex-row gap-2 p-2">
        <Button testID="mode" onPress={() => mode.set(mode() === 'drawer' ? 'page' : 'drawer')}>切换</Button>
        <Button testID="open" onPress={() => open.set(true)}>打开</Button>
        <Text testID="log" class="text-foreground">{`saves ${saves()} closes ${closes().join(',')}`}</Text>
      </View>
      <View class="flex-1">
        <If
          when={mode() === 'drawer'}
          else={<FormPane testID="form" busy={saving()} footer={actions()}><Fields count={count()} onEdit={() => dirty.set(true)} /></FormPane>}
        >
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer testID="drawer" width={480} room={760} leave={leave} onDismiss={close}>
                <FormPane
                  testID="form"
                  variant="drawer"
                  busy={saving()}
                  note="保存后立即对所有会话生效"
                  header={
                    <DrawerHeader
                      testID="drawer"
                      title="编辑规则"
                      back={{ label: '规则列表', onPress: () => close('back') }}
                      stepper={{ prevLabel: '上一条', nextLabel: '下一条', onNext: () => close('next') }}
                      closeLabel="关闭"
                      onClose={() => close('close')}
                    />
                  }
                  footer={actions()}
                >
                  <Fields count={count()} onEdit={() => dirty.set(true)} />
                </FormPane>
              </Drawer>
            )}
          </Presence>
        </If>
      </View>
    </View>
  )
})
