import { Text, View, mount, signal } from 'nsh'
import type { InputRef, JSX } from 'nsh'
import { FocusRegion, SearchField } from 'nacre-ui'

/** 一块区域里又分了两块：导航、正文（正文里另有一个详情）、输入栏 */
const at = signal('')
function Field(props: { name: string; bind: (node: InputRef) => void }) {
  const query = signal('')
  return <View onFocusIn={() => at.set(props.name)}><SearchField testID={props.name} value={query()} onChange={query.set} inputRef={props.bind} /></View>
}
function Region(props: { name: string; order: number; children?: JSX.Element }) {
  let input: InputRef | undefined
  return (
    <FocusRegion id={props.name} order={props.order} entry={() => () => input?.focus()}>
      <Field name={props.name} bind={(node) => { input = node }} />
      {props.children}
    </FocusRegion>
  )
}

mount(() => (
  <View class="flex-1 p-4 gap-2 bg-background">
    <Region name="nav" order={1} />
    <Region name="body" order={2}><Region name="detail" order={3} /></Region>
    <Region name="composer" order={4} />
    <Text testID="at">{at()}</Text>
  </View>
))
