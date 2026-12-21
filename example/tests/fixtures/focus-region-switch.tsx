import { View, mount, signal } from 'nsh'
import type { InputRef } from 'nsh'
import { Button, FocusRegion, SearchField } from 'nacre-ui'

function SearchRegion(props: { id: string; order: number }) {
  let input: InputRef | undefined
  const query = signal('')
  return (
    <FocusRegion id={props.id} order={props.order} entry={() => () => input?.focus()}>
      <SearchField testID={props.id} value={query()} onChange={query.set} inputRef={(node) => { input = node }} />
    </FocusRegion>
  )
}

function SwitchRegions() {
  const step = signal(0)
  return (
    <View class="flex-1 p-4 gap-2">
      <If when={step() < 2}><SearchRegion id="first" order={1} /></If>
      <If when={step() > 0}>
        <SearchRegion id="second" order={2} />
        <SearchRegion id="third" order={3} />
      </If>
      <Button testID="next" onPress={() => step.update((value) => value + 1)}>下一步</Button>
    </View>
  )
}

mount(SwitchRegions)
