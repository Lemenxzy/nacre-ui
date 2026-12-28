# FormPane

> For forms that don’t fit on one screen: the body scrolls and the actions stay at the bottom. Drawer forms and full-page forms share it, with FormActions in the footer.

Status: experimental, Components: FormPane

## Import

```tsx
import { FormPane } from 'nacre-ui'
```

## Full-page form

variant defaults to page: the fields and the actions share one centered column. A divider appears above the actions while more content is below, and goes away at the end. Put the unsaved note in FormActions’ hint: it sits left of the buttons, which don’t move when it appears.

```tsx
import { View, signal } from 'nsh'
import { Field, FormActions, FormPane, TextField } from 'nacre-ui'

function QueueFields(props: { value: string; onChange: (value: string) => void }) {
  return (
    <>
      <Field label="Queue name" required>
        <TextField testID="demo-form-pane-name" value={props.value} onChange={props.onChange} accessibilityLabel="Queue name" />
      </Field>
      <Field label="Greeting">
        <TextField multiline rows={3} accessibilityLabel="Greeting" />
      </Field>
      <Field label="Waiting message">
        <TextField multiline rows={3} accessibilityLabel="Waiting message" />
      </Field>
      <Field label="Offline message">
        <TextField multiline rows={3} accessibilityLabel="Offline message" />
      </Field>
    </>
  )
}

export function FormPageUsage() {
  const saved = signal('After-sales')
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
            hint={dirty() ? 'Unsaved changes' : undefined}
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

## Examples

### Drawer form

variant="drawer" aligns the fields to the left with tighter spacing. Put DrawerHeader in header, and in note what the user should know before saving. While busy is true the drawer can’t be closed: Escape and outside presses don’t reach onDismiss, and Back and Close are disabled until the save finishes.

```tsx
import { View, signal } from 'nsh'
import { Button, Drawer, DrawerHeader, Field, FormActions, FormPane, Presence, TextField, toast } from 'nacre-ui'

function QueueFields(props: { value: string; onChange: (value: string) => void }) {
  return (
    <>
      <Field label="Queue name" required>
        <TextField testID="demo-form-pane-name" value={props.value} onChange={props.onChange} accessibilityLabel="Queue name" />
      </Field>
      <Field label="Greeting">
        <TextField multiline rows={3} accessibilityLabel="Greeting" />
      </Field>
      <Field label="Waiting message">
        <TextField multiline rows={3} accessibilityLabel="Waiting message" />
      </Field>
      <Field label="Offline message">
        <TextField multiline rows={3} accessibilityLabel="Offline message" />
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
      toast.show({ tone: 'success', message: 'Queue created' })
    }, 900)
  }
  return (
    <View class="w-full h-90 rounded-lg border border-border bg-background overflow-hidden" onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      <View class="p-3 items-start">
        <Button testID="demo-form-drawer-open" onPress={() => open.set(true)}>New queue</Button>
      </View>
      <Presence when={open()}>
        {(_, leave) => (
          <Drawer width={420} minWidth={320} room={room()} leave={leave} onDismiss={() => open.set(false)}>
            <FormPane
              testID="demo-form-drawer"
              variant="drawer"
              busy={saving()}
              header={<DrawerHeader testID="demo-form-drawer" title="New queue" closeLabel="Close" onClose={() => open.set(false)} />}
              note="Chats are assigned to it as soon as it is created."
              footer={<FormActions size="md" submitLabel="Create" loading={saving()} submitDisabled={!name().trim()} cancelDisabled={saving()} onCancel={() => open.set(false)} onSubmit={save} />}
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

### Narrow and long

At 280 wide, note wraps when it doesn’t fit. hint only takes the space left of the buttons: it is truncated when it doesn’t fit, shows in full on hover, and the buttons don’t move.

```tsx
import { View, signal } from 'nsh'
import { Field, FormActions, FormPane, TextField } from 'nacre-ui'

function QueueFields(props: { value: string; onChange: (value: string) => void }) {
  return (
    <>
      <Field label="Queue name" required>
        <TextField testID="demo-form-pane-name" value={props.value} onChange={props.onChange} accessibilityLabel="Queue name" />
      </Field>
      <Field label="Greeting">
        <TextField multiline rows={3} accessibilityLabel="Greeting" />
      </Field>
      <Field label="Waiting message">
        <TextField multiline rows={3} accessibilityLabel="Waiting message" />
      </Field>
      <Field label="Offline message">
        <TextField multiline rows={3} accessibilityLabel="Offline message" />
      </Field>
    </>
  )
}

export function FormPaneNarrow() {
  const name = signal('After-sales')
  return (
    <View class="w-full flex-row flex-wrap gap-4">
      <Each of={['page', 'drawer'] as const}>
        {(variant) => (
          <View class="h-60 rounded-lg border border-border bg-background overflow-hidden" style={{ width: 280 }}>
            <FormPane
              variant={variant()}
              note="Takes effect as soon as you save. Chats already waiting are assigned again with the new settings."
              footer={<FormActions size="md" hint="Unsaved changes. Save before you leave" onCancel={() => {}} onSubmit={() => {}} />}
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

## Accessibility

- While saving, the submit button is announced as busy and keeps the focus. Back, Previous, Next and Close in the drawer header are announced as disabled.
- If a save can’t be stopped once it is sent, pass cancelDisabled to FormActions while saving: leaving Cancel enabled suggests it worked.
- Screen readers announce hint when it appears.

## Do / Don’t

**Do**

- Use FormActions with size="md"
- Pass submitDisabled and cancelDisabled while nothing has changed
- For a read-only form, put a single Close button in footer, or leave it out

**Don’t**

- Use it for a short form (use Dialog)
- Nest another vertical scroll area in the body
- Put the submit button in the body, where it scrolls away

## API

### FormPane

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `FormPaneVariant` | `'page'` | drawer aligns the fields to the left with tight spacing; page (the default) puts the fields and the actions in one centered column. |
| `header` | `JSX.Element` | — | Stays above the scrolling body. DrawerHeader in a drawer, a page header on a page. |
| `footer` | `JSX.Element` | — | The actions fixed at the bottom, usually FormActions with size="md". Leave it out for a read-only page. |
| `note` | `string` | — | One line above the actions, for what the user should know before saving. |
| `busy` | `boolean` | — | Saving. Inside a Drawer, Escape, outside presses, Back and Close do nothing until it is false again. |
| `testID` | `string` | — | Prefix for the scroll area (-scroll), the action bar (-bar) and the note (-note). |
| `children` | `JSX.Element` | — | The fields. |

\* required

## Related

- Drawer (drawer)
- Field (field)
- FormGroup (form-group)
- Dialog (dialog)
