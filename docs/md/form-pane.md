# 表单版面 FormPane

> 一屏放不下的表单：正文滚动，操作行固定在底部。抽屉表单和整页表单共用它，操作行里放 FormActions。

状态：experimental，组件：FormPane

## 引入

```tsx
import { FormPane } from 'nacre-ui'
```

## 整页表单

variant 默认 page：字段和按钮行收成同一列居中。下面还有内容没露出来时，操作行上缘出一条分隔线，滚到底就没有。未保存提示写在 FormActions 的 hint，在按钮左边，出现时按钮不动。

```tsx
import { View, signal } from 'nsh'
import { Field, FormActions, FormPane, TextField } from 'nacre-ui'

function QueueFields(props: { value: string; onChange: (value: string) => void }) {
  return (
    <>
      <Field label="队列名称" required>
        <TextField testID="demo-form-pane-name" value={props.value} onChange={props.onChange} accessibilityLabel="队列名称" />
      </Field>
      <Field label="欢迎语">
        <TextField multiline rows={3} accessibilityLabel="欢迎语" />
      </Field>
      <Field label="排队提示">
        <TextField multiline rows={3} accessibilityLabel="排队提示" />
      </Field>
      <Field label="离线提示">
        <TextField multiline rows={3} accessibilityLabel="离线提示" />
      </Field>
    </>
  )
}

export function FormPageUsage() {
  const saved = signal('售后')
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
            hint={dirty() ? '有未保存的修改' : undefined}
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
```

## 示例

### 抽屉表单

variant="drawer"：字段靠左、间距收紧；header 放 DrawerHeader，note 是保存前要知道的后果。busy 为真时抽屉关不掉：Esc、点外面不报 onDismiss，返回和关闭都禁用，存完恢复。

```tsx
import { View, signal } from 'nsh'
import { Button, Drawer, DrawerHeader, Field, FormActions, FormPane, Presence, TextField, toast } from 'nacre-ui'

function QueueFields(props: { value: string; onChange: (value: string) => void }) {
  return (
    <>
      <Field label="队列名称" required>
        <TextField testID="demo-form-pane-name" value={props.value} onChange={props.onChange} accessibilityLabel="队列名称" />
      </Field>
      <Field label="欢迎语">
        <TextField multiline rows={3} accessibilityLabel="欢迎语" />
      </Field>
      <Field label="排队提示">
        <TextField multiline rows={3} accessibilityLabel="排队提示" />
      </Field>
      <Field label="离线提示">
        <TextField multiline rows={3} accessibilityLabel="离线提示" />
      </Field>
    </>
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
      toast.show({ tone: 'success', message: '已创建队列' })
    }, 900)
  }
  return (
    <View class="w-full h-90 rounded-lg border border-border bg-background overflow-hidden" onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      <View class="p-3 items-start">
        <Button testID="demo-form-drawer-open" onPress={() => open.set(true)}>新建队列</Button>
      </View>
      <Presence when={open()}>
        {(_, leave) => (
          <Drawer width={420} minWidth={320} room={room()} leave={leave} onDismiss={() => open.set(false)}>
            <FormPane
              testID="demo-form-drawer"
              variant="drawer"
              busy={saving()}
              header={<DrawerHeader testID="demo-form-drawer" title="新建队列" closeLabel="关闭" onClose={() => open.set(false)} />}
              note="创建后立即开始分配会话。"
              footer={<FormActions size="md" submitLabel="创建" loading={saving()} submitDisabled={!name().trim()} cancelDisabled={saving()} onCancel={() => open.set(false)} onSubmit={save} />}
            >
              <QueueFields value={name()} onChange={(value) => name.set(value)} />
            </FormPane>
          </Drawer>
        )}
      </Presence>
    </View>
  )
}
```

### 很窄、很长

窄到 280：note 写不下就换行；hint 只占按钮左边剩下的地方，放不下时截断，悬停看全文，按钮不动。

```tsx
import { View, signal } from 'nsh'
import { Field, FormActions, FormPane, TextField } from 'nacre-ui'

function QueueFields(props: { value: string; onChange: (value: string) => void }) {
  return (
    <>
      <Field label="队列名称" required>
        <TextField testID="demo-form-pane-name" value={props.value} onChange={props.onChange} accessibilityLabel="队列名称" />
      </Field>
      <Field label="欢迎语">
        <TextField multiline rows={3} accessibilityLabel="欢迎语" />
      </Field>
      <Field label="排队提示">
        <TextField multiline rows={3} accessibilityLabel="排队提示" />
      </Field>
      <Field label="离线提示">
        <TextField multiline rows={3} accessibilityLabel="离线提示" />
      </Field>
    </>
  )
}

export function FormPaneNarrow() {
  const name = signal('售后')
  return (
    <View class="w-full flex-row flex-wrap gap-4">
      <Each of={['page', 'drawer'] as const}>
        {(variant) => (
          <View class="h-60 rounded-lg border border-border bg-background overflow-hidden" style={{ width: 280 }}>
            <FormPane
              variant={variant()}
              note="保存后立即生效，正在排队的会话会按新的设置重新分配。"
              footer={<FormActions size="md" hint="有未保存的修改，离开前先保存" onCancel={() => {}} onSubmit={() => {}} />}
            >
              <QueueFields value={name()} onChange={(value) => name.set(value)} />
            </FormPane>
          </View>
        )}
      </Each>
    </View>
  )
}
```

## 无障碍

- 保存中提交按钮报「正在忙」，焦点留在原处；抽屉头部的返回、上一条、下一条和关闭报「已禁用」。
- 保存发出去就停不下来的，保存时给 FormActions 传 cancelDisabled：放开会让人以为取消成功了。
- hint 出现时读屏会读出来。

## 该用 / 不该用

**该用**

- 按钮用 FormActions size="md"
- 没有改动时给 submitDisabled、cancelDisabled
- 只读时 footer 放一个「关闭」，或不给

**不该用**

- 短表单用它（用 Dialog）
- 在正文里再套一层纵向滚动
- 提交按钮放进正文，跟着滚走

## API

### FormPane

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `FormPaneVariant` | `'page'` | drawer：抽屉里的表单，字段靠左、间距紧；page：整页表单，字段与按钮行收成同一列居中 |
| `header` | `JSX.Element` | — | 固定在正文上面，不跟着滚：抽屉放 DrawerHeader，整页放页头 |
| `footer` | `JSX.Element` | — | 固定在底部的操作行，放 FormActions（size="md"）；只读时放一个关闭按钮，或不给就没有这一行 |
| `note` | `string` | — | 操作行上面的一句话：保存前要知道的后果（「保存后立即对所有会话生效」） |
| `busy` | `boolean` | — | 正在保存：放在 Drawer 里时，这期间 Esc、点外面、头部的返回和关闭都不生效 |
| `testID` | `string` | — | 前缀：生成 `-scroll`、`-bar`、`-note` |
| `children` | `JSX.Element` | — | 表单的字段 |

\* 必填

## 相关

- 抽屉 Drawer（drawer）
- 表单字段 Field（field）
- 分组设置 FormGroup（form-group）
- 对话框 Dialog（dialog）
