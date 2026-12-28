import { Storage, Text, View, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button } from 'nacre-ui'
import { DisclosureActions } from '../../../docs/pages/disclosure.examples'
import { ListActionRows, ListManage, ListSections } from '../../../docs/pages/list.examples'
import { PaneHeaderBack, PaneHeaderPanel } from '../../../docs/pages/pane-header.examples'
import { FloatingDocked } from '../../../docs/pages/popover.examples'

/** 文档页里按完就收走按钮的几个示例，前后各放一颗按钮：焦点一丢，下一次 Tab 就回到「前」 */
const EXAMPLES: Record<string, () => JSX.Element> = { DisclosureActions, ListActionRows, ListManage, ListSections, PaneHeaderPanel, PaneHeaderBack, FloatingDocked }
const kind = signal('')
void Storage.getItem('case').then((value) => kind.set(value ?? ''))
const did = signal<string[]>([])
const say = (word: string) => did.update((all) => [...all, word])

mount(() => (
  <View class="flex-1 bg-background p-4 gap-3 items-start">
    <Button testID="before" onPress={() => say('前')}>前</Button>
    <If when={EXAMPLES[kind()]}>{(example) => example()()}</If>
    <Button testID="after" onPress={() => say('后')}>后</Button>
    <Text testID="did">{did().join(' ')}</Text>
  </View>
))
