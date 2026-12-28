import { Text, View, host, mount, signal } from 'nsh'
import { Button, DropdownMenu, TEXT_SIZE } from 'nacre-ui'
import type { MenuEntry } from 'nacre-ui'

/** 只排这个范围里的：太短、太长的和临界处无关 */
const RANGE = [120, 280] as const

/** 一张菜单里说明逐字加长，从放得下排到放不下；同样的字在外面再写一份，用来知道不截断时有多宽 */
mount(() => {
  const { label, details, extra } = host.params as unknown as { label: string; details: string[]; extra: Partial<MenuEntry> }
  const widths = signal<Record<number, number>>({})
  const items = () => details.flatMap((detail, i) => {
    const width = widths()[i] ?? 0
    return width < RANGE[0] || width > RANGE[1] ? [] : [{ label, detail, ...extra, testID: `row-${i}`, onSelect: () => {} }]
  })
  return (
    <View class="flex-1 bg-background p-4">
      <DropdownMenu align="start" trigger={<Button testID="open">打开</Button>} items={items} />
      <View class="absolute left-0 top-0 opacity-0 pointer-events-none">
        <Each of={details} key={(_, i) => i}>
          {(detail, i) => (
            <View class="flex-row">
              <Text testID={`whole-${i()}`} class={`shrink-0 ${TEXT_SIZE.small}`} onLayout={(e) => widths.update((all) => ({ ...all, [i()]: e.bounds.size.width }))}>{detail()}</Text>
            </View>
          )}
        </Each>
      </View>
    </View>
  )
})
