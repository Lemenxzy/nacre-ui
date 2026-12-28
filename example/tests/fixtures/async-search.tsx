import { Text, View, keymap, mount, signal } from 'nsh'
import { Button, ComboboxPopover } from 'nacre-ui'
import type { ComboboxOption } from 'nacre-ui'

/**
 * 远程搜客户：结果 1 秒后才回来，回来以前上一批还挂在列表里。
 * F1 挂上「没取到，重试」那一行（上一次失败留下的）；F2 搜出来的还是原来那几个人；F3 没人打字，后台自己重取
 */
mount(() => {
  const loading = signal(false)
  const failed = signal(false)
  const same = signal(false)
  const retries = signal(0)
  const picked = signal<string[]>([])
  const options = signal<ComboboxOption[]>([{ value: 'old', label: '王先生' }, { value: 'old2', label: '李先生' }])
  let pending: ReturnType<typeof setTimeout> | undefined
  keymap.bind({ f1: () => failed.set(true), f2: () => same.set(true), f3: () => loading.set(true) }, { when: 'always' })
  return (
    <View class="flex-1 bg-background p-6 gap-3 items-start">
      <Text>{`picked ${picked()[0] ?? 'none'}`}</Text>
      <Text>{`retries ${retries()}`}</Text>
      <ComboboxPopover
        testID="who" title="客户" accessibilityLabel="客户" options={options()} value={picked()} onChange={(v) => picked.set(v)}
        onSearch={(q) => {
          loading.set(q !== '')
          clearTimeout(pending)
          if (q !== '') pending = setTimeout(() => { loading.set(false); if (!same()) options.set([{ value: 'new', label: '陈小姐' }]) }, 1000)
        }}
        status={failed() ? { text: '没取到，按回车重试', testID: 'who-retry', action: () => retries.set(retries() + 1) } : undefined}
        loading={loading()}
        trigger={<Button testID="open">选择客户</Button>}
      />
    </View>
  )
})
