import { View, mount, signal } from 'nsh'
import { CheckMark, ListRow, TreeEditor } from 'nacre-ui'

/** 没勾的框摆在各种底的行里：平常的、打开着的、当前的；下面是一棵树，整页只有它能拿键盘焦点，走到的那行也铺底 */
const team = signal('')
const box = (id: string, checked = false) => <CheckMark testID={`${id}-box`} checked={checked} />

mount(() => (
  <View testID="page" class="flex-1 gap-2 p-4 items-start bg-background">
    <View class="self-stretch gap-0.5">
      <ListRow testID="plain" title="平常的" leading={box('plain')} />
      <ListRow testID="opened" title="打开着的" selected leading={box('opened')} />
      <ListRow testID="flush" title="打开着的，整行贴边" variant="flush" selected leading={box('flush')} />
      <ListRow testID="found" title="定位到的" current leading={box('found')} />
      <ListRow testID="walked" title="键盘走到的" current currentTone="strong" leading={box('walked')} />
      <ListRow testID="usable" title="能勾的" focusable={false} leading={box('usable')} onPress={() => {}} />
      <ListRow testID="left" title="已离职" disabled leading={box('left')} onPress={() => {}} />
      <ListRow testID="stays" title="已离职，早就勾上了" disabled leading={box('stays', true)} onPress={() => {}} />
    </View>
    <TreeEditor
      autoFocus={false}
      field={{ key: 'team', label: '所属团队', type: 'tree', options: [{ value: 'cs', label: '客服中心' }, { value: 'hk', label: '香港团队', parent: 'cs' }] }}
      value={team()}
      onChange={(next) => team.set(next ?? '')}
      onDone={() => {}}
    />
  </View>
))
