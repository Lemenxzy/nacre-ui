import { Text, View, mount, signal } from 'nsh'
import { Button, ComboboxPopover, MENU_CURRENT_TEXT, TEXT_SIZE } from 'nacre-ui'
import type { ComboboxOption } from 'nacre-ui'

/** 模拟的服务端答复时间（测试用手动时钟推进）：结果在浮层开着时回来，不靠点浮层外面的按钮（点外面会关掉浮层） */
const LATENCY = 1000

/** 名单先失败一次、重试才到：没有选项时的加载、能点的提示行 */
function Retry() {
  const options = signal<ComboboxOption[]>([])
  const loading = signal(true)
  const failed = signal(false)
  const value = signal<string[]>([])
  const load = (ok: boolean) => {
    failed.set(false)
    loading.set(true)
    setTimeout(() => {
      loading.set(false)
      if (ok) options.set([{ value: 'lin', label: '林嘉怡' }, { value: 'chen', label: '陈智源' }])
      else failed.set(true)
    }, LATENCY)
  }
  load(false)
  return (
    <ComboboxPopover
      testID="retry"
      title="转给谁"
      accessibilityLabel="转给谁"
      options={options()}
      loading={loading()}
      status={failed() ? { text: '名单没取到，再试一次', action: () => load(true), testID: 'retry-status' } : undefined}
      value={value()}
      onChange={(v) => value.set(v)}
      trigger={<Button testID="retry-trigger">{value()[0] ?? '选坐席'}</Button>}
    />
  )
}

/** ComboboxPopover 的远程搜索：搜索词交给调用方，结果由调用方换进 options；加载中出转圈与提示行，自定义行替换默认行 */
mount(() => {
  const query = signal('')
  const loading = signal(false)
  const value = signal<string[]>([])
  const options = signal<ComboboxOption[]>([{ value: 'recent', label: 'Michael Wong' }])
  let pending: ReturnType<typeof setTimeout> | undefined
  const finish = () => {
    loading.set(false)
    // 服务端按拼音匹配回来的结果：标签里没有搜索词，本地过滤会把它滤掉
    options.set([{ value: 'c1', label: '陈嘉怡' }, { value: 'c2', label: 'Chan Ka Yi' }])
  }
  return (
    <View class="flex-1 bg-background p-6 gap-3 items-start">
      <Text class="text-foreground">{`query ${query()}`}</Text>
      <ComboboxPopover
        testID="remote"
        title="客户"
        accessibilityLabel="客户"
        options={options()}
        value={value()}
        onChange={(v) => value.set(v)}
        onSearch={(q) => {
          query.set(q)
          loading.set(q !== '')
          clearTimeout(pending)
          if (q !== '') pending = setTimeout(finish, LATENCY)
        }}
        loading={loading()}
        status={loading() ? { text: '正在搜索…', testID: 'remote-status' } : undefined}
        renderOption={(option) => (
          <Text testID={`row-${option.value}`} class={`flex-1 ${TEXT_SIZE.body} text-popover-foreground ${MENU_CURRENT_TEXT}`}>{`客户 ${option.label}`}</Text>
        )}
        trigger={<Button testID="remote-trigger">选择客户</Button>}
      />
      <Retry />
    </View>
  )
})
