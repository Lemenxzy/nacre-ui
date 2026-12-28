import { View, mount, signal } from 'nsh'
import { Field, SelectMenu, SelectTrigger } from 'nacre-ui'

/** `block` 写在触发器上、写在两处、都不写：248 宽的一格里各放一个 */
const options = [{ value: 'a', label: '已解决' }, { value: 'b', label: '未解决' }]
const value = signal('a')
const menu = (id: string, outer: boolean, inner: boolean) => (
  <View style={{ width: 248 }}>
    <Field label={id}>
      <View>
        <SelectMenu testID={`${id}-menu`} accessibilityLabel="状态" options={options} value={value()} searchable={false} block={outer} onChange={value.set}
          trigger={<SelectTrigger block={inner} testID={id} accessibilityLabel="状态" value="已解决" />} />
      </View>
    </Field>
  </View>
)

mount(() => (
  <View class="flex-1 bg-background p-4 gap-3">
    {menu('inner', false, true)}
    {menu('both', true, true)}
    {menu('none', false, false)}
  </View>
))
